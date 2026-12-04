// Banco de questões do simulado AWS Certified Data Engineer Associate (DEA-C01). Regras do banco: distratores da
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
        "statement": "Uma transportadora coleta vídeos de câmeras de cabine que geram arquivos de 40 GB e precisam subir de caminhões em campo para um bucket S3. O link celular é instável e cai várias vezes durante a transferência, e a operação exige retomar a subida sem reiniciar o arquivo do zero. Qual mecanismo atende sem código adicional de orquestração?",
        "explanation": "O multipart upload divide o arquivo em partes transferidas em paralelo e retomadas individualmente após a queda, e a CLI e os SDKs fazem essa orquestração sozinhos, atendendo a restrição de não reiniciar do zero e de não escrever código. O Transfer Acceleration melhora a rota de rede até a região do bucket, mas não retoma transferências interrompidas. O corte manual com split cria vários objetos que precisam de concatenação e orquestração próprias. O Batch Operations executa ações em massa sobre objetos já existentes no bucket, não uploads resilientes na origem.",
        "topic": "Amazon S3",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O multipart upload gerenciado pela CLI ou SDK, retomando só as partes pendentes",
                true
            ],
            [
                "O S3 Transfer Acceleration, roteando a subida pela edge mais próxima do caminhão",
                false
            ],
            [
                "Cortar o arquivo em blocos com o comando split e concatená-los depois no bucket",
                false
            ],
            [
                "O S3 Batch Operations reexecutando de forma automática as subidas interrompidas",
                false
            ]
        ]
    },
    {
        "statement": "Um bucket usado como landing zone recebe uploads grandes com multipart e, depois de alguns meses, a conta mostra consumo crescente de storage que os objetos listados não explicam. A investigação revela muitas partes órfãs de uploads multipart nunca completados. Qual ação elimina esse custo de forma automática e contínua?",
        "explanation": "Partes de uploads multipart não completados continuam cobradas mesmo sem aparecer como objetos no bucket; uma regra de ciclo de vida que aborta uploads incompletos após alguns dias remove essas partes de forma recorrente, cortando a causa raiz do custo. Transicionar objetos para Standard-IA muda a classe do que já está listado e não alcança as partes órfãs. O Object Lock protege versões contra sobrescrita e deleção, não limpa uploads pendentes. O Storage Lens traz visibilidade de consumo por prefixo, mas não executa nenhuma limpeza.",
        "topic": "Amazon S3",
        "domain": "Data Store Management",
        "options": [
            [
                "Uma regra de ciclo de vida que aborta multipart uploads incompletos após alguns dias",
                true
            ],
            [
                "Uma regra de ciclo de vida que transiciona os objetos para a classe Standard-IA",
                false
            ],
            [
                "Uma política de retenção com Object Lock sobre os prefixos de chegada dos arquivos",
                false
            ],
            [
                "Um relatório periódico do S3 Storage Lens apontando os prefixos com maior consumo do bucket",
                false
            ]
        ]
    },
    {
        "statement": "Arquivos consolidados de vendas ficam em um bucket S3 e o padrão de leitura é imprevisível: semanas com consultas diárias do analytics seguidas de longos períodos sem nenhum acesso. O time quer eliminar taxas de recuperação por gigabyte e o trabalho manual de mover dados entre classes. Qual classe de armazenamento atende?",
        "explanation": "O Intelligent-Tiering monitora os padrões de acesso e move os objetos entre a camada frequente e a de acesso infrequente automaticamente, sem taxa de recuperação por gigabyte, exatamente o pedido para um padrão imprevisível. O Standard-IA cobra recuperação por GB, o que pesa nas semanas de uso intenso, e exige decisão manual de quando mover. O Glacier Instant Retrieval também cobra recuperação e é pensado para acesso trimestral, não para semanas de leitura diária. Manter tudo no Standard paga camada de acesso frequente durante os longos períodos sem uso.",
        "topic": "Amazon S3",
        "domain": "Data Store Management",
        "options": [
            [
                "S3 Intelligent-Tiering, movendo os objetos entre camadas de acesso automaticamente",
                true
            ],
            [
                "S3 Standard-IA, com armazenamento mais barato para dados de acesso infrequente",
                false
            ],
            [
                "S3 Glacier Instant Retrieval, indicado para arquivos lidos cerca de uma vez por trimestre",
                false
            ],
            [
                "S3 Standard, mantendo tudo na camada de acesso frequente sem monitoramento nenhum",
                false
            ]
        ]
    },
    {
        "statement": "Uma empresa brasileira centraliza o lake em um bucket na região us-east-1 e as filiais em São Paulo, Manila e Sydney sobem dumps diários de 30 GB cada uma pela internet pública, com subidas que levam horas. A investigação aponta a rota pública intercontinental até a região do bucket como o principal gargalo. O que reduz o tempo de subida?",
        "explanation": "O Transfer Acceleration faz o upload entrar pela edge mais próxima da filial e seguir pela rede da AWS até a região do bucket, atacando diretamente a rota pública intercontinental apontada como gargalo. Mais paralelismo no multipart aumenta o uso do link local da filial, mas não muda a rota percorrida. Buckets intermediários por região adicionam pipeline, custo e uma segunda transferência até a consolidação. Comprimir os dumps reduz o volume transferido, mas não resolve a distância nem a qualidade da rota e ainda exige etapa de descompressão.",
        "topic": "Amazon S3",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Ativar o S3 Transfer Acceleration, subindo pela edge próxima e pela rede da AWS",
                true
            ],
            [
                "Aumentar apenas o paralelismo das partes do multipart upload usado pelas filiais",
                false
            ],
            [
                "Criar um bucket intermediário por região de filial e consolidar com jobs agendados",
                false
            ],
            [
                "Comprimir os dumps antes da subida e descomprimir com um job após a chegada",
                false
            ]
        ]
    },
    {
        "statement": "A landing zone de um lake recebe reenvios frequentes do mesmo arquivo de exportação e o time exige duas garantias: o histórico da versão anterior nunca pode ser destruído e as consultas devem filtrar por janela de chegada sem varrer o bucket inteiro. Quais duas práticas entregam essas garantias? (Selecione DUAS opções.)",
        "explanation": "O versionamento preserva a versão anterior quando o mesmo nome de objeto é enviado de novo, atendendo a exigência de histórico sem destruição. Prefixos de janela no caminho permitem que o catálogo e as queries usem particionamento por data e pulem todo o restante, evitando a varredura completa. Sufixo aleatório a cada reenvio cria duplicatas com nomes distintos em vez de versionar, complicando a leitura da versão corrente. O Object Lock protege versões contra deleção, mas não organiza por janela nem substitui o versionamento. A replicação entre regiões é estratégia de recuperação de desastre, irrelevante para as duas garantias pedidas.",
        "topic": "Amazon S3",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Habilitar o versionamento no bucket, transformando reenvio em nova versão",
                true
            ],
            [
                "Organizar o caminho dos objetos com prefixos de janela como ano, mês e dia",
                true
            ],
            [
                "Renomear cada reenvio com um sufixo aleatório gerado no momento da carga do arquivo",
                false
            ],
            [
                "Aplicar Object Lock no modo governance a todos os objetos da landing zone",
                false
            ],
            [
                "Ativar a replicação entre regiões do bucket de destino dos arquivos",
                false
            ]
        ]
    },
    {
        "statement": "Uma empresa expõe um endpoint SFTP gerenciado do AWS Transfer Family para 40 parceiros que gravam arquivos no mesmo bucket do lake. Cada parceiro só pode enxergar a própria pasta ao conectar, sem listar ou sobrescrever arquivos dos demais, e a empresa descartou criar um bucket por parceiro. Quais dois recursos garantem esse isolamento? (Selecione DUAS opções.)",
        "explanation": "O home directory lógico faz o parceiro conectar na raiz que ele enxerga e cair exatamente no prefixo dele no S3, escondendo o restante do bucket. A role IAM vinculada ao usuário define as permissões efetivas de leitura e gravação, prendendo cada parceiro ao próprio prefixo. Endpoint VPC dedicado por parceiro multiplica custo e operação sem isolar pastas dentro do mesmo bucket. A rotação periódica de chaves SSH endurece a autenticação, mas um usuário autenticado continuaria enxergando o que a role permite. Um bucket por parceiro contradiz a restrição explícita do bucket único e ainda exige consolidação posterior.",
        "topic": "AWS Transfer Family",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O home directory lógico mapeando a raiz vista pelo usuário no prefixo do parceiro",
                true
            ],
            [
                "Uma role IAM por usuário com política restrita ao prefixo dele no bucket",
                true
            ],
            [
                "Um endpoint VPC dedicado por parceiro, cada um com seu security group",
                false
            ],
            [
                "A rotação periódica das chaves SSH de cada parceiro cadastradas no serviço",
                false
            ],
            [
                "Um bucket S3 separado para cada parceiro, consolidado depois por um job agendado de cópia",
                false
            ]
        ]
    },
    {
        "statement": "Um parceiro financeiro entrega arquivos por SFTP e conecta a AWS por um Direct Connect dedicado. A política de segurança da empresa proíbe qualquer tráfego por endpoint público, inclusive com filtragem de IP de origem. Como expor o endpoint SFTP gerenciado atendendo à política?",
        "explanation": "O Transfer Family permite associar o servidor a uma VPC, criando um endpoint interno cujas interfaces de rede recebem security groups e são alcançadas por Direct Connect ou VPN, sem passar pela internet pública. Endpoint público com allowlist ainda atravessa a internet, caminho que a política proíbe de forma explícita. O bastion host reintroduz um servidor para administrar e aplicar patch, justamente o que o serviço gerenciado eliminaria, além de manter a saída pública. O FTPS explícito muda o protocolo e cifra o tráfego, mas não altera o caminho público da conexão.",
        "topic": "AWS Transfer Family",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Um endpoint do Transfer Family associado à VPC, acessível só pela conexão privada",
                true
            ],
            [
                "Um endpoint público com allowlist do intervalo de IP do parceiro na política",
                false
            ],
            [
                "Um bastion host com SSH encaminhando as sessões para o endpoint público",
                false
            ],
            [
                "Um endpoint público de FTPS explícito, já que esse protocolo cifra todo o tráfego da sessão",
                false
            ]
        ]
    },
    {
        "statement": "Os parceiros de uma indústria já possuem contas no Active Directory da companhia, autenticadas hoje por outros sistemas internos. O time quer que o endpoint SFTP do Transfer Family valide essas credenciais sem duplicar usuários no serviço nem depender de sincronização noturna. Qual caminho de identidade atende?",
        "explanation": "O Transfer Family permite delegar a autenticação a um provedor de identidade próprio: uma API Gateway invoca uma Lambda que valida usuário e senha contra o Active Directory em cada login e devolve a role e o home directory da sessão, sem duplicar contas. Usuários service managed recriariam cada parceiro no serviço, exigindo a sincronização manual que o time quer evitar. O IAM Identity Center atende a força de trabalho com acesso a aplicações AWS, não autentica contas de parceiros contra o AD corporativo. Usuários do IAM não são identidades de login SFTP para parceiros externos.",
        "topic": "AWS Transfer Family",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Provedor de identidade próprio, com Lambda atrás de uma API Gateway consultando o AD",
                true
            ],
            [
                "Usuários service managed criados um a um no serviço espelhando o AD",
                false
            ],
            [
                "O IAM Identity Center sincronizando a força de trabalho corporativa para o endpoint SFTP",
                false
            ],
            [
                "Usuários do IAM com chaves SSH cadastradas e política presa ao prefixo",
                false
            ]
        ]
    },
    {
        "statement": "Um banco Oracle on-premises alimenta o ERP de uma varejista e será migrado para o Amazon Aurora PostgreSQL. A aplicação não pode ficar indisponível por mais que alguns minutos na virada e as gravações continuam durante toda a migração. Qual abordagem com o AWS DMS atende?",
        "explanation": "A combinação de full load com CDC copia a massa inicial e depois aplica continuamente as mudanças capturadas nos redo logs, mantendo o destino sincronizado até um cutover de poucos minutos. A carga total sem CDC perde tudo que foi gravado depois do início da cópia, exigindo indisponibilidade longa para fechar a diferença. O dump nativo exige a aplicação parada durante toda a importação, violando a janela declarada. Snapshot cross-engine de Oracle para PostgreSQL não existe como recurso de console, e a diferença entre engines é justamente o papel da conversão de esquema.",
        "topic": "AWS DMS",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Uma tarefa com carga total seguida de replicação contínua das alterações até a virada",
                true
            ],
            [
                "Uma tarefa somente com carga total, executada na janela de manutenção do domingo",
                false
            ],
            [
                "Um dump nativo do Oracle importado no Aurora, com a aplicação parada durante toda a carga",
                false
            ],
            [
                "Snapshots do Oracle restaurados direto no Aurora PostgreSQL pela console",
                false
            ]
        ]
    },
    {
        "statement": "Um cluster Amazon Aurora MySQL precisa alimentar um data warehouse no Amazon Redshift com latência de segundos para painéis operacionais. O time quer eliminar qualquer infraestrutura de pipeline a provisionar, monitorar ou aplicar patch entre a origem e o destino. O que atende?",
        "explanation": "A integração zero-ETL é um recurso gerenciado que replica continuamente os dados do Aurora para o Redshift sem nada para provisionar ou operar no meio, atendendo a latência de segundos e à restrição operacional. O DMS leva os dados, mas exige instância de replicação, endpoints e tarefa para gerenciar, exatamente o que o time quer eliminar. O Glue não lê o binlog do Aurora como fonte nativa e ainda é um job contínuo para manter. O Firehose não conhece o binlog do banco e entrega dados de streaming produzidos por aplicações.",
        "topic": "Amazon Aurora zero-ETL",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "A integração zero-ETL do Aurora com o Redshift, com replicação gerenciada pela AWS",
                true
            ],
            [
                "Uma tarefa de CDC do AWS DMS gravando continuamente nas tabelas do Redshift",
                false
            ],
            [
                "Um job do AWS Glue lendo o binlog do Aurora e escrevendo no Redshift",
                false
            ],
            [
                "Um delivery stream do Amazon Data Firehose com destino nas tabelas do data warehouse Redshift",
                false
            ]
        ]
    },
    {
        "statement": "Na migração de um Oracle para o Amazon Aurora PostgreSQL existem, além das tabelas, centenas de procedures, packages e views em PL/SQL que precisam ser convertidos para PL/pgSQL. O time já decidiu usar o AWS DMS para os dados. O que usar para o código de banco?",
        "explanation": "O recurso de conversão de esquema do DMS, que antes era a Schema Conversion Tool separada, analisa os objetos da origem, avalia a complexidade e gera o código convertido para o engine de destino, cobrindo o que o DMS não faz. O DMS migra dados e metadados básicos de tabela, mas não converte procedures, packages e views entre engines. O Glue é motor de ETL sobre dados e não interpreta objetos PL/SQL para gerar PL/pgSQL. O ajuste manual em janelas de fim de semana cola a migração na disponibilidade do time e é justamente o trabalho que a conversão automatiza.",
        "topic": "AWS DMS",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O recurso de conversão de esquema do DMS, executado antes das tarefas de dados",
                true
            ],
            [
                "Apenas o DMS, que converte também procedures e views durante a carga",
                false
            ],
            [
                "Um job do AWS Glue que gera o DDL convertido a partir da leitura das tabelas",
                false
            ],
            [
                "A exportação com a ferramenta nativa e o ajuste manual do código em fins de semana",
                false
            ]
        ]
    },
    {
        "statement": "O data warehouse de um e-commerce roda em SQL Server on-premises e a empresa quer espelhar continuamente as tabelas para um bucket S3 em Parquet, alimentando o Athena sem consultas pesadas na origem. Alterações de insert, update e delete precisam chegar ao destino. Qual solução atende?",
        "explanation": "O DMS lê o log de transações do SQL Server, captura insert, update e delete e grava continuamente no S3 em Parquet, pronto para consulta no Athena sem peso na origem. O DataSync move arquivos e objetos entre sistemas de armazenamento, sem noção de transação nem de mudanças em tabelas. O conector JDBC com bookmark faz carga incremental por chave, pesa a origem com queries periódicas e não captura deletes. Backups nativos chegam em formato proprietário e em lotes, não em dados contínuos consultáveis por SQL.",
        "topic": "AWS DMS",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O AWS DMS com destino S3, formato Parquet e replicação contínua das alterações",
                true
            ],
            [
                "O AWS DataSync sincronizando os arquivos de dados do SQL Server para o S3",
                false
            ],
            [
                "Um job do Glue com conector JDBC e job bookmark sobre as tabelas do SQL Server",
                false
            ],
            [
                "Backups nativos do SQL Server gravados no S3 e consultados pelo Athena",
                false
            ]
        ]
    },
    {
        "statement": "Uma migração heterogênea de Oracle para Aurora PostgreSQL tem data marcada e a diretoria exige que a janela de indisponibilidade na virada seja mínima. Quais duas decisões de tarefa reduzem diretamente essa janela? (Selecione DUAS opções.)",
        "explanation": "Com carga total e CDC na mesma tarefa, a cópia inicial roda com o sistema no ar e a virada acontece quando o atraso da replicação chega a zero, reduzindo a indisponibilidade a minutos. O esquema convertido aplicado antes evita que a janela seja gasta criando e ajustando objetos no destino. Pausar as gravações na origem é exatamente a indisponibilidade longa que a diretoria vetou. A instância de replicação Multi-AZ protege contra falha de nó, mas não diminui o tempo de virada. Snapshots noturnos consecutivos não carregam as mudanças entre eles e empurram toda a diferença para a última noite.",
        "topic": "AWS DMS",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Uma única tarefa com carga total e replicação contínua até o momento da virada",
                true
            ],
            [
                "Aplicar no destino o esquema já convertido antes de iniciar a carga de dados",
                true
            ],
            [
                "Pausar as gravações da aplicação na origem durante toda a execução da tarefa",
                false
            ],
            [
                "Executar a tarefa em uma instância de replicação Multi-AZ do DMS",
                false
            ],
            [
                "Dividir a migração em snapshots noturnos consecutivos até completar todo o volume",
                false
            ]
        ]
    },
    {
        "statement": "Milhares de sensores industriais publicam leituras em um Kinesis Data Streams e um processador calcula o estado de cada máquina a partir da sequência de leituras do próprio sensor, então a ordem por sensor precisa ser preservada mantendo o volume distribuído entre os shards. Qual chave de partição atende?",
        "explanation": "A chave de partição é hasheada para escolher o shard, então todas as leituras de um mesmo sensor caem no mesmo shard e a ordem delas é preservada, enquanto o conjunto de sensores fica distribuído entre os shards. O UUID aleatório e o timestamp espalham registros do mesmo sensor em shards diferentes, quebrando a sequência que o processador exige. A constante única concentra todo o volume num único shard, criando gargalo e anulando o paralelismo do stream.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O identificador único de cada sensor, mantendo suas leituras no mesmo shard",
                true
            ],
            [
                "Um UUID aleatório gerado a cada registro, espalhando uniformemente as leituras",
                false
            ],
            [
                "O timestamp da leitura, distribuindo os registros pelo momento da chegada",
                false
            ],
            [
                "Uma constante compartilhada por todos os sensores da planta industrial",
                false
            ]
        ]
    },
    {
        "statement": "Um stream alimenta três aplicações consumidoras: detecção de fraude em tempo real, agregação analítica e arquivamento. O consumidor analítico, que lê em rajadas, degrada a latência da detecção de fraude porque todos disputam o mesmo throughput de leitura por shard. O que elimina essa disputa sem duplicar a ingestão?",
        "explanation": "O enhanced fan-out dá a cada consumidor registrado uma via de leitura dedicada por shard, com entrega por push em vez de disputa pelo limite compartilhado, exatamente o cenário de três leitores com necessidades distintas. Mais shards aumentam o total disponível, mas os consumidores continuam dividindo o throughput de cada shard. Streams separados por aplicação fazem os produtores publicarem o mesmo dado várias vezes, elevando custo e mudando a arquitetura de ingestão. Polling mais agressivo intensifica a competição pelos mesmos registros, não a resolve.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O enhanced fan-out, com throughput de leitura dedicado para cada consumidor",
                true
            ],
            [
                "Aumentar a contagem de shards do stream, elevando o throughput compartilhado",
                false
            ],
            [
                "Criar um stream separado por aplicação, com os produtores publicando três vezes",
                false
            ],
            [
                "Configurar os consumidores para fazer polling mais agressivo nos shards",
                false
            ]
        ]
    },
    {
        "statement": "Um consumidor de um Kinesis Data Streams ficou fora do ar de sexta à segunda por uma queda no sistema de processamento. O stream usa a retenção padrão e, ao voltar, as leituras da sexta já não existiam. O processamento precisa sobreviver a indisponibilidades de fim de semana sem perder registros. Qual mudança previne a recorrência?",
        "explanation": "A retenção padrão cobre um dia e a parada durou três, então os registros saíram da janela antes de serem lidos; estender a retenção mantém os dados legíveis pelo período configurado, cobrindo a janela de indisponibilidade declarada. O modo on-demand dimensiona a capacidade de escrita e leitura, mas não guarda os registros por mais tempo. O enhanced fan-out melhora throughput e latência de entrega por consumidor, sem tocar na retenção. Mais shards aceleram o esvaziamento do atraso na volta, mas nada adianta se os dados já expiraram do stream.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Estender a retenção do stream para além da maior janela de indisponibilidade aceita",
                true
            ],
            [
                "Migrar o stream para o modo on-demand, com a capacidade de escrita ajustada automaticamente",
                false
            ],
            [
                "Habilitar o enhanced fan-out para o consumidor de processamento",
                false
            ],
            [
                "Aumentar a contagem de shards para acomodar a leitura acumulada na volta",
                false
            ]
        ]
    },
    {
        "statement": "Um bug no consumidor corrompeu o processamento das últimas 48 horas de um Kinesis Data Streams cuja retenção já está em 7 dias. Os dispositivos de campo não guardam as leituras enviadas e não podem reenviar. Como reprocessar exatamente a janela afetada?",
        "explanation": "Os registros da janela ainda estão no stream dentro da retenção de 7 dias, então um consumidor posicionado com iterator no timestamp inicial relê exatamente o período corrompido e reprocessa. Estender a retenção para 30 dias não é necessário nem suficiente, porque o consumidor padrão continua de onde parou e depende mesmo de um reposicionamento de iterator. Os dispositivos não guardam as leituras, então o reenvio é inviável no cenário. O Firehose lê o stream sempre em frente e não reabre janelas históricas de entrega.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Executar um consumidor com o iterator posicionado no timestamp do início da janela",
                true
            ],
            [
                "Estender a retenção para 30 dias e manter o consumidor padrão rodando normalmente no stream",
                false
            ],
            [
                "Pedir aos dispositivos que reenviem as leituras das últimas 48 horas",
                false
            ],
            [
                "Reabrir a janela no delivery stream do Firehose que arquiva os mesmos dados",
                false
            ]
        ]
    },
    {
        "statement": "Um stream em modo provisionado descarta registros todos os dias por volta das 19h com o erro de throughput de escrita excedido, enquanto no restante do tempo usa menos da metade da capacidade e a distribuição das chaves entre os shards já é equilibrada. Quais duas linhas de ação resolvem a rejeição de registros? (Selecione DUAS opções.)",
        "explanation": "O modo on-demand ajusta a capacidade automaticamente para picos recorrentes sem planejamento manual, e aumentar a contagem de shards no modo provisionado eleva o throughput de escrita total disponível no pico, ambas resolvendo a rejeição. Estender a retenção muda por quanto tempo os registros ficam legíveis, não a taxa de entrada aceita. O enhanced fan-out ataca o lado da leitura, com throughput dedicado por consumidor, e não a entrada dos produtores. Trocar a chave para o timestamp redistribui os registros entre shards mas quebra a ordem por entidade sem aumentar o limite de escrita.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Migrar o stream para o modo on-demand, com capacidade acompanhando os picos",
                true
            ],
            [
                "Aumentar a contagem de shards do stream, absorvendo o pico das 19h",
                true
            ],
            [
                "Estender a retenção do stream para o período máximo configurável suportado pelo serviço",
                false
            ],
            [
                "Habilitar o enhanced fan-out nos consumidores do stream",
                false
            ],
            [
                "Trocar a chave de partição para o timestamp do evento",
                false
            ]
        ]
    },
    {
        "statement": "Uma plataforma de eventos crítica precisa de uma estratégia de reprocessamento: qualquer bug downstream deve poder ser corrigido com os dados brutos reprocessados dentro de uma janela conhecida, sem que os produtores reenviem nada. Quais três práticas compõem essa estratégia? (Selecione TRÊS opções.)",
        "explanation": "A retenção dimensionada para a janela garante que os registros brutos continuem no stream durante o prazo de correção, e o reposicionamento do iterator permite reler exatamente o período afetado quando o bug é corrigido. O arquivo bruto no S3 cobre janelas além da retenção e serve de lastro para reprocessos maiores sem depender do stream. A chave aleatória quebra a ordem por entidade e não interfere em durabilidade nem em releitura. O enhanced fan-out melhora throughput e latência de entrega, não a capacidade de reprocessar o histórico.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Dimensionar a retenção do stream para a maior janela de reprocessamento aceita",
                true
            ],
            [
                "Arquivar o stream bruto em um bucket S3 antes de qualquer transformação",
                true
            ],
            [
                "Reposicionar o iterator do consumidor para o início da janela na correção",
                true
            ],
            [
                "Usar uma chave de partição aleatória em cada registro para distribuir melhor a carga",
                false
            ],
            [
                "Habilitar enhanced fan-out em todos os consumidores do stream",
                false
            ]
        ]
    },
    {
        "statement": "Um delivery stream do Amazon Data Firehose grava eventos JSON no S3 com os valores mínimos de buffer e o lake acumulou milhões de objetos minúsculos, encarecendo as consultas do Athena e a listagem de prefixos. Os painéis aceitam dados com até 15 minutos de atraso. O que ajustar?",
        "explanation": "O Firehose entrega quando atinge o tamanho ou o intervalo de buffer, o que vier primeiro; elevar ambos dentro do atraso aceito produz objetos maiores e menos numerosos, reduzindo a varredura e a listagem. Reduzir o intervalo vai na direção oposta, multiplicando objetos pequenos. O particionamento dinâmico cria prefixos por chave de dados e tende a multiplicar ainda mais os objetos pequenos, além de custo extra de PUTs. A compressão GZIP reduz o tamanho em disco, mas os objetos continuam numerosos e o formato de linha segue caro de varrer.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Elevar o tamanho e o intervalo de buffer, entregando objetos maiores e menos frequentes",
                true
            ],
            [
                "Reduzir ainda mais o intervalo de buffer para acelerar a chegada dos dados",
                false
            ],
            [
                "Habilitar o particionamento dinâmico para dividir os dados entregues em prefixos mais finos",
                false
            ],
            [
                "Ativar a compressão GZIP no destino para encolher os objetos entregues",
                false
            ]
        ]
    },
    {
        "statement": "Um delivery stream entrega eventos JSON no S3 e o Athena paga varredura cheia em cada consulta, com filtros frequentes por data do evento. O time quer cortar o custo das consultas mudando apenas a configuração do stream. Quais dois recursos atendem? (Selecione DUAS opções.)",
        "explanation": "A conversão de formato entrega colunas em Parquet, permitindo ao Athena ler só as colunas da query, e o particionamento dinâmico organiza prefixos pela data do evento, permitindo podar as partições irrelevantes; juntos cortam a varredura. A compressão GZIP mantém o formato de linha, sem colunas nem partições, então a economia fica muito aquém do necessário. Consumidores concorrentes do stream de origem não alteram o que é entregue no S3 nem como o Athena lê. O segundo bucket de dados crus não muda formato nem layout e ainda duplica armazenamento.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "A conversão de formato para Apache Parquet usando uma tabela do Glue como esquema",
                true
            ],
            [
                "O particionamento dinâmico com a data do evento como chave de partição",
                true
            ],
            [
                "A compressão GZIP dos objetos entregues no destino do S3, reduzindo o tamanho em disco",
                false
            ],
            [
                "O aumento do número de consumidores concorrentes do stream de origem",
                false
            ],
            [
                "A gravação dos dados crus em um segundo bucket para consultas de teste",
                false
            ]
        ]
    },
    {
        "statement": "As consultas do Athena sobre os dados entregues filtram sempre por tenant e por data do evento, e o time quer que os prefixos do S3 já nasçam nessa hierarquia, sem job de pós-processamento repartindo os arquivos. Qual recurso do Firehose entrega o layout pronto?",
        "explanation": "O particionamento dinâmico avalia expressões sobre campos do registro, como tenant e data, e grava cada lote já no prefixo correspondente, sem etapa posterior, exatamente o layout pedido. Um delivery stream por tenant multiplica configuração e monitoração na mesma proporção dos tenants. A transformação com Lambda altera o conteúdo dos registros, não a organização dos prefixos, e adiciona código a manter. A conversão para Parquet muda o formato das colunas, não a hierarquia de pastas do destino.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O particionamento dinâmico, derivando os prefixos de chaves extraídas dos registros",
                true
            ],
            [
                "Um delivery stream dedicado por tenant, cada um com prefixo fixo no destino",
                false
            ],
            [
                "Uma transformação com Lambda que reescreve cada registro antes da entrega",
                false
            ],
            [
                "A conversão de formato para Parquet com uma tabela do Glue definindo as colunas do dado",
                false
            ]
        ]
    },
    {
        "statement": "Um delivery stream entrega eventos em um domínio do Amazon OpenSearch Service que passa por uma janela de indisponibilidade e, depois das tentativas de reentrega, alguns registros somem. O requisito é que nenhum registro seja perdido quando o destino falha. O que configurar?",
        "explanation": "O Firehose repete a entrega pelo período configurado e, esgotadas as tentativas, grava os registros no bucket de backup do S3 configurado, permitindo reprocessá-los depois sem perda. Aumentar o buffer atrasa as entregas e não segura os lotes por tempo indeterminado até o destino se recuperar. O segundo stream aponta para o mesmo domínio e cai junto na mesma janela de indisponibilidade. A Lambda própria de reinserção é código novo para operar e não cobre a falha do destino em si.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O bucket e o prefixo de S3 para backup dos registros que falharem após as tentativas",
                true
            ],
            [
                "Um intervalo de buffer maior, espaçando as entregas até o destino se recuperar",
                false
            ],
            [
                "Um segundo delivery stream apontando para o mesmo domínio do OpenSearch",
                false
            ],
            [
                "Uma função Lambda própria que capture as falhas de entrega e reinsira os registros no stream",
                false
            ]
        ]
    },
    {
        "statement": "Os produtores já publicam eventos em um tópico do Amazon MSK e a empresa quer gravar esses eventos no S3 em Parquet, sem manter aplicação consumidora nem conector para administrar. Qual caminho mais simples atende?",
        "explanation": "O Firehose consume diretamente o tópico do MSK e entrega no S3 já convertido para Parquet, sem consumidor, conector ou job para operar, atendendo as duas restrições. O conector S3 sink do MSK Connect resolve o transporte, mas é um conector a provisionar e monitorar, e a conversão de formato ficaria por fora dele. A aplicação consumidora em EC2 reintroduz infraestrutura e código a manter. O job do Glue Streaming entrega o Parquet, mas é um job Spark contínuo para gerenciar, o que a restrição vetou.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Um delivery stream do Firehose com origem no tópico do MSK e conversão para Parquet",
                true
            ],
            [
                "Um conector S3 sink do MSK Connect consumindo o tópico e gravando os objetos",
                false
            ],
            [
                "Uma aplicação consumidora em instâncias EC2 com a biblioteca cliente do Kafka gravando no S3",
                false
            ],
            [
                "Um job do AWS Glue Streaming lendo o tópico e escrevendo Parquet no S3",
                false
            ]
        ]
    },
    {
        "statement": "Um consumidor de um tópico do Amazon MSK processou incorretamente as últimas 24 horas de eventos por causa de um bug, o tópico tem retenção de 7 dias e o grupo de consumidores está pausado. Qual ação reprocessa exatamente a janela afetada?",
        "explanation": "O Kafka registra a posição de leitura por partição nos offsets do grupo; resetar os offsets para o timestamp do início da janela faz o consumidor reler exatamente os eventos ainda retidos no tópico. Um grupo novo com auto.offset.reset em latest começa do fim, pulando justamente o período afetado. Recriar o tópico apaga os dados retidos e destrói a fonte do reprocessamento. A republicação pelos produtores exige que guardem os eventos, o que o cenário não garante, e ainda duplicaria a história do tópico.",
        "topic": "Amazon MSK",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Resetar os offsets do grupo de consumidores para o timestamp do início da janela",
                true
            ],
            [
                "Criar um grupo novo com auto.offset.reset configurado para latest e iniciar a leitura",
                false
            ],
            [
                "Recriar o tópico com as mesmas partições e religar o consumidor",
                false
            ],
            [
                "Pedir que os produtores republiquem os eventos das últimas 24 horas",
                false
            ]
        ]
    },
    {
        "statement": "Pedidos de um e-commerce chegam como eventos em um tópico do Amazon MSK e cada pedido precisa ter seus eventos processados em ordem, com pelo menos doze pedidos em processamento paralelo no pico. Como criar o tópico e produzir os eventos?",
        "explanation": "A chave determina a partição por hash, então todos os eventos de um mesmo pedido caem na mesma partição e são consumidos em ordem, enquanto as 12 partições permitem esse número de pedidos em paralelo. A chave nula com round-robin espalha eventos do mesmo pedido por partições diferentes, quebrando a sequência. A partição única até preserva a ordem, mas serializa todos os pedidos e engarrafa o pico. O timestamp como chave distribui os eventos conforme o horário de emissão, novamente separando a sequência de um pedido.",
        "topic": "Amazon MSK",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Tópico com 12 partições e o identificador do pedido como chave de cada evento",
                true
            ],
            [
                "Tópico com 12 partições e chave nula, com o round-robin dos produtores",
                false
            ],
            [
                "Tópico com uma única partição, com qualquer chave de partição por evento",
                false
            ],
            [
                "Tópico com 12 partições e o timestamp de cada evento como chave de partição do produtor",
                false
            ]
        ]
    },
    {
        "statement": "Um cluster Amazon MSK processará eventos financeiros que não podem ser perdidos nem durante a manutenção programada de brokers, quando um broker fica indisponível para atualização. Quais duas configurações juntas garantem essa durabilidade na gravação? (Selecione DUAS opções.)",
        "explanation": "Com três réplicas em brokers distintos, a manutenção de um broker não elimina as cópias do dado, e o min.insync.replicas em 2 com acks=all faz o producer só considerar a gravação concluída após a confirmação de duas réplicas em sincronia, recusando produzir quando a segurança cai abaixo disso. O acks=1 confirma uma única gravação e perde dados se esse broker falhar na sequência. O log compaction é política de retenção por chave, não mecanismo de replicação nem de confirmação. Mais partições dividem a carga entre leaders, sem replicar nem confirmar cada gravação.",
        "topic": "Amazon MSK",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Replication factor de 3 para o tópico, com réplicas em brokers distintos",
                true
            ],
            [
                "min.insync.replicas em 2 e o producer gravando com acks=all",
                true
            ],
            [
                "Producer com acks=1, confirmando a gravação apenas na primeira réplica do partition leader",
                false
            ],
            [
                "Log compaction no tópico, mantendo o valor mais recente por chave",
                false
            ],
            [
                "Aumentar o número de partições do tópico para distribuir a carga",
                false
            ]
        ]
    },
    {
        "statement": "Um time já mantém aplicações do ecossistema Kafka, como jobs do Kafka Streams e conectores do Kafka Connect, e quer levar esse processamento para a AWS sem reescrever aplicação nenhuma nem assumir a operação de brokers, patches e planejamento de capacidade. Qual serviço atende?",
        "explanation": "O MSK provisiona e opera brokers compatíveis com o Kafka, absorvendo patches, substituição de nós e capacidade, enquanto as aplicações, conectores e jobs do ecossistema seguem funcionando sem reescrita. O Kinesis exigiria reescrever as aplicações da API do Kafka para o modelo do KCL, o que o cenário veta. O cluster Kafka em EC2 mantém na mão do time exatamente a operação que se quer eliminar. O Firehose é serviço de entrega com destinos, não substitui a camada de stream com consumer groups e aplicações do ecossistema.",
        "topic": "Amazon MSK",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O Amazon MSK, um cluster Kafka gerenciado compatível com as aplicações existentes",
                true
            ],
            [
                "O Kinesis Data Streams, adotando o KCL nos jobs que hoje usam a API do Kafka",
                false
            ],
            [
                "Um cluster Kafka auto-gerenciado em instâncias EC2, dentro da própria conta da empresa",
                false
            ],
            [
                "O Amazon Data Firehose assumindo a entrega que hoje os conectores executam",
                false
            ]
        ]
    },
    {
        "statement": "O time comercial quer espelhar objetos do Salesforce para um bucket S3 em Parquet, com execução agendada de hora em hora e sem escrever nem manter código, tokens ou renovação de credencial. Qual serviço atende?",
        "explanation": "O AppFlow conecta ao Salesforce com a autenticação tratada pelo serviço, executa por agendamento e entrega Parquet no S3 sem código nenhum, atendendo todas as restrições. A Lambda agendada é código para escrever e manter, incluindo a gestão do token da API. O DMS é voltado a migração e replicação de bancos de dados e não tem o Salesforce como origem de tarefa. O Firehose entrega dados de streaming produzidos por aplicações, não lê objetos de um CRM.",
        "topic": "Amazon AppFlow",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O Amazon AppFlow, com fluxo agendado do Salesforce para o S3 em formato Parquet",
                true
            ],
            [
                "Uma função Lambda agendada chamando a API REST do Salesforce e gravando os arquivos no S3",
                false
            ],
            [
                "Uma tarefa do AWS DMS com origem no Salesforce e destino S3 em Parquet",
                false
            ],
            [
                "Um delivery stream do Amazon Data Firehose com destino no bucket S3",
                false
            ]
        ]
    },
    {
        "statement": "Um fluxo do AppFlow espelha uma entidade do Salesforce que tem milhões de registros, e registros antigos mudam com pouca frequência. A cada execução o time quer trazer apenas os registros criados ou alterados desde a última, sem duplicar o volume transferido. Como configurar o fluxo?",
        "explanation": "O AppFlow suporta transferência incremental apoiada em um campo de data do objeto, trazendo em cada execução só o que foi criado ou modificado desde a última corrida, exatamente o volume mínimo pedido. A execução full de hora em hora retransfere milhões de registros e empurra a des duplicação para o analytics. Fluxos semanais novos quebram a continuidade da detecção de mudanças e multiplicam configuração manual. O filtro fixo pelos últimos 60 minutos perde atualizações de registros antigos e depende de relógio, não do estado da última execução.",
        "topic": "Amazon AppFlow",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Transferência incremental baseada no campo de data de última modificação do objeto",
                true
            ],
            [
                "Execução full a cada hora com des duplicação posterior por view no Athena",
                false
            ],
            [
                "Um fluxo novo por semana, cada um gravando em um prefixo diferente do S3",
                false
            ],
            [
                "Filtro fixo pelos registros criados nos últimos 60 minutos, ignorando atualizações",
                false
            ]
        ]
    },
    {
        "statement": "Um crawler do Glue varre o prefixo s3://lake-bronze/vendas/2026/12/arquivos.csv e o time nota que ele cria uma tabela separada no Data Catalog para cada pasta de mês, em vez de uma tabela única de vendas com partições de ano e mês. A descoberta precisa continuar sendo feita pelo crawler, sem classificador próprio. Qual mudança faz o crawler inferir as partições corretamente?",
        "explanation": "O crawler só infere partições quando as pastas seguem o padrão chave=valor: com ano=2026/mes=12 ele cria a tabela única de vendas com as partições de ano e mês, exatamente o que o cenário pede. Com pastas nomeadas apenas 2026 e 12, cada pasta com dados vira uma tabela própria. Mais DPUs aceleram a varredura e não mudam a inferência. O table level colapsaria tudo numa tabela única, mas sem partições, pois pasta sem chave=valor não vira partição. Classificador grok interpreta o conteúdo do arquivo, não a estrutura de pastas.",
        "topic": "AWS Glue Crawlers",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Renomear as pastas para o padrão chave=valor, como ano=2026/mes=12",
                true
            ],
            [
                "Aumentar as DPUs do crawler para inspecionar a árvore de pastas completa",
                false
            ],
            [
                "Configurar o table level do crawler para criar uma tabela única na raiz",
                false
            ],
            [
                "Criar um classificador grok que defina as colunas de ano e mês nos arquivos",
                false
            ]
        ]
    },
    {
        "statement": "Analistas de dados precisam criar rotinas de ETL no Glue sem escrever PySpark do zero, acompanhando cada execução com grafo de etapas e métricas visuais, com os dados registrados no Data Catalog. Qual interface atende esse requisito sem provisionar cluster?",
        "explanation": "O Glue Studio é a interface visual do Glue para montar jobs por grafo de etapas e acompanhar as execuções com métricas, sem cluster e sem PySpark escrito do zero, atendendo analistas e catálogo ao mesmo tempo. O cluster EMR com JupyterHub exige operar instâncias, o que o cenário descarta. A série de CTAS no Athena transforma com SQL, mas não oferece autoria visual de pipeline. Notebook do SageMaker AI executa código manualmente, sem job gerenciado nem agenda.",
        "topic": "AWS Glue Studio",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "O Glue Studio, com jobs visuais e monitoração gráfica das execuções",
                true
            ],
            [
                "Um cluster EMR com JupyterHub editado pelos analistas de dados",
                false
            ],
            [
                "Uma série de queries CTAS no Athena agendadas por regras do EventBridge",
                false
            ],
            [
                "Um notebook do SageMaker AI executando PySpark manualmente pelas analistas",
                false
            ]
        ]
    },
    {
        "statement": "Um job Spark no Glue processa volumes muito variáveis: no fim do mês recebe dez vezes mais arquivos que nos demais dias. Hoje o job roda com 40 workers fixos, lento no pico e caro nos dias vagos, e o time quer pagar apenas pela capacidade usada em cada execução. O que configurar?",
        "explanation": "O auto scaling do Glue ajusta a contagem de workers durante a execução entre um mínimo e um máximo, acelerando o fim de mês e encolhendo nos dias vagos, com cobrança por DPU-hora apenas do que foi usado. Trocar todos os workers por G.2X aumenta a capacidade de cada worker sem resolver a ociosidade dos dias fracos. Fixar a contagem no valor de pico paga o pico todos os dias do mês. Python shell serve scripts leves e não roda a carga Spark do job.",
        "topic": "AWS Glue",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Habilitar o auto scaling do Glue com mínimo e máximo de workers",
                true
            ],
            [
                "Trocar todos os workers de G.1X por G.2X e manter a contagem fixa",
                false
            ],
            [
                "Fixar a contagem de workers no valor de pico todos os dias do mês",
                false
            ],
            [
                "Reescrever o job como Python shell usando fração de uma DPU",
                false
            ]
        ]
    },
    {
        "statement": "Um bug de transformação corrompeu a tabela de saída desde a primeira execução do job do Glue, que tem bookmark habilitado. Depois de corrigir o código, o time precisa reconstruir a tabela inteira a partir dos dados de origem, que seguem intactos no S3. Como provocar o reprocessamento completo?",
        "explanation": "Com o bookmark habilitado, reexecutar o job processa apenas o que chegou depois da última marca, então a tabela corrompida continuaria errada. Resetar o job bookmark devolve o estado ao início e a execução seguinte relê todo o histórico de origem uma única vez, reconstruindo a saída com o código corrigido. Desabilitar o bookmark em definitivo faria toda execução futura reler tudo. Duplicar o job sem bookmark cria peça extra para manter com o mesmo efeito destrutivo nas execuções seguintes.",
        "topic": "AWS Glue Job Bookmarks",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Resetar o job bookmark e executar o job corrigido uma vez",
                true
            ],
            [
                "Reexecutar o job corrigido sem mexer no bookmark atual",
                false
            ],
            [
                "Desabilitar o bookmark do job em definitivo e reexecutar",
                false
            ],
            [
                "Duplicar o job com outro nome e executar sem bookmark nenhum",
                false
            ]
        ]
    },
    {
        "statement": "O time assume uma tabela já populada no Data Catalog e quer começar a avaliar qualidade sem conhecer os limiares adequados e sem escrever código de contagens. Precisa de um conjunto inicial de regras sugerido a partir de uma amostra dos próprios dados, para depois refinar os valores. Qual recurso do Glue entrega a sugestão?",
        "explanation": "A recomendação de ruleset do Glue Data Quality analisa uma amostra da tabela e propõe regras em DQDL com limiares sugeridos, que o time refina em seguida, sem escrever código nenhum. O crawler com classificador grok classifica a estrutura dos arquivos, não a qualidade dos dados. Um job próprio com Deequ é exatamente o código que o cenário manda evitar. Alarme de anomalia no CloudWatch detecta desvio em métrica depois do fato, não propõe regras.",
        "topic": "AWS Glue Data Quality",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "A recomendação de ruleset do Glue Data Quality sobre a tabela",
                true
            ],
            [
                "Um crawler com classificador grok que mede a qualidade dos arquivos",
                false
            ],
            [
                "Um job Spark próprio com a biblioteca Deequ escrita pelo time",
                false
            ],
            [
                "Um alarme de anomalia do CloudWatch sobre as métricas da tabela",
                false
            ]
        ]
    },
    {
        "statement": "Uma carga Spark roda uma vez ao dia por cerca de duas horas em um cluster EMR que usa bibliotecas nativas do ecossistema Hadoop e tuning próprio de cluster. Fora dessa janela não há trabalho, e o time quer minimizar o custo sem abrir mão desse ambiente. Qual arquitetura de cluster atende?",
        "explanation": "O cluster transitório nasce para a carga e termina sozinho ao final dos steps, eliminando as horas ociosas e mantendo o ambiente EMR com bibliotecas nativas e tuning próprio. O cluster long-running com Savings Plans melhora o preço da hora, mas segue pagando o dia inteiro para duas horas de uso. O EMR não oferece parar e retomar cluster: cluster parado não existe no serviço. O EMR Serverless remove o cluster, mas junto remove o acesso de nível Hadoop que a carga precisa.",
        "topic": "Amazon EMR",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Cluster transitório com auto-terminate ao final dos steps",
                true
            ],
            [
                "Cluster long-running com Savings Plans cobrindo o dia inteiro",
                false
            ],
            [
                "Cluster long-running mantido parado entre as execuções diárias da carga",
                false
            ],
            [
                "EMR Serverless com a aplicação e os JARs do ecossistema Hadoop",
                false
            ]
        ]
    },
    {
        "statement": "Um time legado tem jobs escritos para Spark e Hive que rodam algumas vezes por dia em horários variáveis. Não há equipe de plataforma, o time se recusa a criar ou terminar clusters e quer pagar apenas pelos recursos usados enquanto os jobs executam. Qual serviço atende?",
        "explanation": "O EMR Serverless recebe os jobs Spark e Hive em uma aplicação, provisiona e libera workers sozinho e cobra pelos recursos apenas enquanto executam, sem cluster para criar ou terminar. O cluster long-running paga ociosidade entre os horários variáveis. O cluster transitório por job empurra para o time a criação e o término a cada execução, operação que o cenário descarta. O Glue não executa jobs Hive, e a reescrita para PySpark é o trabalho que o cenário não autoriza.",
        "topic": "Amazon EMR Serverless",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "EMR Serverless, com aplicações e jobs submetidos sob demanda",
                true
            ],
            [
                "Cluster EMR long-running mantido no ar para os horários variáveis",
                false
            ],
            [
                "Cluster EMR transitório criado e terminado a cada job pelo time",
                false
            ],
            [
                "AWS Glue com os jobs Hive reescritos como PySpark pela equipe",
                false
            ]
        ]
    },
    {
        "statement": "Arquivos pequenos de vários formatos chegam a todo momento em um prefixo do S3. Cada arquivo precisa de uma validação leve de cabeçalho e, em seguida, do disparo do job do Glue correspondente ao formato, na hora da chegada do objeto e sem varreduras periódicas. Qual desenho atende?",
        "explanation": "A notificação de evento do S3 entrega cada objeto à Lambda no instante da criação; a Lambda faz a validação leve e dispara o job do Glue certo para o formato, sem nenhuma varredura. A Lambda agendada que lista o prefixo varre o bucket repetidamente e atrasa a detecção. A regra horária agrupa objetos e quebra a exigência de processar na chegada. A fila alimentada por scanner noturno reintroduz a varredura periódica que o cenário proíbe.",
        "topic": "AWS Lambda",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Notificação de evento do S3 para uma Lambda que valida e dispara o job",
                true
            ],
            [
                "Lambda agendada a cada cinco minutos que lista o prefixo e processa",
                false
            ],
            [
                "Regra do EventBridge Scheduler que dispara um job único por hora",
                false
            ],
            [
                "Uma fila SQS alimentada por um scanner noturno e consumida depois por uma Lambda",
                false
            ]
        ]
    },
    {
        "statement": "Dentro de uma state machine do Step Functions, um job do Glue falha de vez em quando por erros transitórios de serviço. O requisito é repetir a execução com espera crescente entre as tentativas e, se todas falharem, encaminhar o lote para um estado de quarentena com notificação. Quais blocos do estado Task implementam isso?",
        "explanation": "O bloco Retry repete o estado quando o erro casa com ErrorEquals, com IntervalSeconds, BackoffRate e MaxAttempts formando a espera crescente, e o Catch assume quando as tentativas se esgotam, encaminhando para a quarentena com a notificação. O Catch na primeira falha notifica sem nenhuma tentativa de recuperação. O Wait fixo não cresce e depende de submissão manual do job. O Lambda wrapper com laço concentra a lógica fora da máquina e esbarra no limite de 15 minutos.",
        "topic": "AWS Step Functions",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Retry com backoff exponencial e Catch para o estado de quarentena",
                true
            ],
            [
                "Catch imediato que notifica na primeira falha do job do Glue",
                false
            ],
            [
                "Wait fixo seguido de nova submissão manual do job pelo time",
                false
            ],
            [
                "Um Lambda wrapper com laço de tentativas dentro do próprio código",
                false
            ]
        ]
    },
    {
        "statement": "Uma Lambda orquestra o pipeline chamando StartJobRun do Glue e consultando GetJobRun em intervalos até o fim da execução. Com jobs longos, a própria Lambda estoura o tempo máximo de execução e o time quer eliminar o polling sem perder a sequência do fluxo. O que usar no Step Functions?",
        "explanation": "A integração otimizada glue:startJobRun.sync no estado Task avança apenas quando o job termina, mantendo a sequência do fluxo sem nenhum código de espera: quem espera pelo fim é o serviço. A integração SDK com getJobRun em loop apenas troca de lugar o polling, não o elimina. Aumentar o timeout da Lambda posterga o estouro sem resolver a causa. A regra do EventBridge avisa sobre eventos do job, mas não carrega o estado do pipeline entre as etapas.",
        "topic": "AWS Step Functions",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "A integração otimizada glue:startJobRun.sync no estado Task",
                true
            ],
            [
                "A integração SDK startJobRun seguida de getJobRun em loop",
                false
            ],
            [
                "Aumentar o timeout da Lambda para o máximo e manter o polling",
                false
            ],
            [
                "Uma regra do EventBridge que observa a falha do job e avisa o time",
                false
            ]
        ]
    },
    {
        "statement": "O time vai converter seis anos de histórico em CSV para Parquet particionado por mês usando apenas o Athena. A tentativa de fazer a conversão inteira em uma única CTAS falha porque a query gera mais partições do que o limite de uma execução suporta. Como reestruturar a conversão?",
        "explanation": "Cada CTAS gera um número limitado de partições por execução, então a conversão de seis anos precisa ser fatiada em janelas: uma CTAS por mês, com filtro de faixa de datas na cláusula WHERE, gravando no mesmo destino particionado. Converter sem particionar abandona justamente as partições que barateiam as queries seguintes. O INSERT INTO acrescenta linhas em tabela já criada e não substitui a conversão de formato e partições que a CTAS faz de uma vez. Subir um job do Glue viola a restrição de usar apenas o Athena.",
        "topic": "Amazon Athena",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Executar uma CTAS por janela mensal, filtrando a faixa de datas",
                true
            ],
            [
                "Executar a CTAS de uma vez sem particionar e particionar depois",
                false
            ],
            [
                "Criar a tabela vazia e popular com INSERT INTO particionado",
                false
            ],
            [
                "Subir um job do Glue só para essa conversão pontual do histórico",
                false
            ]
        ]
    },
    {
        "statement": "Uma tabela do Athena aponta para pastas no formato s3://lake/eventos/2026/12/04/, sem o padrão chave=valor, e novos dias chegam a todo momento. O time quer que as queries enxerguem as partições novas sem rodar crawler, MSCK ou ALTER TABLE a cada carga e sem renomear as pastas existentes. Qual recurso atende?",
        "explanation": "A projeção de partições declara o intervalo de datas e o template de localização nas propriedades da tabela, e o Athena calcula a partição certa na hora da query, aceitando leiautes sem chave=valor e dispensando qualquer registro no catálogo. O MSCK agendado pressupõe o padrão Hive e roda a cada hora, operação que o cenário quer cortar. O crawler disparado por evento também registra partição a partição e não cobre leiaute sem chave=valor. O script com ADD PARTITION é manutenção manual que a projeção elimina.",
        "topic": "Amazon Athena",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Projeção de partições com template de localização nas TBLPROPERTIES",
                true
            ],
            [
                "Um MSCK REPAIR TABLE agendado a cada hora por regra do EventBridge Scheduler",
                false
            ],
            [
                "Crawler do Glue disparado por evento de objeto criado no bucket",
                false
            ],
            [
                "ALTER TABLE ADD PARTITION diário gerado por um script do time",
                false
            ]
        ]
    },
    {
        "statement": "Um job Spark do Glue roda todas as noites sobre um prefixo que acumula arquivos e tem volume variável ao longo do mês. A fatura em DPU-hora cresce sem parar e o time quer atacar a causa sem reduzir a janela de processamento. Quais duas práticas reduzem o custo? (Selecione DUAS opções.)",
        "explanation": "O job bookmark faz cada execução ler apenas os arquivos novos, cortando o reprocesso que cresce a fatura noite após noite, e o auto scaling ajusta a contagem de workers à carga variável, pagando DPU-hora só do necessário. Trocar todos os workers por G.2X dobra a capacidade de cada worker sem atacar reprocesso nem ociosidade. Fixar workers no valor de pico paga capacidade parada a maior parte do mês. Resetar o bookmark toda noite força o relê do histórico completo, o oposto do objetivo.",
        "topic": "AWS Glue",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Habilitar o job bookmark para processar apenas os arquivos novos",
                true
            ],
            [
                "Habilitar o auto scaling com mínimo e máximo de workers por execução",
                true
            ],
            [
                "Trocar todos os workers de G.1X por G.2X e manter a contagem fixa sempre",
                false
            ],
            [
                "Fixar a contagem de workers no valor de pico para a execução acabar antes",
                false
            ],
            [
                "Resetar o bookmark todas as noites antes da execução noturna do job",
                false
            ]
        ]
    },
    {
        "statement": "Um lake guarda JSON sem compressão e sem partições, e as queries do Athena filtram sempre por data varrendo tudo. Além de baratear as queries rotineiras, o time quer impedir que uma consulta avulsa de analista estoure o orçamento. Quais duas ações atacam essas frentes? (Selecione DUAS opções.)",
        "explanation": "A conversão para Parquet comprimido com partições de data reduz drasticamente os bytes varridos pelas queries rotineiras que filtram por data, e o limite de bytes por query no workgroup derruba a consulta avulsa antes de ela encarecer a fatura. Mover os objetos para Standard-IA barateia o repouso, não a varredura, e ainda acrescenta taxa de recuperação. O MSCK diário tenta registrar partições de um leiaute que nem existe, sem particionar nada. Aumentar a concorrência do workgroup paraleliza gastos, não os corta.",
        "topic": "Amazon Athena",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Converter os dados para Parquet comprimido e particionado por data",
                true
            ],
            [
                "Definir limite de bytes varridos por query no workgroup do time",
                true
            ],
            [
                "Mover os objetos para S3 Standard-IA para baratear a varredura",
                false
            ],
            [
                "Agendar um MSCK REPAIR TABLE diário sobre o prefixo dos dados",
                false
            ],
            [
                "Aumentar a concorrência de queries do workgroup no console do Athena",
                false
            ]
        ]
    },
    {
        "statement": "Uma state machine precisa: repetir a chamada de um job transitório com espera crescente entre as tentativas, seguir por caminhos diferentes conforme a saída de uma validação e aplicar o mesmo bloco de etapas a cada item de uma lista com paralelismo limitado. Quais três estados ou blocos implementam esses requisitos? (Selecione TRÊS opções.)",
        "explanation": "O Retry repete a tarefa com espera crescente por meio de IntervalSeconds e BackoffRate, o Choice ramifica conforme a saída do estado anterior e o Map aplica o bloco a cada item da lista com o paralelismo limitado pelo próprio estado. O Wait apenas atrasa o fluxo com pausa fixa, sem repetir nem avaliar condição. O Parallel executa ramos diferentes ao mesmo tempo, não repete um mesmo bloco por item de lista.",
        "topic": "AWS Step Functions",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Retry, com IntervalSeconds e BackoffRate no estado Task",
                true
            ],
            [
                "Choice, com condições sobre a saída do estado anterior",
                true
            ],
            [
                "Map, com MaxConcurrency configurado para a lista de itens",
                true
            ],
            [
                "Wait, com pausa fixa entre as execuções do bloco de etapas",
                false
            ],
            [
                "Parallel, com todos os itens executados em ramos simultâneos",
                false
            ]
        ]
    },
    {
        "statement": "Uma empresa monta seu primeiro pipeline na AWS, formado apenas por serviços nativos: jobs do Glue, queries no Athena e cargas no Redshift. O time nunca usou Airflow, prefere construir o fluxo visualmente com pouco código e pagar pelo uso, sem ambiente de orquestração rodando continuamente. Qual serviço atende?",
        "explanation": "O Step Functions orquestra serviços nativos com integrações diretas, autoria visual no Workflow Studio e custo por transição de estado, sem nenhum ambiente rodando quando o pipeline está parado. O MWAA mantém um Airflow gerenciado cobrando continuidade e exigindo DAGs em Python que o time não conhece. Os triggers do Glue só encadeiam recursos do próprio Glue, deixando Athena e Redshift fora. As regras do EventBridge reagem a eventos sem manter o estado do pipeline entre etapas.",
        "topic": "AWS Step Functions",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "AWS Step Functions com integrações diretas dos serviços",
                true
            ],
            [
                "Amazon MWAA com os DAGs escritos em Python pelo time",
                false
            ],
            [
                "Triggers condicionais do Glue encadeando jobs e crawlers",
                false
            ],
            [
                "Regras encadeadas do EventBridge observando cada serviço",
                false
            ]
        ]
    },
    {
        "statement": "Registros fiscais devem ficar retidos por 7 anos em armazenamento multi-AZ, são consultados cerca de uma vez por trimestre e, quando consultados, precisam voltar em milissegundos direto nas ferramentas de analytics. Qual classe do S3 minimiza o custo atendendo ao conjunto?",
        "explanation": "O Glacier Instant Retrieval tem GB mais barato que Standard e Standard-IA para o acesso trimestral, responde em milissegundos e segue multi-AZ, cumprindo latência, custo e resiliência ao mesmo tempo. O Standard pagaria o GB mais caro durante todo o período de retenção. O Deep Archive custa menos por GB, mas recupera em horas, quebrando a exigência de milissegundos. O One Zone-IA perde o dado se a zona de disponibilidade cair, violando a resiliência exigida.",
        "topic": "Amazon S3",
        "domain": "Data Store Management",
        "options": [
            [
                "S3 Glacier Instant Retrieval, com leitura em milissegundos",
                true
            ],
            [
                "S3 Standard durante todo o período de retenção de sete anos",
                false
            ],
            [
                "S3 Glacier Deep Archive, com restauração em até algumas horas",
                false
            ],
            [
                "S3 One Zone-IA, que mantém o dado em uma única zona de disponibilidade",
                false
            ]
        ]
    },
    {
        "statement": "Um bucket recebe uploads multipart de arquivos grandes feitos por dezenas de clientes, e vários uploads são abandonados no meio. O monitoramento mostra que o tamanho faturado do bucket cresce bem além da soma dos objetos completos listados. Qual ação de ciclo de vida resolve a diferença?",
        "explanation": "Uploads multipart abandonados continuam faturados como partes incompletas até serem abortados, e é essa a diferença entre o tamanho cobrado e os objetos listados; a ação que aborta multipartes incompletas após alguns dias limpa o excedente. A transição para Standard-IA move objetos completos e não toca nas partes órfãs. O versionamento organiza versões de objetos concluídos, não uploads interrompidos. A expiração de objetos deletaria dados válidos sem atacar as partes abandonadas.",
        "topic": "Amazon S3",
        "domain": "Data Store Management",
        "options": [
            [
                "Uma regra que aborta uploads multipart incompletos após alguns dias",
                true
            ],
            [
                "Uma regra de transição dos objetos completos para a classe Standard-IA",
                false
            ],
            [
                "Habilitar versionamento do bucket para limpar as versões antigas",
                false
            ],
            [
                "Uma regra de expiração de objetos com mais de um ano de criação",
                false
            ]
        ]
    },
    {
        "statement": "No Redshift, as consultas que juntam fat_vendas e dim_cliente pela coluna cliente_id mostram redistribuição de rede das duas tabelas no plano de execução, mesmo com o cluster ocioso. As duas tabelas estão com DISTSTYLE EVEN. Qual mudança elimina a redistribuição nesse join?",
        "explanation": "Com DISTKEY cliente_id nas duas tabelas, as linhas dos dois lados do join passam a morar no mesmo nó e a redistribuição de rede desaparece, independentemente da carga do cluster. O DISTKEY data_id na fato deixa o join pela cliente_id não co-localizado, mesmo com a dimensão replicada em ALL. O SORTKEY ordena o disco e não decide em que nó a linha mora. Dobrar o número de nós amplia capacidade sem remover o movimento de dados, apenas o encarece.",
        "topic": "Amazon Redshift",
        "domain": "Data Store Management",
        "options": [
            [
                "DISTKEY cliente_id na fato e na dimensão do cliente",
                true
            ],
            [
                "DISTKEY data_id na fato e DISTSTYLE ALL na dimensão",
                false
            ],
            [
                "SORTKEY compound por cliente_id nas duas tabelas da junção",
                false
            ],
            [
                "Dobrar o número de nós e manter o estilo EVEN nas tabelas",
                false
            ]
        ]
    },
    {
        "statement": "Um time pequeno padronizou o BI no SQL do Redshift conectado por JDBC, mas as consultas rodam só em horário comercial, com picos curtos e ninguém para dimensionar nem administrar cluster. O time quer pagar pela capacidade efetivamente usada quando o trabalho acontece. Qual implantação atende?",
        "explanation": "O Redshift Serverless mede o uso em RPU que escalam com as queries e saem da fatura quando o trabalho para, sem dimensionar nós nem administrar cluster, o encaixe para o time sem DBA e com uso restrito ao horário comercial. O cluster provisionado com RA3 e Savings Plans exige sizing e paga capacidade contínua. O Aurora é OLTP e sofre com as agregações pesadas de warehouse. As filas WLM organizam a concorrência dentro de um cluster que seguiria mal dimensionado.",
        "topic": "Amazon Redshift Serverless",
        "domain": "Data Store Management",
        "options": [
            [
                "Redshift Serverless, com uso medido em RPU pelas queries",
                true
            ],
            [
                "Cluster provisionado com nós RA3 cobertos por Savings Plans",
                false
            ],
            [
                "Aurora PostgreSQL com as mesmas queries analíticas de BI",
                false
            ],
            [
                "Cluster provisionado menor com filas WLM rigorosas por equipe",
                false
            ]
        ]
    },
    {
        "statement": "Um painel executivo recalcula a mesma agregação de vendas por dia e região a cada carga que entra, varrendo fat_vendas de novo a cada abertura, e o time quer o resultado pré-computado e atualizado sem passo manual de manutenção. Qual recurso do Redshift atende?",
        "explanation": "A materialized view guarda fisicamente o resultado da agregação e o refresh automático a mantém atualizada conforme as cargas entram, sem passo manual, servindo o painel com leitura curta. A tabela agregada recriada por CTAS a cada carga é um passo de pipeline a manter à mão, o que o cenário descarta. A tabela externa do Spectrum consulta o dado frio no S3 e não pré-computa nada. A fila dedicada do WLM isola concorrência, mas não elimina a varredura repetida da fato.",
        "topic": "Amazon Redshift",
        "domain": "Data Store Management",
        "options": [
            [
                "Uma materialized view com refresh automático habilitado",
                true
            ],
            [
                "Uma tabela agregada recriada por CTAS a cada carga do pipeline",
                false
            ],
            [
                "Uma tabela externa do Spectrum apontando para o lake no S3",
                false
            ],
            [
                "Uma fila dedicada do WLM com mais memória para as queries do painel",
                false
            ]
        ]
    },
    {
        "statement": "Uma tabela do DynamoDB usa usuario_id como chave de partição e data_evento como sort key. Um novo requisito exige listar os eventos do mesmo usuário ordenados por valor, com leitura fortemente consistente, sem trocar a chave primária da tabela. O que criar?",
        "explanation": "O LSI mantém a chave de partição da tabela e troca a sort key, aqui para valor, permitindo leitura fortemente consistente dentro da mesma partição, que é exatamente o requisito. O GSI aceita outra chave de partição, mas só oferece consistência eventual. A segunda tabela duplicada por valor dobra dado e sincronização para o mesmo acesso. O Scan com filtro varre a tabela inteira a cada consulta, o anti padrão de custo que o cenário não pede.",
        "topic": "Amazon DynamoDB",
        "domain": "Data Store Management",
        "options": [
            [
                "Um LSI com a mesma partição e valor como sort key",
                true
            ],
            [
                "Um GSI com valor como chave de partição do índice",
                false
            ],
            [
                "Uma segunda tabela com o dado duplicado por valor",
                false
            ],
            [
                "Um Scan com filtro por valor em leitura fortemente consistente",
                false
            ]
        ]
    },
    {
        "statement": "A produção roda em Aurora PostgreSQL e o time precisa desses dados no Redshift com defasagem de minutos, consultando-os junto com as tabelas que já vivem no warehouse, sem manter servidores, jobs ou instâncias de replicação próprios. Qual integração atende diretamente?",
        "explanation": "A integração zero-ETL replica o Aurora PostgreSQL para um banco dedicado no Redshift com defasagem de minutos, gerida pela AWS, sem instância de replicação, job ou unload do time, e o dado chega pronto para cruzar com o warehouse existente. A tarefa contínua de DMS com CDC atende a defasagem, mas mantém a infraestrutura própria que o cenário descarta. O job do Glue horário adiciona defasagem e operação de pipeline. O unload noturno congela o dado em cópias de horas atrás.",
        "topic": "Amazon Aurora zero-ETL",
        "domain": "Data Store Management",
        "options": [
            [
                "A integração zero-ETL do Aurora PostgreSQL para o Redshift",
                true
            ],
            [
                "Uma tarefa contínua de DMS com CDC e instância de replicação",
                false
            ],
            [
                "Um job do Glue agendado de hora em hora sobre o banco de origem",
                false
            ],
            [
                "Um unload noturno do Aurora para o S3 e COPY no Redshift",
                false
            ]
        ]
    },
    {
        "statement": "No Aurora MySQL, os relatórios de BI leem réplicas de leitura sem impactar a escrita do primário. Por que a replicação dessas réplicas tem defasagem mínima em relação ao writer?",
        "explanation": "No Aurora, o writer e as réplicas compartilham a mesma camada de armazenamento distribuído: a escrita aparece para as réplicas sem cópia extra de dado, daí a defasagem mínima. A cópia completa e assíncrona por réplica descreve o modelo das réplicas do RDS, não o do Aurora. A promoção a primária é evento de failover, não rotina de leitura de relatório. Um proxy que roteia leituras ao primário concentraria a carga no writer, o contrário do objetivo.",
        "topic": "Amazon Aurora",
        "domain": "Data Store Management",
        "options": [
            [
                "As réplicas compartilham a mesma camada de armazenamento do writer",
                true
            ],
            [
                "Cada réplica mantém uma cópia completa e assíncrona dos dados do volume",
                false
            ],
            [
                "As réplicas são promovidas a primárias a cada leitura de relatório",
                false
            ],
            [
                "Um proxy roteia as leituras direto para a instância primária",
                false
            ]
        ]
    },
    {
        "statement": "A dim_cliente usa SCD tipo 2 com valida_de e valida_ate. No processamento diário, o ETL detecta que um cliente mudou de cidade. O que o ETL deve fazer com a linha atual desse cliente?",
        "explanation": "O SCD tipo 2 preserva o histórico fechando a vigência da linha atual, com valida_ate preenchido, e inserindo a linha nova com a cidade correta e nova vigência aberta. Atualizar a coluna na linha no lugar é o comportamento do tipo 1, que apaga o passado. Excluir a linha atual antes de inserir a nova perde a versão anterior da dimensão. Inserir sem fechar a vigência deixa duas linhas ativas e corrompe o join por faixa de datas.",
        "topic": "Modelagem dimensional",
        "domain": "Data Store Management",
        "options": [
            [
                "Fechar a vigência da linha atual e inserir a nova linha com a cidade",
                true
            ],
            [
                "Atualizar a coluna cidade da linha atual mantendo as datas de vigência",
                false
            ],
            [
                "Excluir a linha atual e inserir a linha nova com a cidade corrigida",
                false
            ],
            [
                "Inserir a linha nova sem alterar a vigência da linha já existente",
                false
            ]
        ]
    },
    {
        "statement": "Uma correção de qualidade de dados vai sobrescrever nomes de cidade grafados errado na dim_cliente, e o time concorda que não há valor analítico em guardar as versões com erro de digitação. Qual tratamento de SCD aplica nesse caso?",
        "explanation": "Correção de digitação sem valor analítico é o caso clássico do SCD tipo 1: sobrescrever o atributo na linha vigente, sem versionar nada. O tipo 2 multiplicaria a dimensão com versões de erro que ninguém vai consultar, inchando a tabela e os joins. Restringir o tipo 2 a clientes com mais de uma correção cria regra híbrida sem ganho. Snapshot mensal guardado em bucket não é consultável como dimensão integrada ao modelo.",
        "topic": "Modelagem dimensional",
        "domain": "Data Store Management",
        "options": [
            [
                "Tipo 1, sobrescrevendo o atributo na linha vigente",
                true
            ],
            [
                "Tipo 2, versionando cada correção com faixa de vigência",
                false
            ],
            [
                "Tipo 2 apenas para os clientes com mais de uma correção",
                false
            ],
            [
                "Snapshot mensal da dimensão guardado em outro bucket do S3",
                false
            ]
        ]
    },
    {
        "statement": "O time da tabela de pedidos avalia criar um índice secundário para o novo padrão de consulta e revisou as características dos índices do DynamoDB antes da decisão. Sobre índices secundários globais (GSI), quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "O GSI pode ter chave de partição e sort key próprias, diferentes das da tabela, e suas leituras são sempre eventualmente consistentes; são as duas afirmações corretas. A leitura fortemente consistente, com o dobro de custo de capacidade, é comportamento da tabela base e do LSI, não do GSI. O GSI pode ser criado depois da tabela; quem só nasce junto com a tabela é o LSI. O GSI tem capacidade própria, não compartilha a provisionada da tabela base.",
        "topic": "Amazon DynamoDB",
        "domain": "Data Store Management",
        "options": [
            [
                "O GSI pode usar uma chave de partição diferente da chave da tabela",
                true
            ],
            [
                "A consulta no GSI é eventualmente consistente, sem modo forte",
                true
            ],
            [
                "O GSI aceita leitura fortemente consistente com o dobro de RCU",
                false
            ],
            [
                "O GSI só pode ser criado junto com a criação da tabela base",
                false
            ],
            [
                "O GSI compartilha obrigatoriamente a capacidade provisionada da tabela",
                false
            ]
        ]
    },
    {
        "statement": "O pipeline ingere as mudanças de uma tabela operacional do DynamoDB a partir do stream da tabela, para alimentar agregados em quase tempo real. Sobre o DynamoDB Streams como fonte dessa integração, quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "O stream retém os registros de mudança por 24 horas e entrega as mudanças de um mesmo item em ordem ao consumidor; são as duas afirmações corretas. Não há retenção indefinida: quem não consumir dentro da janela perde o registro. As remoções também geram registro de stream, não apenas inserções e atualizações. A gravação em um bucket do S3 exige consumidor ou integração no meio do caminho, o stream não entrega sozinho a lugar nenhum.",
        "topic": "Amazon DynamoDB Streams",
        "domain": "Data Store Management",
        "options": [
            [
                "Os registros de mudança ficam retidos por 24 horas no stream",
                true
            ],
            [
                "As mudanças de um mesmo item chegam ao consumidor em ordem",
                true
            ],
            [
                "O stream retém os registros indefinidamente até serem consumidos",
                false
            ],
            [
                "O stream captura apenas inserções e atualizações, nunca remoções",
                false
            ],
            [
                "O stream grava as mudanças direto em um bucket do S3 sem consumidor",
                false
            ]
        ]
    },
    {
        "statement": "O warehouse de varejo foi modelado em esquema estrela e o time de BI revisa o modelo antes do rollout dos painéis. Sobre o esquema estrela nesse warehouse, quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "No esquema estrela as dimensões ficam desnormalizadas para reduzir joins por consulta, e a tabela de fato carrega medidas aditivas com as chaves para as dimensões; são as duas afirmações corretas. Os atributos descritivos de contexto moram nas dimensões, não na fato. Normalizar dimensões em níveis define o esquema snowflake, que adiciona joins encadeados. A dimensão tempo é parte do modelo compartilhada por todas as fatos, não substituível por funções de data sem perder contexto.",
        "topic": "Modelagem dimensional",
        "domain": "Data Store Management",
        "options": [
            [
                "As dimensões ficam desnormalizadas para reduzir joins nas consultas",
                true
            ],
            [
                "A tabela de fato carrega medidas aditivas e chaves das dimensões",
                true
            ],
            [
                "A tabela de fato concentra os atributos descritivos do contexto do negócio",
                false
            ],
            [
                "As dimensões se normalizam em níveis, como no esquema snowflake",
                false
            ],
            [
                "A tabela de tempo é opcional e substituível por funções de data",
                false
            ]
        ]
    },
    {
        "statement": "As consultas de um warehouse filtram quase sempre por faixa de data e joinam fat_vendas com dim_produto pela coluna produto_id. Quais duas decisões de projeto de tabela melhoram a performance dessas consultas? (Selecione DUAS opções.)",
        "explanation": "O DISTKEY produto_id nas duas tabelas co-localiza o join da fato com a dimensão, e a sortkey compound pela coluna de data concentra nos blocos as faixas sempre filtradas, reduzindo varredura e movimento de rede. A sortkey interleaved em todas as colunas custa mais para manter sem ganho quando o filtro é fixo em data. O DISTSTYLE EVEN espalha ao acaso e mantém a redistribuição no join. Aumentar o número de nós escala o cluster sem corrigir o projeto de tabela.",
        "topic": "Amazon Redshift",
        "domain": "Data Store Management",
        "options": [
            [
                "DISTKEY produto_id na fato e na dimensão do produto",
                true
            ],
            [
                "SORTKEY compound com a coluna de data na fato",
                true
            ],
            [
                "SORTKEY interleaved em todas as colunas da tabela de fatos",
                false
            ],
            [
                "DISTSTYLE EVEN na fato e nas dimensões do warehouse",
                false
            ],
            [
                "Aumentar o número de nós do cluster provisionado",
                false
            ]
        ]
    },
    {
        "statement": "Uma função Lambda de enriquecimento registra a linha PAGAMENTO_REJEITADO no log group sempre que um pagamento falha na validação. O time quer ser alertado quando essas falhas passarem de um limiar por hora, contando as ocorrências a partir dos próprios logs. Qual recurso monta essa contagem com alarme?",
        "explanation": "O metric filter conta ocorrências de um padrão no log group e transforma a contagem em métrica, sobre a qual um alarme do CloudWatch notifica ao cruzar o limiar. O subscription filter move os eventos de log para outro destino, mas não conta nem alerta. A consulta salva no Logs Insights depende de execução manual e não dispara notificação. O CloudTrail registra chamadas de API, não o conteúdo do log da aplicação.",
        "topic": "Amazon CloudWatch",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Metric filter que transforma o padrão em métrica, com alarme no CloudWatch",
                true
            ],
            [
                "Subscription filter que encaminha os logs de pagamento para um bucket central",
                false
            ],
            [
                "Consulta salva no Logs Insights executada manualmente toda manhã",
                false
            ],
            [
                "Data events do CloudTrail habilitados para a função Lambda",
                false
            ]
        ]
    },
    {
        "statement": "De madrugada, a API de um parceiro às vezes devolve zero registros e o job de ingestão termina com sucesso, sem nenhum erro técnico. A área de dados precisa perceber essa queda de volume dentro de uma hora após acontecer. Qual abordagem detecta o problema?",
        "explanation": "Nenhuma métrica técnica dispara porque nada falhou; a queda é de negócio. O código do job pode emitir uma métrica custom com o volume de registros processados por execução, e um alarme de valor baixo notifica o time dentro da janela exigida. O alarme na métrica Errors permanece em zero, log em debug exige leitura humana sem alerta e os traces mostram caminho e latência do código, não o volume ingerido.",
        "topic": "Amazon CloudWatch",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Métrica custom de registros processados, com alarme de valor baixo",
                true
            ],
            [
                "Alarme na métrica Errors da função Lambda que orquestra a ingestão",
                false
            ],
            [
                "Aumentar o nível de log do job para debug e revisar manualmente as linhas de cada execução",
                false
            ],
            [
                "Instrumentar o job com OpenTelemetry e acompanhar os traces gerados",
                false
            ]
        ]
    },
    {
        "statement": "Um job do Glue falha de forma intermitente e o time precisa investigar procurando, nos logs das execuções dos últimos quinze dias, as linhas de ERROR com o stack trace correspondente. Qual recurso faz essa pesquisa sem exportar nada?",
        "explanation": "O Logs Insights consulta log groups com linguagem própria, filtrando período, nível e padrão, e devolve as linhas com o contexto do erro. O metric filter apenas conta um padrão fixo transformando-o em métrica, sem contexto de stack trace. Exportar os log streams para um bucket e ler no Athena é um caminho lento e manual para o que a consulta resolve na hora. O CloudTrail guarda chamadas de API, não o output dos jobs.",
        "topic": "Amazon CloudWatch Logs",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Uma consulta no CloudWatch Logs Insights sobre o log group do job",
                true
            ],
            [
                "Um metric filter configurado para o padrão ERROR no log group",
                false
            ],
            [
                "A exportação dos log streams para um bucket e a leitura no Athena",
                false
            ],
            [
                "O histórico de eventos do CloudTrail filtrado por nome do job",
                false
            ]
        ]
    },
    {
        "statement": "Um pedido atravessa uma função Lambda, uma fila SQS e um job do Glue antes de chegar ao lake, e o time não sabe em qual salto o tempo de processamento se acumula. Precisam do tempo gasto em cada serviço e do mapa de dependências. Quais DUAS peças compõem essa solução? (Selecione DUAS opções.)",
        "explanation": "A instrumentação distribuída atual é OpenTelemetry com a AWS Distro for OpenTelemetry, que propaga o contexto entre Lambda, SQS e Glue. O console do X-Ray segue sendo a tela onde os traces coletados aparecem com o mapa de dependências e o tempo por salto. O X-Ray SDK está em manutenção e não é o caminho para código novo. O CloudTrail Insights detecta anomalias de chamadas de API e o metric filter conta padrões de log; nenhum dos dois mede latência entre serviços.",
        "topic": "AWS Distro for OpenTelemetry",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Instrumentar os componentes com OpenTelemetry usando a ADOT",
                true
            ],
            [
                "Analisar os traces coletados no console do X-Ray",
                true
            ],
            [
                "Instrumentar o código novo com o X-Ray SDK em cada serviço do fluxo",
                false
            ],
            [
                "Habilitar o CloudTrail Insights na conta do pipeline",
                false
            ],
            [
                "Criar um metric filter por serviço contando chamadas",
                false
            ]
        ]
    },
    {
        "statement": "Um delivery stream do Amazon Data Firehose grava no S3 com um buffer de intervalo curto e gera milhares de arquivos de poucos KB por dia, encarecendo a listagem e as requisições no lake. Uma latência de entrega de alguns minutos é aceitável e o time não quer acrescentar etapa de processamento. Qual ajuste ataca a causa?",
        "explanation": "O tamanho e o intervalo de buffer definem quanto dado é acumulado antes de cada gravação; aumentar ambos produz objetos maiores e menos numerosos na origem, dentro da latência aceitável e sem nova etapa. Reduzir o intervalo entrega com mais frequência e multiplica o problema. O job de concatenação é remediação após o estrago e adiciona a etapa proibida pelo enunciado. A partição dinâmica organiza os prefixos de destino, mas não cresce o tamanho dos arquivos.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Aumentar o tamanho e o intervalo de buffer do delivery stream",
                true
            ],
            [
                "Reduzir o intervalo de buffer para entrega mais frequente ao bucket",
                false
            ],
            [
                "Criar um job do Glue que concatena os arquivos após a entrega",
                false
            ],
            [
                "Habilitar a partição dinâmica no delivery stream por chave de evento",
                false
            ]
        ]
    },
    {
        "statement": "Uma tabela de eventos foi particionada por e-mail do usuário e hoje tem milhões de pastas com arquivos minúsculos, deixando o planejamento das consultas lento e as requisições do S3 caras. A reescrita da tabela é aceitável. Qual mudança resolve o problema na raiz?",
        "explanation": "Particionar por coluna de alta cardinalidade como e-mail explode o número de prefixos; a regra saudável é granularidade alinhada à janela de consulta com cardinalidade moderada, e a data de ingestão entrega isso. A projeção de partições calcula valores de partição por padrão, mas não muda o layout físico de milhões de pastas minúsculas. O gzip reduz bytes lidos sem tocar a quantidade de objetos. Mais DPUs no job aceleram a escrita e não alteram o desenho da tabela.",
        "topic": "Particionamento no Amazon S3",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Reparticionar por data de ingestão, com poucas chaves de baixa cardinalidade",
                true
            ],
            [
                "Manter o particionamento por e-mail e habilitar a projeção de partições da tabela",
                false
            ],
            [
                "Compactar os arquivos de cada pasta de e-mail com gzip",
                false
            ],
            [
                "Aumentar os DPUs do job que escreve a tabela de eventos",
                false
            ]
        ]
    },
    {
        "statement": "Uma tabela do Athena é particionada por dt, o dia de ingestão, mas os analistas filtram sempre por event_date, a data de negócio gravada dentro dos arquivos. As consultas varrem partições inteiras mesmo para janelas de um dia. Qual mudança reduz a varredura sem trocar o motor de consulta?",
        "explanation": "O corte de partições só acontece quando o predicado casa com a chave de partição; reconstruir a tabela particionada por event_date faz o filtro das consultas eliminar diretórios inteiros. Uma view é SQL salvo e continua varrendo as mesmas partições. O limite de varredura do workgroup interrompe consultas que estouram, mas não reduz a varredura legítima. A CTAS diária copia o dado completo em vez de podar a leitura.",
        "topic": "Amazon Athena",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Reconstruir a tabela particionada por event_date, a coluna dos filtros",
                true
            ],
            [
                "Criar views nomeadas que aplicam o filtro de event_date em cada consulta",
                false
            ],
            [
                "Aumentar o limite de varredura do workgroup do Athena",
                false
            ],
            [
                "Materializar cópia diária completa da tabela com CTAS",
                false
            ]
        ]
    },
    {
        "statement": "Uma tabela larga em Parquet, sem particionamento, recebe cargas diárias; as consultas do painel filtram por data, projetam sempre as mesmas seis colunas e repetem a mesma agregação toda manhã. A fatura por bytes varridos no Athena cresceu. Quais TRÊS práticas reduzem a varredura dessas consultas? (Selecione TRÊS opções.)",
        "explanation": "Particionar pela coluna de data faz o predicado eliminar diretórios inteiros. Em formato colunar, listar apenas as colunas necessárias evita ler as dezenas que sobram. A CTAS materializa a agregação repetida varrendo a prata uma vez e servindo o painel da tabela resultante. Views apenas organizam o SQL sem reduzir bytes, e o LIMIT devolve menos linhas depois de varrer, sem cortar a leitura.",
        "topic": "Amazon Athena",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Particionar a tabela pela coluna de data usada nos filtros",
                true
            ],
            [
                "Listar apenas as colunas necessárias no SELECT das consultas",
                true
            ],
            [
                "Materializar a agregação repetida em uma tabela com CTAS",
                true
            ],
            [
                "Encapsular as consultas repetidas em views nomeadas por painel de negócio",
                false
            ],
            [
                "Adicionar LIMIT às consultas de agregação do painel",
                false
            ]
        ]
    },
    {
        "statement": "A camada bronze ocupa centenas de TB e as consultas só tocam a última semana, mas a conformidade exige guardar tudo por dois anos, com leitura eventual para auditoria. O custo de armazenamento na classe Standard incomoda. Qual recurso reduz esse custo mantendo o dado disponível?",
        "explanation": "O padrão de acesso é previsível: dado frio com leitura eventual. A regra de lifecycle que transiciona a bronze antiga por idade para uma classe de acesso mais fria reduz o custo guardando o objeto disponível para a auditoria. O Intelligent-Tiering é a escolha para padrão de acesso imprevisível e cobra monitoração sem necessidade aqui. A expiration apaga o dado e viola a retenção de dois anos. Recompactar os objetos não muda a classe de armazenamento.",
        "topic": "Amazon S3 Lifecycle",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Regra de lifecycle que transiciona a bronze antiga para classe mais fria",
                true
            ],
            [
                "Habilitar o S3 Intelligent-Tiering nos objetos da bronze",
                false
            ],
            [
                "Regra de lifecycle com expiration dos objetos da bronze após 90 dias de carga",
                false
            ],
            [
                "Compactar a bronze com um job Glue que regrava os objetos",
                false
            ]
        ]
    },
    {
        "statement": "Um job Spark do Glue roda toda noite com DPUs fixos, mas o perfil mostra estágios com carga muito desigual, e no mês passado uma execução travada passou a noite inteira queimando capacidade. O time quer cortar esses dois tipos de gasto sem mudar o código. Quais DUAS configurações ajudam? (Selecione DUAS opções.)",
        "explanation": "O auto scaling do Glue ajusta os DPUs conforme a demanda dos estágios do Spark, pagando capacidade só onde há carga. O timeout de execução encerra a execução travada que queimaria DPU a noite toda, exatamente o incidente do mês passado. Um cluster EMR permanente troca custo variável por custo fixo de 24 horas. Fixar menos DPUs não resolve a execução travada nem se adapta à carga desigual, e o job Spark desse porte não cabe em uma função Lambda.",
        "topic": "AWS Glue",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Habilitar o auto scaling do job para ajustar os DPUs por estágio",
                true
            ],
            [
                "Configurar um timeout de execução para o job do Glue",
                true
            ],
            [
                "Manter um cluster EMR permanente ligado para reaproveitar entre execuções",
                false
            ],
            [
                "Fixar menos DPUs no job e aceitar janelas de execução maiores",
                false
            ],
            [
                "Reescrever o job como função Lambda com memória máxima",
                false
            ]
        ]
    },
    {
        "statement": "Um consumidor de um Kinesis Data Stream grava pedidos em uma tabela do DynamoDB e, após rebalanceamentos e replays, o mesmo evento chega duas vezes e gera registros duplicados. A entrega do stream é ao menos uma vez e não pode ser trocada. Como o consumidor garante efeito de uma só vez?",
        "explanation": "Com uma chave estável, como o id do evento, a escrita condicional que só insere se a chave ainda não existe torna o replay inócuo no destino. A FIFO deduplica apenas dentro de uma janela curta de chegada e não cobre replays tardios do stream. Checkpoints mais frequentes aumentam o risco de perder dado em falha. O job noturno de deduplicação deixa o efeito duplicado acontecer e paga duas vezes pelo processamento.",
        "topic": "Amazon DynamoDB",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Escrita condicional por chave de idempotência do evento no DynamoDB",
                true
            ],
            [
                "Interpor uma fila SQS FIFO entre o stream e o consumidor para deduplicar",
                false
            ],
            [
                "Salvar checkpoints do consumidor com mais frequência",
                false
            ],
            [
                "Rodar um job noturno que remove duplicatas da tabela",
                false
            ]
        ]
    },
    {
        "statement": "Um consumidor de uma fila SQS padrão leva cerca de quatro minutos por mensagem, e as mensagens voltam a ficar visíveis antes de o processamento terminar, sendo entregues de novo a outros consumidores. Qual ajuste da própria fila ataca a reentrega prematura?",
        "explanation": "A mensagem só reaparece para outro consumidor depois de expirado o visibility timeout, então dimensioná-lo para o pior caso do processamento elimina a reentrega prematura. Reduzir o timeout libera mensagens ainda mais cedo e agrava o problema. Mandar para a DLQ após um recebimento descarta sem nova tentativa o que é apenas demorado. A deduplicação da FIFO cobre janela curta de chegada, não reentregas causadas por processamento longo.",
        "topic": "Amazon SQS",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Definir o visibility timeout compatível com o tempo de processamento",
                true
            ],
            [
                "Reduzir o visibility timeout da fila para liberar as mensagens mais rápido",
                false
            ],
            [
                "Configurar a DLQ com um único recebimento permitido",
                false
            ],
            [
                "Migrar a fila para SQS FIFO com deduplicação de conteúdo",
                false
            ]
        ]
    },
    {
        "statement": "Uma máquina de estado do Step Functions orquestra a carga e um passo do job do Glue falha de forma transitória por throttle. O time quer três tentativas automáticas com intervalo crescente e, se o erro persistir, notificar o plantonista em vez de abortar em silêncio. Qual mecanismo entrega isso?",
        "explanation": "O estado Task declara Retry com intervalo inicial, taxa de crescimento e número de tentativas, e o Catch captura o erro persistente e desvia para o estado de notificação. A regra do EventBridge que reinicia a execução refaz passos já concluídos sem backoff. Encadear uma segunda chamada fixa não reage ao sucesso da primeira nem escala o intervalo. O timeout do job do Glue trata execução longa, não é retry orquestrado.",
        "topic": "AWS Step Functions",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Retry com backoff no estado e Catch desviando para notificação",
                true
            ],
            [
                "Regra do EventBridge que reinicia a execução inteira da máquina",
                false
            ],
            [
                "Encadear uma segunda chamada do job logo após a primeira",
                false
            ],
            [
                "Aumentar o timeout do job do Glue na definição da máquina",
                false
            ]
        ]
    },
    {
        "statement": "Uma fintech exige que a tabela da prata de transações não chegue ao consumo com chave nula ou duplicada, e que a quebra de contrato derrube a execução e acione o time no mesmo dia. Quais DUAS peças do Glue Data Quality compõem esse controle? (Selecione DUAS opções.)",
        "explanation": "As regras declaradas em DQDL de unicidade e não nulidade são avaliadas junto da execução do job e a ação de falha derruba a execução quando a chave viola o contrato. As métricas da avaliação de qualidade são publicadas no CloudWatch, onde um alarme notifica o time no mesmo dia. O job com SQL manual reimplementa de forma frágil o que o serviço já entrega declarativo e sem métricas. O Macie classifica conteúdo sensível, não integridade de chave, e a amostragem manual semanal não atende o prazo.",
        "topic": "AWS Glue Data Quality",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Regras DQDL de unicidade e não nulidade avaliadas na execução do job",
                true
            ],
            [
                "Alarme sobre as métricas de qualidade publicadas no CloudWatch",
                true
            ],
            [
                "Job separado que agrupa e conta nulos com SQL manual antes de cada carga",
                false
            ],
            [
                "Varredura do Amazon Macie sobre os objetos da prata",
                false
            ],
            [
                "Amostragem manual semanal da tabela pelo time de dados",
                false
            ]
        ]
    },
    {
        "statement": "Uma tabela nova de clientes acabou de entrar no lake e o time quer começar a monitorar a qualidade sem saber ainda quais regras fazem sentido para esses dados. Qual recurso do Glue Data Quality acelera a criação do ruleset inicial?",
        "explanation": "O Glue Data Quality analisa os próprios dados e recomenda um ruleset de partida com regras de completude, unicidade e tipo, que o time refina depois. O schema catalogado pelo crawler só conhece colunas e tipos, sem estatísticas dos valores. O ruleset de uma tabela de outro domínio parte de dados com outra forma. Os logs de acesso do S3 mostram quem leu o objeto, não como o dado está.",
        "topic": "AWS Glue Data Quality",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Gerar regras recomendadas a partir da análise dos próprios dados",
                true
            ],
            [
                "Derivar regras apenas do schema catalogado pelo crawler da tabela",
                false
            ],
            [
                "Copiar o ruleset de uma tabela de outro domínio do lake",
                false
            ],
            [
                "Monitorar os logs de acesso do S3 para achar padrões anômalos",
                false
            ]
        ]
    },
    {
        "statement": "Quinze jobs do Glue de domínios diferentes compartilham uma única role ampla, e uma auditoria apontou que qualquer job consegue ler dados de todos os domínios. Um usuário de CI com poderes administrativos cria e atualiza esses jobs. Quais DUAS mudanças reduzem o raio de explosão? (Selecione DUAS opções.)",
        "explanation": "Uma role por job, com política enumerando só as ações e recursos daquele fluxo, impede que um script comprometido num domínio leia os outros. A condição iam:PassedToService restringe a qual serviço a role pode ser entregue, impedindo o CI de repassar a role do Glue para um EC2 qualquer. Rotacionar access keys mantém credencial de longa duração viva sem reduzir o escopo. O MFA protege o console interativo, não as chamadas do pipeline. Negar a criação de roles atrapalha a operação sem reduzir o poder das roles existentes.",
        "topic": "AWS IAM",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Uma role mínima por job, com só as ações e recursos daquele job",
                true
            ],
            [
                "Condition iam:PassedToService restringindo a entrega da role ao Glue",
                true
            ],
            [
                "Rotacionar as access keys do usuário de CI a cada 30 dias",
                false
            ],
            [
                "Exigir MFA no console para o usuário de CI que publica os jobs do Glue",
                false
            ],
            [
                "Aplicar SCP que nega a criação de novas roles na conta de dados",
                false
            ]
        ]
    },
    {
        "statement": "A conta de dados precisa deixar um role da conta parceira ler objetos de um prefixo do bucket, e os objetos são cifrados com SSE-KMS usando uma CMK da conta de dados. Quais DUAS concessões a conta de dados precisa fazer para a leitura funcionar? (Selecione DUAS opções.)",
        "explanation": "A leitura de objeto cifrado com SSE-KMS exige as duas portas: a permissão de objeto na bucket policy e a permissão de uso da chave na política da CMK, ambas apontando o principal externo. As bucket keys reduzem o custo das requisições ao KMS, não concedem acesso a ninguém. Criar usuário com credenciais enviadas ao parceiro viola a prática de credencial temporária. A política IAM de um usuário da própria conta não alcança principal de outra conta.",
        "topic": "AWS KMS",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Bucket policy concedendo s3:GetObject ao role da conta parceira",
                true
            ],
            [
                "Key policy da CMK concedendo kms:Decrypt ao role da conta parceira",
                true
            ],
            [
                "Habilitar S3 Bucket Keys no bucket do prefixo compartilhado",
                false
            ],
            [
                "Criar usuário IAM na conta de dados e enviar as credenciais ao parceiro",
                false
            ],
            [
                "Conceder kms:Decrypt na política IAM de um usuário da própria conta",
                false
            ]
        ]
    },
    {
        "statement": "A política de segurança exige que todo acesso ao bucket do lake use exclusivamente HTTPS, e uma ferramenta legada foi flagrada enviando requisições por HTTP puro. Qual configuração bloqueia essas requisições?",
        "explanation": "A condição aws:SecureTransport avaliada como falsa numa bucket policy com Effect Deny recusa toda requisição que não venha por TLS, bloqueando o HTTP na origem, de onde vier. Migrar a criptografia padrão do bucket protege o dado em repouso e não o trânsito. O gateway VPC endpoint muda o caminho de rede da ferramenta sem obrigar TLS por política. O Object Lock garante imutabilidade de versões, não protocolo de acesso.",
        "topic": "Amazon S3",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Bucket policy com Deny quando aws:SecureTransport é falso",
                true
            ],
            [
                "Migrar a criptografia padrão do bucket de SSE-S3 para SSE-KMS com CMK",
                false
            ],
            [
                "Criar um gateway VPC endpoint do S3 para a ferramenta",
                false
            ],
            [
                "Habilitar Object Lock em modo governance no bucket",
                false
            ]
        ]
    },
    {
        "statement": "A conformidade exige que o material da chave do lake seja rotacionado periodicamente, sem regravar os objetos existentes e mantendo o controle e a auditoria de uso da chave que a empresa tem hoje. Qual ação atende?",
        "explanation": "A rotação automática da CMK simétrica no KMS troca o material da chave periodicamente sem regravar objetos, porque as cifras existentes continuam descriptografáveis pela mesma chave, e a política e a trilha de uso seguem intactas. Criar CMK nova e recopiar os objetos é trabalho e custo desnecessários. Trocar para SSE-S3 abre mão do controle e da auditoria por chave. Material de CMK gerada no KMS não é exportável para rotação externa.",
        "topic": "AWS KMS",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Habilitar a rotação automática da CMK simétrica no KMS",
                true
            ],
            [
                "Criar uma CMK nova a cada ciclo e recopiar todos os objetos",
                false
            ],
            [
                "Trocar a cifragem dos objetos para SSE-S3 gerenciada pelo serviço",
                false
            ],
            [
                "Exportar o material da chave e rotacionar em HSM da empresa",
                false
            ]
        ]
    },
    {
        "statement": "Analistas regionais consultam a tabela governada de vendas, e cada um deve enxergar apenas as linhas da própria região, sem criar cópias do dado nem depender de boa fé no SQL. Qual recurso do Lake Formation concede isso?",
        "explanation": "O data filter desce ao nível de linha com um predicado por região, e o Lake Formation entrega credenciais temporárias na hora da query já com o escopo do filtro aplicado. O grant de coluna esconde campos, não linhas, e deixaria todas as regiões visíveis. Uma tabela física por região multiplica pipelines e tira a governança do catálogo central. Views SQL dependem de o analista consultar a view certa e são contornáveis.",
        "topic": "AWS Lake Formation",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Data filter de nível de linha concedido com SELECT na tabela",
                true
            ],
            [
                "Grant de coluna que omite a coluna de região da tabela",
                false
            ],
            [
                "Uma tabela física por região, alimentada por jobs de carga separados",
                false
            ],
            [
                "Views SQL por região publicadas no Data Catalog do time",
                false
            ]
        ]
    },
    {
        "statement": "Analistas mudam de domínio com frequência, e atualizar acesso tabela a tabela a cada movimentação virou fila de tickets. O acesso deve seguir o atributo de domínio da pessoa, sem conceder nada além do que o domínio define. Qual mecanismo do Lake Formation resolve?",
        "explanation": "Etiquetando principals e recursos com LF-tags, a política por expressão liga quem carrega o atributo de domínio aos dados do mesmo atributo, e a movimentação do analista vira uma simples troca de tag. O grant individual repassado a cada mudança é exatamente a fila manual citada no enunciado. A política IAM não governa os grants do Lake Formation sobre tabelas registradas. Uma role por domínio com acesso amplo ao catálogo viola least privilege.",
        "topic": "AWS Lake Formation",
        "domain": "Data Security and Governance",
        "options": [
            [
                "LF-tags nos principals e nos recursos, com política por expressão",
                true
            ],
            [
                "Grant individual de SELECT repassado a cada movimentação",
                false
            ],
            [
                "Política IAM por domínio aplicada aos usuários analistas",
                false
            ],
            [
                "Uma role assumível por domínio com acesso amplo ao banco do catálogo",
                false
            ]
        ]
    },
    {
        "statement": "Exportações internas carregam números de matrícula no formato MAT seguido de seis dígitos, e os identificadores gerenciados do Macie não reconhecem esse padrão proprietário. O time quer que os findings apontem onde ele aparece. Qual recurso configura isso?",
        "explanation": "O custom data identifier descreve o padrão proprietário com expressão regular e palavras-chave de apoio, e os jobs do Macie passam a reportar as ocorrências como findings. Os identificadores gerenciados cobrem tipos comuns de dado pessoal, não formatos internos da empresa. A função Lambda com regex própria reimplementa a varredura com custo e sem o modelo de findings do serviço. O Comprehend analisa texto por chamada de API, não varre buckets.",
        "topic": "Amazon Macie",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Custom data identifier com expressão regular do padrão",
                true
            ],
            [
                "Confiar apenas nos identificadores gerenciados do Macie",
                false
            ],
            [
                "Função Lambda com regex que varre cada objeto do bucket",
                false
            ],
            [
                "Job do Amazon Comprehend sobre os objetos exportados",
                false
            ]
        ]
    },
    {
        "statement": "Arquivos de parceiros chegam ao bucket durante toda a madrugada e o time quer descobrir PII nos objetos novos sem rodar varredura manual, além de mover automaticamente para um prefixo de quarentena o que for apontado. Quais DUAS peças compõem o fluxo? (Selecione DUAS opções.)",
        "explanation": "O job de classificação agendado com periodicidade varre o bucket de recorrentemente e cobre os objetos novos sem intervenção. Os findings do Macie publicam eventos no EventBridge, e a regra aciona a remediação que move o objeto para a quarentena. A varredura ONE_TIME manual deixa janela sem cobertura entre execuções. O Inspector avalia vulnerabilidades de carga de trabalho de computação. O GuardDuty analisa ameaças de rede e de API, não o conteúdo dos objetos.",
        "topic": "Amazon Macie",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Job de classificação do Macie agendado com periodicidade no bucket",
                true
            ],
            [
                "Regra do EventBridge sobre os findings que aciona a remediação",
                true
            ],
            [
                "Varredura ONE_TIME executada manualmente pela equipe ao final de cada semana",
                false
            ],
            [
                "Habilitar o Amazon Inspector para o bucket de chegada",
                false
            ],
            [
                "Ativar o GuardDuty na conta para monitorar o conteúdo dos objetos",
                false
            ]
        ]
    },
    {
        "statement": "A organização tem quarenta contas e o time de segurança quer uma única trilha de eventos de management de todas elas, entregue num bucket central da conta de segurança, sem criar e manter uma trilha por conta. Qual recurso do CloudTrail entrega isso?",
        "explanation": "A organization trail, criada a partir da conta de gerenciamento da organização, registra os eventos de management de todas as contas numa trilha só, entregue no bucket central indicado. Trilhas criadas conta a conta apontando para o mesmo bucket funcionam, mas multiplicam configuração, custo de gestão e risco de esquecimento. O subscription filter move logs de aplicação, não eventos do CloudTrail. O Security Hub consolida achados de segurança, não o histórico de chamadas de API.",
        "topic": "AWS CloudTrail",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Uma organization trail criada na conta de gerenciamento da organização",
                true
            ],
            [
                "Uma trilha criada em cada conta, todas apontando para o bucket central",
                false
            ],
            [
                "Subscription filter central nos grupos de logs de cada conta",
                false
            ],
            [
                "Integração do Security Hub agregando os eventos das contas",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um incidente com remoção em massa de objetos, o time quer que picos incomuns de atividade de chamadas de API, como rajadas de exclusão, sejam apontados automaticamente pela própria trilha, sem montar detecção em outro serviço. Qual recurso atende?",
        "explanation": "O CloudTrail Insights analisa os eventos de management registrados pela trilha e sinaliza automaticamente os desvios de padrão, como a rajada de exclusões, entregando o evento de insight junto do histórico. O anomaly detection do CloudWatch exigiria métrica instrumentada à mão em outro serviço, o que o enunciado veda. A revisão manual de data events não escala nem é automática. O Macie classifica conteúdo sensível, não padrão de chamadas de API.",
        "topic": "AWS CloudTrail",
        "domain": "Data Security and Governance",
        "options": [
            [
                "CloudTrail Insights habilitado na trilha existente",
                true
            ],
            [
                "CloudWatch anomaly detection sobre uma métrica custom",
                false
            ],
            [
                "Revisão manual dos data events do S3 ao final do dia",
                false
            ],
            [
                "Macie com job agendado nos buckets do lake",
                false
            ]
        ]
    },
    {
        "statement": "O auditor quer saber quais identidades leram determinados objetos nos últimos três meses. Os data events do S3 estão habilitados e a trilha é entregue num bucket do S3. Qual forma mais direta de responder a essa pergunta com SQL?",
        "explanation": "Os arquivos da trilha no S3 viram tabela externa no Athena, e a consulta filtra evento, objeto e identidade no período desejado. A trilha não nasce em log group do CloudWatch por padrão, então o Logs Insights não encontra esses eventos. O histórico de eventos do console cobre janela curta e não expõe data events. O Macie varre conteúdo em busca de dado sensível, não consulta eventos de acesso.",
        "topic": "AWS CloudTrail",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Tabela do Athena apontando para o local dos arquivos da trilha",
                true
            ],
            [
                "Consulta no CloudWatch Logs Insights do log group da trilha",
                false
            ],
            [
                "Histórico de eventos no console do CloudTrail exportado para CSV",
                false
            ],
            [
                "Job do Macie no bucket da trilha filtrando nomes de objetos",
                false
            ]
        ]
    },
    {
        "statement": "A política manda eliminar dados pessoais do lake após cinco anos, e uma auditoria descobriu que objetos expirados continuavam recuperáveis porque o bucket tem versionamento e as versões antigas sobreviviam à regra. Qual configuração fecha essa brecha?",
        "explanation": "A regra de expiration apaga a versão atual do objeto, mas as versões não atuais só saem quando a lifecycle inclui a NoncurrentVersionExpiration, que é exatamente a brecha apontada pela auditoria. Suspender o versionamento não remove as versões que já existem. Transicionar as versões antigas para classe fria mantém o dado vivo em outra classe de armazenamento. O Object Lock impede a exclusão, o efeito contrário ao objetivo da política de eliminação.",
        "topic": "Amazon S3 Lifecycle",
        "domain": "Data Security and Governance",
        "options": [
            [
                "NoncurrentVersionExpiration das versões não atuais na regra de lifecycle",
                true
            ],
            [
                "Suspender o versionamento do bucket após a auditoria",
                false
            ],
            [
                "Transicionar as versões antigas do objeto para uma classe de armazenamento fria",
                false
            ],
            [
                "Habilitar Object Lock em modo governance no prefixo",
                false
            ]
        ]
    },
    {
        "statement": "Um estudo comportamental precisa da idade em faixa etária e da cidade dos clientes, nunca da identidade individual, e o resultado deve sair do escopo de dado pessoal da LGPD já na tabela entregue. Qual técnica aplicar na prata?",
        "explanation": "A anonimização por generalização converte a idade em faixa e a localização exata em cidade, removendo a possibilidade de reidentificação e tirando a tabela do escopo de dado pessoal. A pseudonimização mantém dado pessoal reidentificável pelo dicionário. A criptografia com CMK protege contra terceiros, mas o dado segue sendo pessoal para quem tem a chave. O mascaramento parcial na exibição mantém o valor original gravado.",
        "topic": "LGPD no data lake",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Anonimização por generalização de idade e localização",
                true
            ],
            [
                "Pseudonimização do identificador com dicionário guardado",
                false
            ],
            [
                "Criptografia dos campos sensíveis com uma CMK dedicada",
                false
            ],
            [
                "Mascaramento parcial do documento na exibição da tabela",
                false
            ]
        ]
    },
    {
        "statement": "Um auditor questiona se os arquivos da trilha entregues no bucket foram alterados depois da entrega. A empresa quer comprovar a integridade da cadeia de arquivos de log. Qual mecanismo do CloudTrail serve para essa comprovação?",
        "explanation": "O CloudTrail gera arquivos de digest que permitem validar se os arquivos de log permanecem intactos desde a entrega, comprovando a integridade da cadeia para o auditor. O ETag do objeto não é mecanismo de integridade de cadeia de trilha. O Object Lock em modo compliance protege contra alteração futura, mas não comprova o que aconteceu antes de sua ativação. O versionamento guarda histórico de versões sem atestar integridade.",
        "topic": "AWS CloudTrail",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Validação dos arquivos de digest de integridade da trilha",
                true
            ],
            [
                "Comparar os ETags dos objetos do bucket a cada auditoria",
                false
            ],
            [
                "Habilitar Object Lock em modo compliance no bucket de logs",
                false
            ],
            [
                "Ativar o versionamento do bucket de entrega da trilha",
                false
            ]
        ]
    },
    {
        "statement": "A origem CRM exporta oitenta colunas por cliente, mas os casos de uso do lake consomem apenas quinze, e a minimização da LGPD orienta coletar só o necessário. Em que ponto da arquitetura a decisão de descartar as colunas deve acontecer?",
        "explanation": "A minimização manda coletar apenas o dado necessário ao objetivo declarado, então a projeção das quinze colunas precisa acontecer na ingestão, impedindo que dado pessoal desnecessário exista no lake. A permissão de coluna no Lake Formation apenas esconde o que continua armazenado. Cifrar as colunas não utilizadas protege dado que nem deveria ter chegado. A retenção por prazo trata da guarda, não do escopo da coleta.",
        "topic": "LGPD no data lake",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Na ingestão, projetando apenas as colunas dos casos de uso",
                true
            ],
            [
                "No consumo, com permissões de coluna no Lake Formation",
                false
            ],
            [
                "No armazenamento, cifrando as colunas não utilizadas com CMK",
                false
            ],
            [
                "Na retenção, expirando as colunas não utilizadas após cinco anos",
                false
            ]
        ]
    },
    {
        "statement": "Uma fábrica coleta eventos de sensores que precisam ser consumidos em segundos por três aplicações distintas, cada uma no seu ritmo e com possibilidade de reler trechos já processados. Paralelamente, todos os eventos devem ser arquivados no S3 em Parquet organizado por data, com o mínimo de peças para operar. Qual arquitetura atende os dois requisitos?",
        "explanation": "O consumo em segundos com posições independentes e replay é o contrato do Kinesis Data Streams, e o arquivamento em Parquet por data sem nada para operar é exatamente o papel do Data Firehose anexado ao stream. O Firehose direto do produtor entrega arquivos, não expõe fluxo para leitura posicionada, então as aplicações ficariam sem consumo em segundos. O MSK atenderia o consumo, mas introduz cluster e ecossistema Kafka que o cenário não pede. Um job de streaming do Glue por aplicação multiplica peças de manutenção para uma necessidade que o stream já resolve.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Amazon Kinesis Data Streams para as aplicações, com Data Firehose anexado entregando Parquet no S3",
                true
            ],
            [
                "Amazon Data Firehose direto do produtor para o S3, com as aplicações consultando os arquivos gravados",
                false
            ],
            [
                "Amazon MSK com grupos de consumidores por aplicação e conector de arquivamento em Parquet",
                false
            ],
            [
                "AWS Glue com um job de streaming por aplicação, cada um gravando a própria saída no S3",
                false
            ]
        ]
    },
    {
        "statement": "A empresa vai construir o primeiro data lake e a origem é um Oracle on-premises que segue no ar por mais um ano. A demanda é copiar as tabelas uma vez, aplicar continuamente inserts, updates e deletes com poucos minutos de atraso e publicar uma prata em Parquet registrada no catálogo, sem administrar servidores de extração. Qual combinação atende?",
        "explanation": "O DMS resolve a dupla carga completa seguida de CDC lendo o log de transações do Oracle, gravando a bronze no S3 sem servidor de extração sua; crawler e job do Glue fecham catálogo e prata Parquet. O job Glue com JDBC agendado não enxerga updates e deletes entre janelas, violando a exigência de continuidade. Replicar direto para o Redshift entrega o warehouse, mas deixa de criar a bronze no S3 que o lake pede. O Schema Conversion Tool converte schemas entre bancos, não replica dados para o S3.",
        "topic": "AWS Database Migration Service",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "AWS DMS com carga completa e CDC para o S3, mais crawler e job do Glue na prata",
                true
            ],
            [
                "AWS Glue com conexão JDBC agendada de hora em hora extraindo deltas do Oracle",
                false
            ],
            [
                "AWS DMS replicando direto para o Amazon Redshift, sem passar pelo bucket bronze",
                false
            ],
            [
                "AWS Schema Conversion Tool convertendo o schema e exportando CSV para o S3",
                false
            ]
        ]
    },
    {
        "statement": "O banco transacional roda em Aurora PostgreSQL e o negócio quer esses dados no Amazon Redshift para BI pesado, com atraso de segundos a minutos, sem nenhuma transformação no caminho e sem infraestrutura de replicação para o time administrar. Qual opção atende?",
        "explanation": "A integração zero-ETL do Aurora para o Redshift espelha os dados no warehouse sem pipeline seu no meio, cobrindo latência baixa, ausência de transformação e zero administração de replicação. O DMS com CDC também entrega baixa latência, mas exige tarefa e instância de replicação para operar, indo contra a restrição de administração. O job incremental do Glue adiciona janela de micro-batch e peças a manter. O ciclo de UNLOAD e COPY agendado resolve em horas, não em segundos a minutos.",
        "topic": "Aurora zero-ETL integration with Redshift",
        "domain": "Data Store Management",
        "options": [
            [
                "Integração zero-ETL do Aurora PostgreSQL para o Amazon Redshift",
                true
            ],
            [
                "AWS DMS com tarefa de CDC contínua para o Amazon Redshift",
                false
            ],
            [
                "Job do Glue incremental lendo o Aurora e carregando o Redshift a cada 15 minutos",
                false
            ],
            [
                "Carga agendada com UNLOAD do Aurora para o S3 e COPY para o Redshift",
                false
            ]
        ]
    },
    {
        "statement": "O job noturno do Glue falhou duas vezes no último mês e ninguém soube até o painel da manhã amanhecer vazio; ao reexecutar o job manualmente, a prata ficou com registros duplicados. O time precisa ser avisado da falha em minutos e reexecutar sem duplicar. Quais duas ações resolvem? (Selecione DUAS opções.)",
        "explanation": "O alarme no CloudWatch sobre a métrica de falha do job com notificação por SNS transforma a falha de madrugada em evento tratado em minutos. O bookmark com transformation_ctx registra até onde o job leu, fazendo a reexecução continuar dali em vez de reler tudo e duplicar a prata. Aumentar DPUs não ataca nem a notificação nem a duplicação. Agendar com janela maior apenas reduz a frequência do problema. Migrar para EMR persistente adiciona operação de cluster sem resolver nenhum dos dois problemas.",
        "topic": "AWS Glue",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Alarme no CloudWatch sobre a métrica de falha do job com notificação por SNS",
                true
            ],
            [
                "Habilitar o job bookmark e usar transformation_ctx nos readers do job",
                true
            ],
            [
                "Aumentar os DPUs do job na expectativa de reduzir as falhas por estouro de tempo",
                false
            ],
            [
                "Agendar o job uma vez por semana com uma janela maior de execução",
                false
            ],
            [
                "Migrar o job para um cluster EMR persistente com retry no YARN",
                false
            ]
        ]
    },
    {
        "statement": "Um bug na transformação corrompeu a prata dos últimos sete dias; a bronze permanece íntegra e imutável, e os consumidores leem a prata por partição diária. Qual forma de reprocessamento corrige a prata sem duplicar registros?",
        "explanation": "Reexecutar o job corrigido somente nas partições afetadas com sobrescrita por partição é o padrão idempotente: a partição regravada por inteiro substitui a versão corrompida sem tocar nas partições sãs dos outros dias. Gravar nova versão com sufixo de correção cria cópias concorrentes que os consumidores não sabem qual ler. Apagar toda a prata e reprocessar a bronze completa desde o começo do lake é caro e desnecessário, porque a bronze de outros períodos está boa. Um job ad hoc no EMR em modo append duplicaria exatamente como a reexecução manual sem controle.",
        "topic": "Reprocessamento idempotente de pipelines",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Reexecutar o job corrigido nas partições afetadas com sobrescrita por partição",
                true
            ],
            [
                "Reexecutar o job gravando uma nova versão dos dados com sufixo da data de correção",
                false
            ],
            [
                "Apagar toda a prata e reprocessar a bronze completa desde o começo do lake",
                false
            ],
            [
                "Rodar um job ad hoc no EMR que regravasse os sete dias em modo append",
                false
            ]
        ]
    },
    {
        "statement": "Um delivery stream do Data Firehose entrega em um bucket cifrado com SSE-KMS usando customer managed key, e os logs de entrega mostram access denied, embora a role do stream já tenha s3:PutObject no bucket. Qual permissão falta para a entrega funcionar?",
        "explanation": "Com SSE-KMS em customer managed key, quem grava objetos precisa de permissão de uso da chave na gravação, e a permissão que falta à role do delivery stream é kms:GenerateDataKey na CMK. kms:CreateKey é operação de administração de chaves, não de uso na escrita de objetos. s3:ListBucket não participa do caminho de escrita cifrada. iam:PassRole seria para repassar roles a serviços, não para cifrar objetos no destino.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Conceder kms:GenerateDataKey na CMK para a role do delivery stream",
                true
            ],
            [
                "Conceder kms:CreateKey para que a role crie uma chave por objeto entregue",
                false
            ],
            [
                "Adicionar s3:ListBucket no bucket para a role conseguir enumerar os prefixos",
                false
            ],
            [
                "Adicionar iam:PassRole para o Firehose assumir a role de leitura do bucket",
                false
            ]
        ]
    },
    {
        "statement": "O lake fica num bucket com milhões de objetos pequenos em Parquet, cifrados com SSE-KMS por customer managed key, e as consultas do Athena geraram uma fatura alta do KMS além de listagens lentas. A política exige manter o controle e a auditoria da chave. Quais duas ações reduzem a fatura sem abandonar o controle? (Selecione DUAS opções.)",
        "explanation": "O S3 Bucket Keys mantém o mesmo modelo SSE-KMS com a mesma CMK e o mesmo rastro de auditoria, mas deriva data keys de nível de bucket, derrubando o volume de chamadas ao KMS. Consolidar os objetos pequenos em arquivos maiores por partição reduz a quantidade de objetos que o Athena abre, o que também derruba chamadas de descriptografia e acelera a listagem. Trocar para SSE-S3 resolveria a fatura abandonando justamente o controle exigido. Rotação da CMK não altera a frequência de uso. Replicar para outro bucket dobraria custo e chamadas.",
        "topic": "S3 Bucket Keys",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Ativar S3 Bucket Keys no bucket para reduzir as chamadas ao KMS",
                true
            ],
            [
                "Consolidar periodicamente os objetos pequenos em arquivos maiores por partição",
                true
            ],
            [
                "Passar a criptografia do bucket para SSE-S3 e manter a CMK só para objetos novos",
                false
            ],
            [
                "Agendar a rotação automática da CMK a cada mês no gerenciador de chaves",
                false
            ],
            [
                "Replicar os objetos para um bucket novo cifrado com outra chave gerenciada",
                false
            ]
        ]
    },
    {
        "statement": "Um painel é atualizado a cada hora com Athena sobre dados que o Data Firehose entrega em JSON; a tabela tem partições por dia e a fatura do Athena subiu porque cada consulta varre o dia inteiro para achar a última hora. A geração é contínua e não pode parar. Qual mudança reduz os bytes varridos mantendo a cadência horária?",
        "explanation": "O particionamento dinâmico do Firehose usa chaves do próprio registro para gravar a saída já dividida por hora, então a consulta do painel lê só a partição da hora corrente e a varredura cai na proporção do dia. O limite de varredura no workgroup blinda acidentes, mas derruba a consulta que passa do teto, quebrando o painel em vez de barateá-lo. Migrar o painel para o Redshift troca o modelo de custo e adiciona warehouse para operar. Aumentar o buffer gera arquivos maiores, porém continua entregando partições por dia.",
        "topic": "Amazon Data Firehose",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Habilitar o particionamento dinâmico do Firehose gravando partições por hora",
                true
            ],
            [
                "Criar workgroups por time no Athena com limite de dados varridos por consulta",
                false
            ],
            [
                "Mudar o painel para o Amazon Redshift com carga a cada hora via COPY",
                false
            ],
            [
                "Aumentar o intervalo e o tamanho de buffer do Firehose para gerar menos arquivos",
                false
            ]
        ]
    },
    {
        "statement": "O time de dados mantém pipelines Spark que dependem de uma biblioteca nativa compilada, de tuning fino do runtime e de uma versão exata do Spark que o serviço gerenciado de ETL da empresa não oferece; os dados ficam no S3 e o time sabe administrar clusters. Qual serviço atende?",
        "explanation": "O Amazon EMR em clusters EC2 dá acesso ao sistema operacional, permite instalar a biblioteca nativa, escolher a versão exata do Spark e afinar o runtime, atendendo quem tem expertise em cluster. O Glue roda Spark gerenciado sem acesso ao runtime, justamente a restrição do cenário. O EMR Serverless remove a gestão de cluster, mas também o acesso ao sistema operacional que a biblioteca nativa pede. Lambda não é motor para cargas Spark.",
        "topic": "Amazon EMR",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Amazon EMR em clusters EC2 gerenciados pelo próprio time de dados",
                true
            ],
            [
                "AWS Glue com a versão disponível do Spark e bibliotecas Python no job",
                false
            ],
            [
                "EMR Serverless com aplicação Spark sem acesso ao sistema operacional",
                false
            ],
            [
                "AWS Lambda com camada customizada contendo a biblioteca compilada",
                false
            ]
        ]
    },
    {
        "statement": "Dezenas de analistas rodam joins grandes e concorrentes o dia todo com SLA de segundos; os dados quentes chegam a poucos terabytes e o histórico frio no S3 é consultado raramente. Qual arquitetura de consumo atende?",
        "explanation": "Consumo pesado, concorrente e com SLA curto pede warehouse com motor próprio: o Redshift carrega os dados quentes e o Spectrum estende as consultas ao histórico do S3 sem carregá-lo. O Athena paga por bytes varridos e sofre com a concorrência de dezenas de analistas em joins grandes. Agregados materializados por carga antecipam um conjunto fixo de perguntas e envelhecem. Tabelas Hive no EMR para BI contínuo reintroduz cluster para operar sem ganho sobre o warehouse.",
        "topic": "Amazon Redshift",
        "domain": "Data Store Management",
        "options": [
            [
                "Amazon Redshift para o quente, com Spectrum estendendo as consultas ao S3",
                true
            ],
            [
                "Amazon Athena com workgroup dedicado e limite de dados varridos por consulta",
                false
            ],
            [
                "Amazon EMR com tabelas Hive servindo os analistas por meio de engines abertas",
                false
            ],
            [
                "AWS Glue materializando agregados a cada carga para servir os analistas",
                false
            ]
        ]
    },
    {
        "statement": "O consumidor de um Kinesis Data Streams trava ao processar um registro malformado e o shard acumula atraso; registros assim são raros, mas nenhum pode ser descartado sem destino e o processamento do restante precisa seguir. Qual abordagem atende?",
        "explanation": "Esgotadas as tentativas, gravar o registro malformado num destino de inspeção e adiantar o checkpoint mantém o fluxo vivo e preserva o registro para análise posterior, que é o desenho de dead letter de consumidor. Aumentar retry indefinidamente deixa o shard travado no mesmo registro. Silenciar o erro descarta o registro sem rastro, violando a exigência de não perder dado sem destino. Rebobinar para o início da retenção a cada travamento relê tudo e piora o atraso.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Esgotadas as tentativas, gravar o registro num destino de inspeção e adiantar o checkpoint",
                true
            ],
            [
                "Aumentar as tentativas de retry do consumidor e reprocessar o shard inteiro em caso de falha",
                false
            ],
            [
                "Silenciar o erro no processamento, deixar o registro passar e registrar apenas um contador",
                false
            ],
            [
                "Rebobinar o consumidor para o início da retenção do shard a cada travamento",
                false
            ]
        ]
    },
    {
        "statement": "A conta de dados precisa liberar a tabela vendas do catálogo para a conta de análise, onde analistas usam Athena; a coluna margem é restrita e não pode sair da conta de origem, e duplicar dados não é aceito. Como conceder o acesso?",
        "explanation": "O compartilhamento entre contas do Lake Formation concede SELECT na tabela listando apenas as colunas liberadas, com enforcement no acesso do Athena da conta de análise e sem cópia de dado. Replicar a tabela sem a coluna para um bucket da conta de análise duplica os dados, o que o cenário veta. Bucket policy opera sobre objetos e não conhece colunas do catálogo. A view na conta de origem não é o mecanismo de concessão entre contas e burla a governança do lake.",
        "topic": "AWS Lake Formation",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Compartilhamento entre contas do Lake Formation concedendo SELECT somente nas colunas liberadas",
                true
            ],
            [
                "Replicar a tabela sem a coluna restrita para um bucket da conta de análise, com crawler próprio lá",
                false
            ],
            [
                "Bucket policy no bucket de dados permitindo GetObject para a role do Athena da conta de análise",
                false
            ],
            [
                "Criar uma view na conta de origem e liberar o acesso por consulta federada do Athena externo",
                false
            ]
        ]
    },
    {
        "statement": "Um parceiro reenviou ontem os arquivos dos últimos três dias com uma coluna nova, direto no prefixo bronze de sempre; a prata diária e o catálogo precisam refletir a mudança hoje, sem duplicar registros e sem reprocessar o mês inteiro. Quais duas ações? (Selecione DUAS opções.)",
        "explanation": "Rodar o crawler nos prefixos reenviados atualiza o schema no Data Catalog, incorporando a coluna nova sem varrer o mês. Reprocessar com o job corrigido apenas as partições dos três dias com sobrescrita publica a mudança na prata sem duplicar nem tocar nos demais dias. Resetar todo o banco do catálogo recria tabelas sem necessidade e pode derrubar permissões. Esperar a execução agendada da noite não atende o prazo de hoje. Reprocessar o mês com bookmark resetado custa caro e empurra a deduplicação para depois.",
        "topic": "AWS Glue Data Catalog",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Rodar o crawler nos prefixos reenviados para atualizar o schema no Data Catalog",
                true
            ],
            [
                "Reprocessar com o job corrigido as partições dos três dias, sobrescrevendo cada partição",
                true
            ],
            [
                "Resetar todo o banco de dados do Data Catalog e recriar as tabelas a partir dos crawlers",
                false
            ],
            [
                "Esperar a execução agendada da noite, que naturalmente pega os arquivos novos",
                false
            ],
            [
                "Reprocessar a bronze completa do mês com bookmark resetado e deduplicar depois",
                false
            ]
        ]
    },
    {
        "statement": "O time já escreveu DAGs do Apache Airflow com sensores e dependências complexas entre jobs do Glue, cargas no Redshift e consultas do Athena, e quer continuar usando esse código sem manter instalação própria do orquestrador. Qual serviço atende?",
        "explanation": "O MWAA executa DAGs do Airflow gerenciadas pela AWS, reaproveitando o código existente de sensores e dependências sem servidor de orquestração para operar. O Step Functions orquestra encadeamentos orientados a serviço, mas exigiria reescrever a lógica das DAGs em states. O EventBridge Scheduler dispara horários sem modelar dependências e retries condicionais entre jobs. Os triggers do Glue encadeiam jobs do próprio Glue e não cobrem cargas do Redshift nem consultas do Athena.",
        "topic": "Amazon Managed Workflows for Apache Airflow",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Amazon Managed Workflows for Apache Airflow rodando as DAGs já escritas",
                true
            ],
            [
                "Step Functions com uma state machine que espelha as dependências dos jobs",
                false
            ],
            [
                "EventBridge Scheduler disparando cada job nos horários previamente combinados",
                false
            ],
            [
                "Triggers do Glue encadeando os jobs por dependência de execução com sucesso",
                false
            ]
        ]
    },
    {
        "statement": "A política da empresa exige que campos pessoais sejam mascarados antes de chegar ao ambiente analítico, e o negócio quer o Aurora PostgreSQL espelhado no Amazon Redshift com minutos de atraso. Qual arquitetura atende às duas exigências?",
        "explanation": "O DMS com CDC leva as mudanças ao S3 em minutos e o job do Glue mascara os campos pessoais no caminho antes de gravar no Redshift, cumprindo política e latência. O zero-ETL é a opção de menor operação, mas espelha os dados como estão, de modo que a PII chegaria inteira ao warehouse e a view de mascaramento guardaria o dado sensível em tabela, violando a política. O job JDBC horário perde a cadência de minutos. O DMS direto com UDF nas consultas também deixa a PII armazenada no Redshift.",
        "topic": "AWS Database Migration Service",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "DMS com CDC para o S3 e job do Glue mascarando os campos antes de carregar o Redshift",
                true
            ],
            [
                "Integração zero-ETL do Aurora para o Redshift, mascarando com views dentro do warehouse",
                false
            ],
            [
                "Job do Glue JDBC lendo o Aurora a cada hora e carregando o Redshift já mascarado",
                false
            ],
            [
                "DMS com CDC direto para o Redshift, mascarando os campos com UDFs nas consultas",
                false
            ]
        ]
    },
    {
        "statement": "A dimensão clientes do Redshift precisa guardar o histórico completo de mudanças dos atributos, permitindo que a consulta da fato use a versão vigente na data do evento; a carga roda num job do Glue. Qual modelagem de carga atende?",
        "explanation": "A SCD tipo 2 cria um novo registro a cada mudança, com colunas de vigência e indicador de corrente, permitindo o join pela data do fato com a versão certa. A SCD tipo 1 sobrescreve e perde o histórico que o cenário pede. A SCD tipo 3 guarda só a versão anterior, insuficiente para histórico completo. Snapshots diários em tabelas separadas multiplicam objetos e complicam o join da fato.",
        "topic": "Slowly Changing Dimension",
        "domain": "Data Store Management",
        "options": [
            [
                "SCD tipo 2, com colunas de vigência e indicador de registro corrente",
                true
            ],
            [
                "SCD tipo 1, sobrescrevendo os atributos antigos pelos novos a cada carga",
                false
            ],
            [
                "SCD tipo 3, mantendo só a versão anterior de cada atributo alterado",
                false
            ],
            [
                "Snapshot diário da dimensão inteira em tabelas separadas por data",
                false
            ]
        ]
    },
    {
        "statement": "Cargas de um parceiro chegaram com colunas obrigatórias vazias e seguiram para a prata sem aviso; o time quer bloquear a carga quando a qualidade falhar e registrar o motivo, com regra declarativa dentro do próprio pipeline. Qual recurso atende?",
        "explanation": "O ruleset do Glue Data Quality avalia regras declarativas como obrigatoriedade de coluna no próprio job, com ação de falha que bloqueia a carga e métricas publicadas para auditoria do motivo. Validação manual com Athena no dia seguinte não bloqueia nada e depende de pessoa. Lambda por arquivo não escala para volumes de ETL e recria regra em código. Painel de contagens no CloudWatch apenas observa, sem bloquear.",
        "topic": "AWS Glue Data Quality",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Ruleset do Glue Data Quality com ação de falha na regra e métricas publicadas",
                true
            ],
            [
                "Validação manual com consultas do Athena no começo de cada dia útil",
                false
            ],
            [
                "Função Lambda por arquivo checando as colunas antes de liberar o prefixo",
                false
            ],
            [
                "Painel no CloudWatch com contagens de nulos acompanhadas diariamente pelo time",
                false
            ]
        ]
    },
    {
        "statement": "O pipeline tem um crawler que cataloga a bronze, um job que lê a bronze e grava a prata e outro job que publica agregados; a auditoria exige privilégio mínimo por etapa. Qual prática de acesso atende?",
        "explanation": "Uma role por componente, com permissões apenas nos recursos da própria etapa, limita o raio de cada identidade: o crawler só cataloga, o job da prata só lê bronze e grava prata, o job de agregados só lê prata. Role única com AmazonS3FullAccess dá a todos acesso a todos os buckets. Chave de usuário IAM em parâmetro é anti-padrão de credencial longa. PowerUserAccess excede em muito o que cada etapa precisa.",
        "topic": "IAM roles para pipelines",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Uma role por componente, com permissões só nos recursos da própria etapa",
                true
            ],
            [
                "Uma role única de execução com AmazonS3FullAccess compartilhada pelos componentes",
                false
            ],
            [
                "Usuário IAM com chave de acesso guardada nos parâmetros do job do Glue",
                false
            ],
            [
                "Política gerenciada PowerUserAccess anexada às roles do crawler e dos jobs",
                false
            ]
        ]
    },
    {
        "statement": "A fila de engenharia já roda produtores e consumidores escritos com APIs Kafka, usa conectores do ecossistema e depende de grupos de consumidores no padrão da distribuição; a migração para a AWS não pode reescrever esse contrato. Qual serviço atende?",
        "explanation": "O Amazon MSK expõe endpoints compatíveis com Apache Kafka, preservando APIs, conectores e grupos de consumidores sem reescrita. O Kinesis Data Streams tem modelo próprio de shards e consumidores, exigindo o adaptador exatamente proibido pelo cenário. O Data Firehose entrega a destinos e não serve consumidores posicionados. O cluster Kafka em EC2 mantém o contrato, mas devolve ao time a operação que a migração quer eliminar.",
        "topic": "Amazon MSK",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Amazon MSK, que expõe endpoints compatíveis com Apache Kafka",
                true
            ],
            [
                "Amazon Kinesis Data Streams com adaptador no lugar das chamadas Kafka",
                false
            ],
            [
                "Amazon Data Firehose recebendo os produtores e entregando aos consumidores",
                false
            ],
            [
                "Cluster Kafka em instâncias EC2 gerenciado pelo próprio time de dados",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um ano de ingestão horária, a tabela do Athena tem milhares de partições; o crawler demora para catalogar e as consultas gastam tempo listando partições antes de varrer. O padrão de nomenclatura dos prefixos é fixo e conhecido. Qual recurso elimina o problema?",
        "explanation": "A partition projection faz o Athena calcular as partições pela regra de nomenclatura da tabela, sem armazenar nem listar milhares de metadados, o que atende porque o padrão dos prefixos é fixo. Crawler diário varrendo o bucket inteiro só aumenta a demora de catálogo. Reduzir a granularidade para o dia reprocessa a prata e perde o recorte horário das consultas. Consulta federada é para fontes fora do S3 e não muda a lista de partições.",
        "topic": "Amazon Athena",
        "domain": "Data Store Management",
        "options": [
            [
                "Partition projection no Athena, que calcula as partições pela regra da tabela",
                true
            ],
            [
                "Crawler diário do Glue varrendo o bucket inteiro antes da primeira consulta do dia",
                false
            ],
            [
                "Reduzir a granularidade das partições para dia e reprocessar a prata",
                false
            ],
            [
                "Athena federated query apontando para o catálogo em vez do S3",
                false
            ]
        ]
    },
    {
        "statement": "O pipeline atravessa uma Lambda de validação, um job do Glue, a carga no Redshift e a query do Athena; quando o painel atrasa, ninguém consegue dizer em qual etapa o tempo foi perdido. Quais duas práticas criam a rastreabilidade? (Selecione DUAS opções.)",
        "explanation": "Logs estruturados com um identificador de execução propagado por todas as etapas permitem seguir a mesma corrida de ponta a ponta no CloudWatch Logs. Métricas de duração por etapa com alarmes de degradação mostram onde o tempo sumiu e avisam antes do painel atrasar. O X-Ray SDK está em manutenção e a instrumentação recomendada hoje é OpenTelemetry, mas ainda seria instrumentação a mais sem os logs correlacionados que o cenário pede. Bucket de auditoria de queries e acompanhamento manual de console não dizem em qual etapa o pipeline gastou o tempo.",
        "topic": "Amazon CloudWatch",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Logs estruturados com identificador de execução em cada etapa, no CloudWatch Logs",
                true
            ],
            [
                "Métricas de duração por etapa no CloudWatch com alarmes de degradação",
                true
            ],
            [
                "Habilitar o X-Ray SDK em cada componente do pipeline para gerar traces distribuídos",
                false
            ],
            [
                "Registrar as queries do Athena em um bucket de auditoria para consulta manual posterior",
                false
            ],
            [
                "Acompanhar o console de cada serviço durante a janela de carga do pipeline",
                false
            ]
        ]
    },
    {
        "statement": "Titulares podem pedir a anonimização dos dados pessoais guardados no lake; a bronze é imutável por exigência de auditoria e o ambiente analítico precisa continuar funcionando. Qual abordagem atende à privacidade sem quebrar a retenção?",
        "explanation": "Mascarar ou tokenizar os campos pessoais na prata remove o vínculo com o titular onde a análise acontece, e governar a bronze pelo Lake Formation mantém o dado bruto retido e restrito a quem pode tocá-lo. Lifecycle por prefixo apaga por idade de objeto, não por titular. Criptografia protege em repouso mas não impede leitura de quem tem acesso, não anonimiza. Copiar dados permitidos para outra conta duplica a exposição e cria governança dupla.",
        "topic": "Anonimização e retenção no data lake",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Mascarar ou tokenizar os campos pessoais na prata e governar a bronze pelo Lake Formation",
                true
            ],
            [
                "Manter tudo cifrado com SSE-KMS, porque a criptografia por si já impede a leitura indevida",
                false
            ],
            [
                "Excluir os objetos do titular no S3 com uma regra de lifecycle por prefixo de dados",
                false
            ],
            [
                "Copiar os dados permitidos para uma conta nova e bloquear a conta de origem",
                false
            ]
        ]
    },
    {
        "statement": "O portal tem picos imprevisíveis de tráfego e o produtor do Kinesis Data Streams sofre throttling nas campanhas; eventos não podem ser perdidos e o time não quer dimensionar shards por previsão de pico. Qual configuração atende?",
        "explanation": "O modo on-demand do stream absorve automaticamente os picos de ingestão, dimensionando a capacidade sem previsão manual e sem perder eventos nas campanhas. Provisionar shards para o dobro do pico paga ociosidade o ano todo e ainda chuta a borda. Enfileirar no SQS na frente do stream nos dias de campanha é uma reescrita de arquitetura condicional. Retry agressivo no produtor aumenta a latência de ponta a ponta e não garante entrega sob throttling contínuo.",
        "topic": "Amazon Kinesis Data Streams",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Modo on-demand do Kinesis Data Streams, que absorve os picos automaticamente",
                true
            ],
            [
                "Provisionar shards para o dobro do pico observado e aceitar custo ocioso",
                false
            ],
            [
                "Implementar backoff com fila SQS na frente do stream nos dias de campanha",
                false
            ],
            [
                "Habilitar retry agressivo no produtor até o throttling ceder por conta própria",
                false
            ]
        ]
    },
    {
        "statement": "O job publica na prata arquivos Parquet particionados no S3 e a carga para o Redshift usa INSERT linha a linha por JDBC, levando horas; a janela de carga disponível é de minutos. Qual mudança ataca a causa?",
        "explanation": "O COPY do Redshift carrega arquivos Parquet do S3 em paralelo com a etapa de carga dedicada a leitura massiva, reduzindo horas para minutos. Mais DPUs no job acelera a geração de INSERTs, mantendo o gargalo no caminho JDBC. Uma tarefa full load do DMS por execução adiciona componente de migração sem ganho sobre o COPY nativo. Consultar a prata direto no Athena troca a arquitetura de consumo em vez de resolver a carga do warehouse.",
        "topic": "Amazon Redshift",
        "domain": "Data Store Management",
        "options": [
            [
                "Usar o COPY do Redshift sobre os arquivos Parquet do S3 na etapa de carga",
                true
            ],
            [
                "Aumentar os DPUs do job do Glue para gerar os INSERTs JDBC mais rapidamente",
                false
            ],
            [
                "Criar uma tarefa do DMS de carga completa do S3 para o Redshift a cada execução",
                false
            ],
            [
                "Trocar o consumo para consultas do Athena direto sobre a prata no S3",
                false
            ]
        ]
    },
    {
        "statement": "A prata acumulou milhões de arquivos Parquet pequenos depois de um ano de ingestão a cada minuto; as consultas do Athena ficaram lentas e caras e o orçamento para a correção é curto. Quais duas ações atacam a causa? (Selecione DUAS opções.)",
        "explanation": "O job periódico de compactação que consolida os arquivos pequenos em objetos maiores por partição reduz a quantidade de objetos abertos por consulta, o gargalo real. Regravar os dados com compressão e apenas as colunas efetivamente consultadas reduz os bytes varridos, que é como o Athena cobra. Mais DPUs nos jobs de leitura paga capacidade para o mesmo problema. Workgroups distribuem times, não objetos. Bucket novo com nomes curtos não muda o tamanho nem a quantidade de arquivos relevantes.",
        "topic": "Compactação de small files",
        "domain": "Data Operations and Support",
        "options": [
            [
                "Job periódico que consolida os arquivos pequenos em objetos maiores por partição",
                true
            ],
            [
                "Regravar os dados colunares com compressão e somente as colunas consultadas",
                true
            ],
            [
                "Elevar as DPUs dos jobs de leitura na tentativa de compensar a abertura de tantos objetos",
                false
            ],
            [
                "Criar mais workgroups no Athena para distribuir as consultas entre os times",
                false
            ],
            [
                "Duplicar os dados num bucket novo com nomes de objeto mais curtos",
                false
            ]
        ]
    },
    {
        "statement": "O acesso às tabelas do lake é governado pelo Lake Formation e a auditoria quer privilégio mínimo de ponta a ponta nos jobs do Glue, tanto no que cada job toca no S3 quanto no catálogo. Quais duas práticas? (Selecione DUAS opções.)",
        "explanation": "A role de execução por job restrita aos buckets e prefixos da sua etapa limita o acesso ao armazenamento. As concessões do Lake Formation por tabela e coluna para cada role garantem que o catálogo libere só o que cada job precisa ler e gravar. Role compartilhada com permissão ampla no catálogo concentra acesso e viola o mínimo. Chave de usuário IAM em parâmetro é credencial longa e sem escopo de recurso. SELECT em todas as tabelas por conveniência é o oposto do privilégio mínimo.",
        "topic": "AWS Lake Formation",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Role de execução por job, restrita aos buckets e prefixos da sua etapa",
                true
            ],
            [
                "Concessões do Lake Formation por tabela e coluna para cada role de job",
                true
            ],
            [
                "Role compartilhada por todos os jobs com permissão ampla no Data Catalog",
                false
            ],
            [
                "Usuário IAM com chave longa guardada nos parâmetros de cada job do Glue",
                false
            ],
            [
                "Conceder SELECT em todas as tabelas do banco para simplificar a rotação dos jobs",
                false
            ]
        ]
    },
    {
        "statement": "A empresa vai construir o primeiro lake a partir de um RDS for MySQL que segue no ar: a bronze precisa ser cópia imutável e contínua das mudanças, a prata em Parquet particionado por data no S3, tudo registrado num catálogo central e operado por um time pequeno sem clusters. Quais três peças compõem o desenho? (Selecione TRÊS opções.)",
        "explanation": "O DMS com carga completa e CDC grava a bronze imutável e contínua no S3 lendo o log do MySQL. O job do Glue com bookmark gera a prata em Parquet particionado sem reler a bronze a cada execução. O Glue Data Catalog centraliza as tabelas com crawlers nas camadas, atendendo o time pequeno sem cluster. O Firehose não lê log de banco. O EMR persistente adiciona exatamente a operação de cluster que o cenário veta.",
        "topic": "Data lake end to end",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "DMS com carga completa e CDC gravando a bronze imutável no S3",
                true
            ],
            [
                "Job do Glue com bookmark gerando a prata em Parquet particionado",
                true
            ],
            [
                "Glue Data Catalog como catálogo central com crawlers nas camadas",
                true
            ],
            [
                "Amazon Data Firehose recebendo as mudanças do banco em tempo real",
                false
            ],
            [
                "Cluster EMR persistente rodando Spark para as transformações da prata",
                false
            ]
        ]
    },
    {
        "statement": "Arquivos pequenos de poucos megabytes chegam a qualquer momento num prefixo do S3 e cada um precisa de uma transformação leve de segundos antes de ir para a prata; a latência precisa ser baixa e não existe agenda fixa. Qual compute atende?",
        "explanation": "A função Lambda disparada pelo evento de objeto processa cada arquivo em segundos conforme a chegada, sem agenda e sem infraestrutura parada, o encaixe exato do cenário. O job do Glue por trigger tem tempo de inicialização e custo mínimo de execução que pesam em arquivo pequeno. O job de streaming do Glue mantém um consumo contínuo para algo que o evento já resolve. O CTAS agendado no Athena introduce janelas de cinco minutos contra a latência pedida.",
        "topic": "AWS Lambda",
        "domain": "Data Ingestion and Transformation",
        "options": [
            [
                "Função Lambda disparada pelo evento de objeto do S3 para cada arquivo",
                true
            ],
            [
                "Job do Glue disparado por trigger a cada objeto novo no prefixo",
                false
            ],
            [
                "Job de streaming do Glue lendo o prefixo continuamente em micro-batch",
                false
            ],
            [
                "Consulta CTAS do Athena agendada a cada cinco minutos sobre o prefixo",
                false
            ]
        ]
    },
    {
        "statement": "A bronze é consultada só na primeira semana e a auditoria exige guardá-la por cinco anos; a prata alimenta o BI e é lida todos os dias. O custo de armazenamento precisa cair sem quebrar nenhuma das regras. Qual configuração atende?",
        "explanation": "Regras de lifecycle por prefixo esfriam a bronze para Glacier após a janela de acesso, mantendo a retenção de cinco anos com custo mínimo, enquanto a prata segue em Standard para o BI diário. Uma regra única para o bucket inteiro esfriaria a prata que é lida todo dia. Excluir a bronze após 30 dias viola a auditoria. Intelligent-Tiering na prata otimiza padrão irregular, não acesso diário e constante.",
        "topic": "Amazon S3 lifecycle",
        "domain": "Data Store Management",
        "options": [
            [
                "Lifecycle por prefixo: a bronze esfria para Glacier e a prata segue em Standard",
                true
            ],
            [
                "Aplicar uma única regra de lifecycle para o bucket inteiro, com transição após 30 dias",
                false
            ],
            [
                "Excluir a bronze após 30 dias, já que a prata contém o dado transformado",
                false
            ],
            [
                "Ativar Intelligent-Tiering na prata para otimizar o acesso frequente do BI",
                false
            ]
        ]
    },
    {
        "statement": "A auditoria de uma aquisição exige duas respostas sobre os buckets herdados: onde existem dados pessoais nos objetos e quem acessou esses objetos nas últimas semanas. Qual combinação produz as duas respostas?",
        "explanation": "O Macie examina o conteúdo dos objetos e gera findings de dados sensíveis com localização, respondendo onde está a PII. O CloudTrail com data events registra as operações de objeto, respondendo quem acessou o quê e quando. O GuardDuty detecta ameaças, não classifica conteúdo. O Access Analyzer revela recursos expostos, não trilha de acesso. O Inspector avalia vulnerabilidades de infraestrutura e o VPC Flow Logs registra rede, nenhum com visão de conteúdo do S3.",
        "topic": "Amazon Macie",
        "domain": "Data Security and Governance",
        "options": [
            [
                "Macie para classificar os dados sensíveis e CloudTrail data events pelos acessos",
                true
            ],
            [
                "GuardDuty para encontrar os dados sensíveis e CloudTrail para registrar os acessos",
                false
            ],
            [
                "Macie para classificar os dados e Access Analyzer para registrar quem acessou",
                false
            ],
            [
                "Inspector para inventariar os dados e VPC Flow Logs para registrar os acessos",
                false
            ]
        ]
    }
];
