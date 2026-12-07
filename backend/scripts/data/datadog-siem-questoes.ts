// Banco de questões do simulado Datadog Cloud SIEM for AWS Fundamentals. Regras do banco: distratores da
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
        "statement": "No Banco Tucunaré, os logs de segurança das contas AWS ficam espalhados por várias ferramentas, e o time só descobre atividades suspeitas dias depois, quando alguém revisa planilhas manuais. A diretoria pediu detecção centralizada e priorizada. Qual é a função central do Cloud SIEM nesse cenário?",
        "explanation": "O Cloud SIEM parte dos logs que já fluem para o Datadog e estão indexados, aplica detection rules e gera signals com gravidade para triagem, centralizando a detecção que hoje é manual. Ele não substitui o CloudTrail, que continua sendo a origem dos eventos de API na AWS. Testes sintéticos medem disponibilidade e métricas de host medem capacidade, nada disso é detecção de ameaça em logs.",
        "topic": "Função do Cloud SIEM",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Analisar os logs já indexados no Datadog e gerar signals de ameaça para triagem do time de segurança.",
                true
            ],
            [
                "Substituir o CloudTrail da AWS e gravar os próprios eventos de API das contas do banco.",
                false
            ],
            [
                "Testar a resiliência das aplicações do banco com ataques sintéticos executados de várias regiões da AWS.",
                false
            ],
            [
                "Correlacionar métricas de CPU e memória dos hosts para antecipar incidentes de capacidade.",
                false
            ]
        ]
    },
    {
        "statement": "Na VidaMed, o time de segurança listou as iniciativas do trimestre e precisa separar o que é papel do Cloud SIEM. Quais DUAS iniciativas da lista são atendidas pelo Cloud SIEM? (Selecione DUAS opções.)",
        "explanation": "As duas corretas são comportamentos observados em logs: o Cloud SIEM analisa eventos indexados como os do CloudTrail e gera signals com gravidade, correlacionando fontes e contas. Exposição de buckets e permissões IAM excessivas são questões de postura e configuração, território do Cloud Security Management. Testes sintéticos verificam disponibilidade e nem participam do fluxo do SIEM.",
        "topic": "Cloud SIEM contra Cloud Security Management",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Detectar acessos anômalos ao console AWS a partir dos eventos do CloudTrail já indexados.",
                true
            ],
            [
                "Correlacionar eventos de várias contas e abrir signals com gravidade para o plantão.",
                true
            ],
            [
                "Apontar buckets S3 expostos publicamente na configuração atual das contas.",
                false
            ],
            [
                "Auditar permissões excessivas de usuários IAM contra as boas práticas de configuração da conta.",
                false
            ],
            [
                "Medir a disponibilidade do aplicativo de agendamento com execuções sintéticas externas.",
                false
            ]
        ]
    },
    {
        "statement": "Na Pampa Frete, o arquiteto desenhou o caminho dos eventos de segurança desde a conta AWS até o analista de plantão. Qual sequência descreve corretamente esse fluxo no Cloud SIEM?",
        "explanation": "O fluxo começa na origem AWS, como CloudTrail ou VPC Flow Logs, passa pela coleta via integração ou Firehose, é normalizado pelos pipelines, fica em um index de logs e só então as detection rules o avaliam para gerar signals. Rules rodam sobre logs já normalizados e indexados, jamais antes da coleta. As demais sequências invertem etapas que dependem uma da outra.",
        "topic": "Fluxo de ingestão até o signal",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Origem AWS, coleta, pipelines de normalização, index de logs, detection rule e signal.",
                true
            ],
            [
                "Origem AWS, detection rule, pipelines de normalização, index de logs, coleta e signal.",
                false
            ],
            [
                "Coleta, index de logs, origem AWS, signal, detection rule e pipelines de normalização.",
                false
            ],
            [
                "Pipelines de normalização, origem AWS, detection rule, coleta, signal e index de logs.",
                false
            ]
        ]
    },
    {
        "statement": "No Meridiano Seguros, o time quer saber quem criou um usuário IAM administrador às 3h da manhã, incluindo o IP de origem e o nome do ator. Qual fonte AWS fornece esses detalhes quando ingerida no Datadog?",
        "explanation": "O CloudTrail é o registro de auditoria das chamadas de API de gerenciamento: traz quem chamou, quando e de qual IP, exatamente o que a investigação pede. VPC Flow Logs mostram tráfego de rede sem identidade, ELB access logs cobrem requisições HTTP e Route 53 mostra DNS. Nenhum deles registra a camada de gerenciamento da conta como o CloudTrail.",
        "topic": "AWS CloudTrail como fonte",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "CloudTrail, que registra as chamadas de API de gerenciamento com identidade e IP de origem.",
                true
            ],
            [
                "VPC Flow Logs, que registram os pacotes de rede aceitos nas interfaces das instâncias.",
                false
            ],
            [
                "ELB access logs, que guardam as requisições HTTP recebidas pelos balanceadores da conta AWS.",
                false
            ],
            [
                "Route 53 resolver logs, que mostram as consultas de DNS feitas pelos recursos internos.",
                false
            ]
        ]
    },
    {
        "statement": "Na Aurora Energia, o time já usa o Amazon GuardDuty para detecção de ameaças nativa da AWS e quer enxergar esses resultados no mesmo lugar que os demais logs. O que o GuardDuty entrega para o fluxo do Cloud SIEM?",
        "explanation": "GuardDuty é um serviço gerenciado de detecção de ameaças da AWS e emite findings. Ingeridos como logs no Datadog, eles entram no mesmo fluxo de qualquer outra fonte e podem disparar signals. Ele não substitui o catálogo de rules do SIEM. A normalização OCSF é papel dos pipelines do Datadog, e a retenção pertence ao index, não ao GuardDuty.",
        "topic": "Amazon GuardDuty como fonte",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Findings de ameaça que podem ser enviados ao Datadog como logs e avaliados pelas detection rules.",
                true
            ],
            [
                "Regras de detecção prontas que substituem o catálogo out-of-the-box do Cloud SIEM.",
                false
            ],
            [
                "A normalização dos eventos no padrão OCSF antes da entrega ao index de logs.",
                false
            ],
            [
                "O armazenamento dos logs brutos no index de logs com a retenção configurada pela própria Aurora Energia.",
                false
            ]
        ]
    },
    {
        "statement": "Na Casa Nogueira, a suspeita é de exfiltração de dados por uma instância comprometida que fala com um endereço externo em portas incomuns. Qual fonte mostra esse tráfego de rede IP aceito e rejeitado?",
        "explanation": "VPC Flow Logs capturam os fluxos IP aceitos e rejeitados por interface de rede, o que permite ver com quem a instância falou e em quais portas, base clássica para detectar exfiltração. CloudTrail cobre a camada de API, S3 access logs o acesso a objetos e ELB logs as requisições HTTP do balanceador. Nenhuma dessas alternativas enxerga o tráfego de rede em si.",
        "topic": "VPC Flow Logs como fonte",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "VPC Flow Logs, que registram os fluxos por interface com origem, destino, porta e decisão.",
                true
            ],
            [
                "CloudTrail, que registra as operações de API executadas na camada de gerenciamento da conta.",
                false
            ],
            [
                "S3 access logs, que detalham as operações de objetos feitas em cada bucket da conta.",
                false
            ],
            [
                "ELB access logs, que listam as requisições HTTP atendidas por cada balanceador implantado.",
                false
            ]
        ]
    },
    {
        "statement": "Na Numma Fin, o volume de logs de segurança cresceu muito em dezenas de contas e o time quer entrega em escala sem gerenciar infraestrutura própria de coleta. Qual caminho de ingestão atende esse requisito no Datadog?",
        "explanation": "O Amazon Data Firehose com o Datadog Destination entrega logs em escala sem infraestrutura própria, caminho recomendado para ambientes grandes e multi conta. Instalar Agent em cada EC2 é coleta válida, mas exige gestão de hosts e não atende o requisito de escala sem infra própria. Exportação noturna em lote perde a detecção quase em tempo real, e construir consumidor de Kinesis é justamente o trabalho que o destino nativo evita.",
        "topic": "Ingestão com Amazon Data Firehose",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Amazon Data Firehose com o Datadog Destination entregando os logs em streaming ao Datadog.",
                true
            ],
            [
                "Agente do Datadog instalado manualmente em cada instância EC2 de cada conta da fintech.",
                false
            ],
            [
                "Job noturno que exporta os logs para um bucket S3 e notifica o time por e-mail ao terminar.",
                false
            ],
            [
                "Aplicação consumidora de Kinesis construída pelo time para reencaminhar cada evento via API.",
                false
            ]
        ]
    },
    {
        "statement": "Na Trilha Livre, uma mesma detection rule precisa enxergar eventos do CloudTrail e de um provedor de identidade com campos diferentes. O que os pipelines de normalização aplicam para viabilizar isso?",
        "explanation": "Os pipelines de normalização mapeiam cada fonte para o Open Cybersecurity Schema Framework, o OCSF, de modo que atributos comuns fiquem consistentes entre CloudTrail e provedores de identidade. Com campos comuns, uma única query de detection rule cobre as duas fontes. Compactação, conversão em métricas e anonimização são operações de log pipeline, não o esquema comum que habilita rules cruzadas.",
        "topic": "Normalização de logs no padrão OCSF",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "O padrão OCSF, mapeando os campos de cada fonte para atributos comuns nos eventos.",
                true
            ],
            [
                "A compactação dos eventos antes da gravação definitiva no index de logs escolhido no Datadog.",
                false
            ],
            [
                "A conversão dos logs em métricas agregadas por serviço e por região da conta.",
                false
            ],
            [
                "A anonimização automática de campos sensíveis definidos pela política de dados da edtech.",
                false
            ]
        ]
    },
    {
        "statement": "No Porto Marés, o time vai ativar o Cloud SIEM e listou os dados disponíveis na conta AWS. Quais DUAS fontes da lista alimentam detection rules de ameaça no Datadog? (Selecione DUAS opções.)",
        "explanation": "CloudTrail e VPC Flow Logs são fontes clássicas de logs de segurança: a primeira cobre a camada de gerenciamento da conta e a segunda o tráfego de rede. Métricas do CloudWatch não são eventos de log, e as avaliações do AWS Config e as recomendações do Trusted Advisor tratam de conformidade e otimização, não de detecção de ameaça. Sem logs indexados dessas duas fontes, boa parte do catálogo gerenciado fica sem material para avaliar.",
        "topic": "Fontes de logs de segurança AWS",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Eventos de gerenciamento do CloudTrail das contas de produção.",
                true
            ],
            [
                "VPC Flow Logs das subnets onde rodam os serviços de cargas do porto.",
                true
            ],
            [
                "Métricas de CPU e de rede publicadas no CloudWatch pelos hosts da conta.",
                false
            ],
            [
                "Avaliações de conformidade das regras do AWS Config da conta.",
                false
            ],
            [
                "Recomendações de otimização geradas pelo AWS Trusted Advisor.",
                false
            ]
        ]
    },
    {
        "statement": "No Grão Fino, a detecção de chaves de acesso usadas fora do horário comercial nunca dispara, e o analista desconfia que os logs certos não estão disponíveis para as rules. O que o Cloud SIEM exige dos logs para avaliá-los?",
        "explanation": "Detection rules do Cloud SIEM rodam sobre logs que foram ingeridos e roteados para um index do Datadog; log que fica só no S3 de origem ou é descartado no roteamento jamais é avaliado. Métricas custom não são eventos de log e não há tag de severidade na ingestão, pois a severidade vem dos casos da rule. A correção aqui é garantir a ingestão e o index daquele tipo de log.",
        "topic": "Logs indexados para detecção",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Que estejam ingeridos e indexados no Datadog, pois as rules avaliam logs indexados.",
                true
            ],
            [
                "Que estejam retidos por pelo menos um mês no bucket S3 de origem da conta AWS.",
                false
            ],
            [
                "Que sejam métricas custom enviadas por um Agent instalado junto à aplicação de ERP.",
                false
            ],
            [
                "Que estejam marcados com a tag de severidade crítica no momento da ingestão.",
                false
            ]
        ]
    },
    {
        "statement": "Nas Óticas Horizonte, o auditor pediu a investigação de um evento suspeito de 45 dias atrás, mas o analista não encontra mais os logs no Datadog. O que determina por quanto tempo os logs ficam disponíveis para o SIEM?",
        "explanation": "A disponibilidade dos logs no Datadog, e portanto para o Cloud SIEM, segue a retenção do index de destino, configurável por index. Retenção no S3 guarda a cópia bruta na AWS, mas não devolve os logs ao Datadog para investigação. Rules não têm lookback de 45 dias sobre logs que o index já expirou, e o AWS Organizations não define retenção de logs do Datadog.",
        "topic": "Retenção de indexes de logs",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "A retenção configurada no index para o qual os logs foram roteados.",
                true
            ],
            [
                "O período de guarda definido no ciclo de vida do bucket S3 de origem dos eventos.",
                false
            ],
            [
                "A janela de lookback máxima suportada pelas detection rules out-of-the-box.",
                false
            ],
            [
                "A política de retenção global das contas AWS definida no AWS Organizations.",
                false
            ]
        ]
    },
    {
        "statement": "No Cerrado Cloud, o time habilitou o Cloud SIEM na organização e quer começar a gerar valor na primeira semana. Qual é o primeiro passo prático para que signals comecem a aparecer?",
        "explanation": "O Cloud SIEM só gera signals a partir de logs que chegam e são indexados, logo o primeiro passo é ligar a ingestão de fontes como CloudTrail, com as rules out-of-the-box já cobrindo os casos comuns. Não existe appliance para instalar, o produto é nativo da plataforma. SOC externo e dashboards custom podem vir depois, mas nada substitui o fluxo de logs como base.",
        "topic": "Primeiros passos do Cloud SIEM",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Colocar fontes como o CloudTrail para serem ingeridas e indexadas, mantendo as rules out-of-the-box ativas.",
                true
            ],
            [
                "Instalar um appliance dedicado do SIEM no data center da empresa e cadastrar manualmente as contas AWS nele.",
                false
            ],
            [
                "Contratar um serviço externo de SOC para monitorar os dashboards padrão da organização.",
                false
            ],
            [
                "Criar um conjunto de dashboards customizados antes de habilitar qualquer detection rule.",
                false
            ]
        ]
    },
    {
        "statement": "Na Ferrovia Tapejara, o time recém formado quer cobertura básica de ameaças em AWS sem escrever queries. O que o catálogo out-of-the-box oferece nesse caso?",
        "explanation": "As detection rules out-of-the-box são mantidas pela Datadog e cobrem os casos de uso comuns de segurança em nuvem, ativáveis de imediato e clonáveis quando o time quiser ajustar. O catálogo não vem vazio nem é apenas visual, e clonar é opção de customização, não pré-requisito de funcionamento. Para a Ferrovia Tapejara, ativar as gerenciadas é o caminho mais rápido para cobertura.",
        "topic": "Detection rules out-of-the-box",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Regras mantidas pela Datadog que cobrem casos comuns e podem ser clonadas para ajustes.",
                true
            ],
            [
                "Um conjunto vazio de detecções que exige queries autorais antes de qualquer signal.",
                false
            ],
            [
                "Somente dashboards visuais, sem rules de detecção incluídas no catálogo gerenciado.",
                false
            ],
            [
                "Regras que só funcionam depois de reimplementar manualmente cada uma em uma versão custom.",
                false
            ]
        ]
    },
    {
        "statement": "Na FarmaVitrine, a analista vai criar uma detection rule custom para disparar quando houver tentativas repetidas de login sem sucesso no painel administrativo. Quais elementos compõem essa rule?",
        "explanation": "Uma custom detection rule do Cloud SIEM combina a query sobre os logs indexados, os casos que definem severidade conforme condições e o agrupamento que decide quando os eventos viram um signal só. Monitor de métrica alerta sobre números e não sobre eventos de log, saved view é consulta salva e pipeline transforma logs na ingestão. Nenhum deles define uma detecção de segurança.",
        "topic": "Anatomia de uma custom detection rule",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Uma query de log, casos com severidades e a configuração de agrupamento dos signals.",
                true
            ],
            [
                "Um monitor de métrica com limiar e o escopo de hosts monitorados pelo Agent.",
                false
            ],
            [
                "Uma saved view do log explorer com filtros salvos e um intervalo de tempo fixo.",
                false
            ],
            [
                "Um pipeline de processamento com parsers e o index de destino escolhido para os logs.",
                false
            ]
        ]
    },
    {
        "statement": "Na Corvina Pay, uma rule custom nova de rotação de chaves suspeita está em construção e precisa ser validada antes de ir ao plantão. Quais DUAS práticas fazem parte dessa validação? (Selecione DUAS opções.)",
        "explanation": "O Historical Job permite executar a rule contra os logs reais já indexados e ver que signals ela teria gerado, e o resultado alimenta o ajuste fino de severidade e agrupamento antes da ativação. Ativar direto em produção com severidade máxima expõe o plantão a falsos positivos sem necessidade, e desativar rules gerenciadas abre buraco na cobertura. Conferir CSV manualmente não escala e não valida o comportamento da rule no produto.",
        "topic": "Validação de custom detection rule",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Rodar um Historical Job da rule sobre os logs reais dos últimos dias da operação.",
                true
            ],
            [
                "Ajustar severidades e agrupamento com base no resultado do job antes de ativar.",
                true
            ],
            [
                "Ativar a rule em produção com severidade máxima e acompanhar os disparos por uma semana.",
                false
            ],
            [
                "Desativar as rules out-of-the-box parecidas para evitar sobreposição com a rule nova.",
                false
            ],
            [
                "Exportar todos os eventos correspondentes para um CSV e conferir cada linha manualmente na planilha.",
                false
            ]
        ]
    },
    {
        "statement": "Na Vereda Turismo, o time criou uma rule custom e quer saber se ela teria detectado um incidente do mês passado antes de ativá-la. Qual recurso responde essa pergunta?",
        "explanation": "O Historical Job é o backtest do produto: roda a regra contra os logs históricos indexados e devolve versões leves dos signals que teriam sido gerados no período, com resultados convertíveis em signal de verdade. Exportação em JSON gera análise offline sem o comportamento real da rule, o simulador de gravidade descrito não existe e o validador de sintaxe só confirma que a query está bem formada. Só o backtest responde se a detecção teria disparado.",
        "topic": "Historical Job como backtest",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "O Historical Job, que roda a rule sobre o período passado e gera versões leves de signals",
                true
            ],
            [
                "O botão de exportação, que baixa os eventos correspondentes em JSON para uma análise offline.",
                false
            ],
            [
                "O simulador de gravidade, que sorteia severidades possíveis conforme o volume ingerido.",
                false
            ],
            [
                "O validador de sintaxe, que confere apenas se a query da rule está bem formada.",
                false
            ]
        ]
    },
    {
        "statement": "Na Metalúrgica Bruma, uma rule out-of-the-box dispara toda segunda de manhã por causa do job administrativo do fim de semana. Qual prática corrige esse falso positivo mantendo a detecção real?",
        "explanation": "O tuning clássico é clonar a rule gerenciada e refinar a query, por exemplo excluindo a entidade e o horário do job benigno, preservando a detecção para o restante. Arquivar signals repetidamente não reduz o ruído futuro e viraria tarefa manual eterna, desativar a rule abre lacuna de cobertura e o dashboard apenas documenta o problema. Ajustar a própria definição da rule ataca a causa.",
        "topic": "Ajuste de falso positivo",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Clonar a rule e ajustar a query para excluir o padrão benigno do job de fim de semana.",
                true
            ],
            [
                "Arquivar manualmente os signals toda segunda até o time se acostumar com o ruído.",
                false
            ],
            [
                "Desativar a rule por inteiro e reativá-la apenas durante as janelas de deploy da fábrica.",
                false
            ],
            [
                "Criar um dashboard dedicado aos falsos positivos e revisá-lo na reunião semanal.",
                false
            ]
        ]
    },
    {
        "statement": "Na Saúde Ipê, o analista abriu o Cloud SIEM e vê uma entidade com gravidade, atributos e os logs que a originaram. O que é essa entidade no vocabulário do produto?",
        "explanation": "Cada detecção de uma detection rule aparece como um signal, com gravidade, atributos e os logs de origem agregados, pronto para triagem no signal explorer. Case é o artefato de investigação do Case Management, finding é o vocabulário dos serviços de detecção da AWS e monitor alerta sobre métricas. O signal é a unidade central do dia a dia do SIEM.",
        "topic": "Signals e o signal explorer",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Um signal, a detecção agregada por uma rule, com gravidade e atributos para triagem.",
                true
            ],
            [
                "Um case, o registro de investigação criado automaticamente para cada log suspeito do dia.",
                false
            ],
            [
                "Um finding, o evento bruto enviado pelo GuardDuty antes de qualquer correlação.",
                false
            ],
            [
                "Um monitor, o alerta configurado sobre métricas dos serviços monitorados.",
                false
            ]
        ]
    },
    {
        "statement": "Nas Jóias Topázio, a líder de segurança quer provar à auditoria que as detecções atuais cobrem as técnicas de ataque mais relevantes. Qual referência padrão do setor serve para esse mapeamento?",
        "explanation": "O MITRE ATT&CK é o framework padrão para mapear cobertura de detecções contra táticas e técnicas de adversários, e o ecossistema Datadog o usa para descrever o que as rules cobrem. CVSS pontua vulnerabilidades, CWE cataloga fraquezas de software e a ISO 27001 trata de gestão de segurança. Para lacunas de detecção, a régua certa é o ATT&CK.",
        "topic": "Cobertura com MITRE ATT&CK",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "MITRE ATT&CK, mapeando técnicas e táticas cobertas pelas detection rules ativas.",
                true
            ],
            [
                "CVSS, pontuando a gravidade das vulnerabilidades corrigidas nos últimos trimestres.",
                false
            ],
            [
                "CWE, catalogando as fraquezas de configuração encontradas nas contas de nuvem.",
                false
            ],
            [
                "ISO 27001, listando os controles administrativos implementados pela joalheria.",
                false
            ]
        ]
    },
    {
        "statement": "No Sementes Sertão, um boletim de ameaças citou um padrão de user agent usado numa campanha ativa, e o time vai procurar o indicador nos logs já indexados. Como o Cloud SIEM apoia essa caça repetível?",
        "explanation": "Threat hunting no Cloud SIEM usa queries sobre os logs indexados, e as buscas úteis podem ser salvas como saved views para repetir a caça nos dias seguintes. Cases registram investigação de incidentes, não são ferramenta de busca, monitor de volume alerta sobre ingestão e dashboard clonado não existe pronto para um indicador novo. A saved view transforma a busca pontual em rotina.",
        "topic": "Threat hunting com saved views",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Queries no log explorer que podem ser salvas como saved views para repetir a busca.",
                true
            ],
            [
                "Cases abertos para cada boletim recebido, com atribuição automática ao analista de plantão.",
                false
            ],
            [
                "Monitores de log configurados para alertar quando o volume ingerido subir de repente.",
                false
            ],
            [
                "Dashboards clonados do catálogo com os widgets já filtrados para o user agent citado.",
                false
            ]
        ]
    },
    {
        "statement": "No Hotel Serra Fina, quando um signal de credenciais comprometidas é confirmado, o time executa os mesmos passos manualmente: avisar o canal de segurança, abrir um caso e disparar a rotação da chave. Qual recurso automatiza essa sequência?",
        "explanation": "Datadog Workflows orquestra sequências de ações, como notificar, criar casos e chamar APIs de rotação, disparadas por gatilhos como signals, o papel de SOAR da plataforma. Monitor com webhook reavalia métricas e não executa cadeia de passos, notebook documenta roteiro manual e pipeline apenas transforma logs. Só o Workflows encadeia a resposta de ponta a ponta.",
        "topic": "Workflows de resposta a incidente",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Datadog Workflows, orquestrando os passos a partir do gatilho do signal confirmado.",
                true
            ],
            [
                "Um monitor de métrica com Webhook, reavaliando o alerta a cada cinco minutos.",
                false
            ],
            [
                "Um notebook compartilhado com o roteiro de passos que o plantão deve seguir à mão, sem automação.",
                false
            ],
            [
                "Um pipeline de logs que classifica os eventos e os roteia para um index isolado.",
                false
            ]
        ]
    },
    {
        "statement": "Na Pixel Cartela, o time de resposta é pequeno e perde tempo repetindo passos manuais e sem rastro do que já foi feito em cada incidente. Quais DOIS recursos do Datadog, usados juntos, resolvem essa dupla lacuna? (Selecione DUAS opções.)",
        "explanation": "Workflows automatiza os passos repetitivos de resposta a partir dos signals e o Case Management dá o rastro, com caso, responsável e histórico até a resolução, cobrindo execução e registro. Dashboards mostram métricas consolidadas, saved views guardam consultas e pipelines transformam logs na ingestão, funções úteis, mas nenhuma automatiza nem rastreia incidentes. A dupla Workflows com Case Management ataca as duas lacunas.",
        "topic": "Automação e rastreio de resposta",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Datadog Workflows, automatizando os passos repetitivos disparados pelos signals.",
                true
            ],
            [
                "Case Management, centralizando cada investigação com responsável e histórico.",
                true
            ],
            [
                "Dashboards de segurança, exibindo MTTD e MTTR consolidados para a liderança.",
                false
            ],
            [
                "Saved views do log explorer, guardando as queries mais usadas nas investigações.",
                false
            ],
            [
                "Log pipelines, reescrevendo atributos dos eventos antes da gravação no index.",
                false
            ]
        ]
    },
    {
        "statement": "Nos Cosméticos Alva, a liderança quer acompanhar em um painel se o time está detectando e respondendo mais rápido que no trimestre passado. Quais métricas de segurança respondem a essa pergunta num dashboard?",
        "explanation": "MTTD e MTTR medem tempo médio de detecção e de resposta, e o volume de signals por severidade contextualiza a carga do período, o trio clássico de dashboards de segurança. CPU e memória medem infraestrutura, erro e latência medem saúde de aplicação e contagem de logs com custo mede ingestão. Nenhuma dessas diz se a resposta melhorou.",
        "topic": "Métricas de segurança em dashboards",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "MTTD e MTTR, junto com o volume de signals por severidade no período.",
                true
            ],
            [
                "CPU e memória médias dos hosts onde o Agent do Datadog está instalado.",
                false
            ],
            [
                "Taxa de erro e latência p95 dos endpoints públicos da loja virtual.",
                false
            ],
            [
                "Contagem de logs ingeridos por serviço e o custo estimado da ingestão.",
                false
            ]
        ]
    },
    {
        "statement": "No Banco Farol, um signal crítico exige investigação longa, com comentários, evidências e responsável até o encerramento. O time quer esse histórico centralizado no próprio Datadog. Qual recurso comporta isso?",
        "explanation": "O Case Management transforma o signal em um caso com responsável, comentários, status e histórico, centralizando a investigação dentro do Datadog até a resolução. Notebook serve para análise exploratória de gráficos, monitor realerta condições de métrica e tag organiza consulta sem noção de fluxo de trabalho. O case é a unidade de condução do incidente.",
        "topic": "Case Management",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Um case criado a partir do signal, com atribuição, comentários e status até a resolução.",
                true
            ],
            [
                "Um notebook anexado ao gráfico de métricas com o roteiro da investigação do plantão.",
                false
            ],
            [
                "Um monitor dedicado que realerta o time enquanto o incidente permanecer aberto.",
                false
            ],
            [
                "Uma tag de prioridade aplicada aos logs de origem para facilitar buscas futuras e relatórios.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cordilheira Capital, o volume diário de signals é grande e o time quer acelerar a triagem com o apoio de inteligência artificial, sem abrir mão da decisão humana. Qual uso descreve corretamente esse apoio no Cloud SIEM?",
        "explanation": "No produto, o Bits Security Analyst oferece assistência de IA na triagem: resume o contexto do signal e sugere próximos passos, acelerando o trabalho com o analista decidindo. Encerrar signals sem revisão remove a governança humana, IA não publica rules sozinha em produção e corrigir configuração é papel de ferramentas de postura como o CSM. O uso correto mantém o humano no comando.",
        "topic": "Assistência de IA na triagem",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Assistência de IA que resume o contexto e sugere próximos passos durante a triagem.",
                true
            ],
            [
                "Encerramento automático de signals de baixa gravidade sem qualquer revisão humana prévia.",
                false
            ],
            [
                "Geração autônoma de detection rules novas publicadas direto em produção.",
                false
            ],
            [
                "Correção das configurações de nuvem apontadas pelos signals abertos da semana.",
                false
            ]
        ]
    },
    {
        "statement": "Na Torra Fina Cafés, o time ouviu falar de um content pack com detecções e dashboards prontos para a stack de segurança e quer avaliar antes de construir tudo à mão. Onde começa essa descoberta?",
        "explanation": "A descoberta acontece no catálogo de content packs do Datadog, onde é possível buscar por tecnologia ou caso de uso e ver o que cada pacote traz antes de ativar. O marketplace da AWS vende software de terceiros, o repositório interno guarda material próprio e o suporte não entrega pacotes por e-mail. O catálogo é o ponto oficial de entrada.",
        "topic": "Descoberta de content packs",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "No catálogo de content packs do Datadog, buscando por tecnologia ou caso de uso.",
                true
            ],
            [
                "No marketplace da AWS, contratando o pacote de segurança como software de terceiros.",
                false
            ],
            [
                "No repositório interno de scripts da equipe, que versiona dashboards antigos.",
                false
            ],
            [
                "No portal de suporte, abrindo um pedido para receber o pacote por e-mail.",
                false
            ]
        ]
    },
    {
        "statement": "Na Maré Alta, o time acabou de ativar um content pack de segurança e quer usá-lo bem. Quais DUAS práticas fazem parte do uso saudável desse pack? (Selecione DUAS opções.)",
        "explanation": "O uso saudável envolve revisar e adaptar rules e dashboards à realidade da empresa e acompanhar a saúde dos componentes instalados, percebendo falhas cedo. Reinstalar semanalmente não é prática recomendada, ajustes locais não cancelam suporte e duplicar dashboards só cria confusão. O pack é ponto de partida vivo, não peça intocada.",
        "topic": "Uso de content pack ativo",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Revisar rules e dashboards instalados e ajustar o que não reflete a realidade da varejista.",
                true
            ],
            [
                "Acompanhar a saúde dos componentes do pack para perceber quedas ou falhas cedo.",
                true
            ],
            [
                "Reinstalar o pack a cada semana para garantir componentes sempre atualizados.",
                false
            ],
            [
                "Evitar qualquer alteração local para não perder o direito ao suporte oficial.",
                false
            ],
            [
                "Duplicar todos os dashboards do pack antes de usá-los em qualquer investigação de segurança.",
                false
            ]
        ]
    },
    {
        "statement": "Na Ártica Foods, o content pack ativo parou de gerar os signals esperados após uma mudança na stack. Onde o time confere o estado do que o pack instalou?",
        "explanation": "Content packs expõem a saúde dos seus componentes, e é ali que se vê o estado das rules e dashboards instalados depois de uma mudança na stack. A fatura da AWS não reflete funcionamento do pack no Datadog, o provedor de identidade audita acessos do time e o repositório de infra não guarda o conteúdo instalado. A visão de saúde é o atalho para diagnosticar.",
        "topic": "Saúde de componentes de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Na visão de saúde dos componentes do content pack, verificando rules e dashboards instalados.",
                true
            ],
            [
                "Na fatura da AWS, conferindo se a cobrança do pack continua ativa no mês corrente.",
                false
            ],
            [
                "No console do provedor de identidade, auditando os logins do time de segurança.",
                false
            ],
            [
                "No repositório de infraestrutura, comparando os arquivos do pack com a versão anterior do código.",
                false
            ]
        ]
    },
    {
        "statement": "Na Coral Imobiliária, o Cloud SIEM recém implantado gerava signals que ninguém olhava, porque os analistas não conheciam o fluxo de triagem nem os runbooks. Qual iniciativa caracteriza o enablement dessa fase?",
        "explanation": "Enablement é preparar o time para operar: treinar no fluxo de triagem, documentar runbooks e definir quem faz o quê, transformando signals em resposta consistente. Contratar sem treinamento amplia o problema, terceirizar não capacita o time interno e cortar rules reduz cobertura em vez de desenvolver a operação. Capacidade da equipe, não tamanho, é o objetivo.",
        "topic": "Enablement do time de segurança",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Treinar os analistas em triagem e runbooks, com papéis e expectativas claros.",
                true
            ],
            [
                "Contratar mais analistas para dar conta do volume de signals gerados pelo produto.",
                false
            ],
            [
                "Terceirizar o plantão para um SOC externo que já usa o produto em outros clientes.",
                false
            ],
            [
                "Reduzir o número de rules ativas até que o time atual consiga olhar tudo.",
                false
            ]
        ]
    },
    {
        "statement": "Na Zênite Telecom, seis meses de operação mostraram rules que só geram ruído e logs indexados que nunca entram em investigação. Qual abordagem caracteriza a otimização contínua correta?",
        "explanation": "A otimização contínua revisa em ciclo as rules que geram falso positivo e os logs ingeridos sem valor investigativo, ajustando queries, severidades e indexes para reduzir ruído e custo preservando cobertura. Arquivar signals esconde o problema, elevar severidade piora o alarmismo e desativar todas as customs abre lacunas reais. O ciclo de revisão é a prática que sustenta a melhoria.",
        "topic": "Otimização contínua de ruído e custo",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Revisar periodicamente rules ruidosas e a ingestão, cortando ruído e custo sem perder cobertura.",
                true
            ],
            [
                "Arquivar automaticamente todos os signals de baixa gravidade antes mesmo que o plantão os enxergue.",
                false
            ],
            [
                "Elevar a severidade das rules ruidosas para que ninguém ignore os disparos.",
                false
            ],
            [
                "Desativar as rules custom e manter apenas as out-of-the-box para simplificar.",
                false
            ]
        ]
    },
    {
        "statement": "Na siderúrgica MetalVale, a integração AWS foi configurada para uma conta nova e os eventos do CloudTrail chegam ao Datadog, mas nenhum sinal de segurança nasce deles, mesmo com uma regra out-of-the-box ativa cobrindo esse tipo de evento. Investigando, o time viu que esses eventos não estão em nenhum index de logs. Qual é a causa da ausência de sinais?",
        "explanation": "O Cloud SIEM avalia somente o que está indexado: eventos ingeridos sem indexação não passam pelas regras de detecção, por isso nenhum sinal é gerado mesmo com a regra certa ativa. O Cloud Security Management cuida de postura e configuração e não é etapa de liberação dos sinais. O GuardDuty é uma origem possível de telemetria, não um pré-requisito para as regras do catálogo. E a detecção trabalha sobre logs indexados, não sobre métricas agregadas.",
        "topic": "Indexação de logs no Cloud SIEM",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os eventos chegam sem indexação, e o Cloud SIEM só gera sinais sobre logs indexados",
                true
            ],
            [
                "O Cloud Security Management precisa auditar a postura da conta antes de liberar os sinais",
                false
            ],
            [
                "O GuardDuty da conta nova ainda não gerou findings suficientes para alimentar as regras",
                false
            ],
            [
                "Os eventos precisam virar métricas agregadas antes de entrar em qualquer regra de detecção",
                false
            ]
        ]
    },
    {
        "statement": "A transportadora VincoLog quer levar o CloudTrail e os VPC Flow Logs de várias contas ao Datadog sem manter a função Lambda do Forwarder. Qual caminho de coleta atende com um serviço nativo da AWS?",
        "explanation": "O Amazon Data Firehose aceita o Datadog como destino gerenciado, entregando logs como os do CloudTrail sem o time operar a Lambda do Forwarder. Instalar o Forwarder é justamente o caminho que o cenário manda evitar. O consumidor próprio do Kinesis exige desenvolvimento e operação de código pela equipe. A replicação de buckets S3 para um destino do Datadog não é um mecanismo de coleta existente.",
        "topic": "Amazon Data Firehose com destino Datadog",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Configurar o Amazon Data Firehose com o destino Datadog para entregar os logs",
                true
            ],
            [
                "Instalar o Datadog Forwarder como função Lambda centralizada em cada VPC das contas",
                false
            ],
            [
                "Criar um consumidor próprio do Kinesis que envia os eventos pela API em lotes agendados",
                false
            ],
            [
                "Habilitar a replicação de buckets S3 para um destino de storage gerenciado pelo Datadog",
                false
            ]
        ]
    },
    {
        "statement": "A rede hoteleira BrumaHoteis recebeu exigência de auditoria: os logs de segurança devem permanecer pesquisáveis por mais tempo que os logs de aplicação. Como resolver isso no Datadog de forma direta?",
        "explanation": "A retenção é configurada por index, então rotejar os logs de segurança para um index com prazo maior atende à auditoria sem tocar nos logs de aplicação. A afirmação de que indexes não têm retenção própria inverte o modelo do produto. O archive no S3 não é pesquisa sob demanda e exige reidratação a cada necessidade. E os sinais guardam a detecção com gravidade e atributos, não o conteúdo completo dos logs que os originaram.",
        "topic": "Retenção por index de logs",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "Rotejar os logs de segurança para um index próprio com retenção maior que os demais",
                true
            ],
            [
                "Definir um único prazo global, já que indexes não têm configuração de retenção própria",
                false
            ],
            [
                "Enviar tudo para o archive no S3 e reidratar os logs a cada investigação de segurança",
                false
            ],
            [
                "Depender dos sinais arquivados, que guardam o conteúdo completo dos logs de origem",
                false
            ]
        ]
    },
    {
        "statement": "Na farmacêutica FarmaPop, eventos do CloudTrail e do VPC Flow Logs chegam com estruturas bem diferentes, mas as consultas de detecção do time usam um conjunto comum de atributos. O que produz essa uniformidade entre as fontes?",
        "explanation": "A normalização acontece em pipelines que mapeiam os eventos das fontes de segurança para o padrão OCSF, produzindo atributos consistentes antes da indexação. As regras de detecção consomem esses atributos prontos, não traduzem campos na hora da busca. O Agent não tem esse papel de normalização semântica entre fontes de nuvem. Facets organizam a navegação do Log Explorer e não renomeiam campos de eventos.",
        "topic": "Normalização OCSF",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os pipelines de normalização, que mapeiam os eventos para o padrão aberto OCSF",
                true
            ],
            [
                "As regras de detecção, que traduzem os campos de cada origem no momento da consulta",
                false
            ],
            [
                "O Datadog Agent, que aplica um parser JSON uniforme nos hosts antes do envio",
                false
            ],
            [
                "A configuração de facets no Log Explorer, que renomeia os campos em tempo real",
                false
            ]
        ]
    },
    {
        "statement": "A geradora de energia VentoSul está fechando a matriz de telemetria que alimentará o Cloud SIEM na AWS. Quais DUAS origens fazem parte do fluxo padrão de coleta do produto? (Selecione DUAS opções.)",
        "explanation": "O CloudTrail entrega os eventos de chamadas de API e de gerenciamento e o GuardDuty entrega findings de detecção de ameaças, ambos peças centrais do fluxo de ingestão do Cloud SIEM na AWS. O AWS Config acompanha conformidade de configuração, um recorte mais próximo de postura do que de detecção. O CloudWatch entrou como métricas, e o SIEM analisa logs indexados, não séries temporais. Eventos de drift do CloudFormation não fazem parte da matriz padrão de telemetria de segurança.",
        "topic": "Origens de telemetria AWS",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "CloudTrail, com os eventos de chamadas de API e de gerenciamento da conta",
                true
            ],
            [
                "Amazon GuardDuty, com os findings de ameaças detectados pelo serviço",
                true
            ],
            [
                "AWS Config, com os snapshots de conformidade de configuração dos recursos",
                false
            ],
            [
                "Amazon CloudWatch, com as métricas agregadas dos alarms configurados",
                false
            ],
            [
                "AWS CloudFormation, com os eventos de drift de configuração dos stacks",
                false
            ]
        ]
    },
    {
        "statement": "O e-commerce de brinquedos KidsMundi concluiu a configuração do Cloud SIEM com a integração AWS e quer confirmar que a base está saudável antes de encerrar o rollout. Qual verificação entrega essa confirmação?",
        "explanation": "A confirmação sai do próprio produto: logs das fontes AWS visíveis e normalizados no Log Explorer, com as regras do catálogo ativas, mostram ingestão e detecção prontas. Esperar um incidente real não é verificação, é sorte. O scan de postura pertence ao Cloud Security Management, produto distinto do SIEM. E o inventário de hosts do Agent não diz nada sobre a coleta de telemetria de nuvem.",
        "topic": "Verificação de configuração",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Conferir no Log Explorer os logs normalizados chegando e as regras out-of-the-box ativas",
                true
            ],
            [
                "Esperar o primeiro incidente real para validar que a detecção funciona de ponta a ponta",
                false
            ],
            [
                "Rodar um scan de postura no Cloud Security Management e exportar o relatório de conformidade",
                false
            ],
            [
                "Checar o status do Agent no inventário de hosts e reiniciar os processos de coleta",
                false
            ]
        ]
    },
    {
        "statement": "Na rede odontológica SorrisoLargo, o time novo troca termos da área e o líder pediu uma definição precisa do item que aparece no Signal Explorer. O que é um signal no Cloud SIEM?",
        "explanation": "O signal é a detecção que a regra produz ao casar com logs indexados, carregando gravidade e atributos agregados do evento. Ele não é uma linha individual de log nem sai marcado pelo Agent. Monitores de métrica disparam alertas de séries temporais, outro objeto do produto. Ticket de investigação no Case Management é um desdobramento possível da triagem, não a definição do signal.",
        "topic": "Conceito de signal",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Uma detecção agregada, com gravidade e atributos, gerada por uma regra sobre logs indexados",
                true
            ],
            [
                "Cada linha de log suspeita marcada individualmente pelo Agent ainda no momento da coleta",
                false
            ],
            [
                "Um alerta de monitor de métrica disparado quando uma série temporal cruza um limiar configurado",
                false
            ],
            [
                "Um ticket de investigação criado automaticamente no Case Management do time",
                false
            ]
        ]
    },
    {
        "statement": "Na operadora FerroNorte, o time está documentando o percurso dos eventos dentro do Cloud SIEM para o comitê de segurança. Qual descrição segue a arquitetura correta do produto?",
        "explanation": "O caminho documentado é coleta, normalização para o padrão OCSF, indexação e só então avaliação pelas regras de detecção, que geram os sinais. Avaliar o stream bruto antes da indexação inverte a ordem, pois a regra roda sobre logs já indexados. A normalização não depende de busca nem de facets escolhidos no Log Explorer. E o signal é um objeto próprio, nunca reconvertido em log bruto.",
        "topic": "Arquitetura e fluxo do Cloud SIEM",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os eventos são coletados, normalizados no padrão OCSF, indexados e então avaliados pelas regras",
                true
            ],
            [
                "Os eventos são avaliados pelas regras ainda no stream bruto de entrada e somente depois ganham indexação",
                false
            ],
            [
                "A normalização ocorre no Log Explorer durante a busca, a partir dos facets escolhidos",
                false
            ],
            [
                "Os sinais são indexados primeiro e depois reconvertidos em logs brutos para consulta",
                false
            ]
        ]
    },
    {
        "statement": "Na fintech CardosPay, um analista abriu a edição de uma regra customizada e encontrou a seção de cases ao lado da query de logs. O que essa seção define na regra?",
        "explanation": "Cada case associa uma condição avaliada sobre a consulta a um nível de gravidade, como LOW ou CRITICAL, definindo a severidade do sinal gerado. O agrupamento por entidade é outra seção da regra, que controla como os eventos se juntam em um signal. A janela de duração do sinal também é configurada à parte. Destinatários ficam com as regras de notificação, não com os cases.",
        "topic": "Seção de cases da regra",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "As condições que classificam cada detecção em um nível de gravidade do sinal",
                true
            ],
            [
                "O agrupamento dos sinais por entidade envolvida, como usuário, instância ou IP",
                false
            ],
            [
                "A janela máxima de duração de um sinal antes que um novo seja aberto",
                false
            ],
            [
                "Os destinatários das notificações quando a regra dispara em produção",
                false
            ]
        ]
    },
    {
        "statement": "A joalheria PrataFina montou uma regra customizada com dois casos: o primeiro classifica como CRITICAL um recorte restrito de eventos e o segundo como LOW um recorte mais amplo. Como o Datadog determina a gravidade de cada sinal dessa regra?",
        "explanation": "Os cases são testados na ordem em que estão dispostos e o primeiro que corresponde define a gravidade do sinal, o que permite colocar o recorte CRITICAL antes do LOW. Não existe média entre casos, e a ordem importa justamente por isso. A gravidade é declarada na regra, não herdada da origem AWS que produziu o evento. Regras customizadas podem receber qualquer nível, inclusive INFO.",
        "topic": "Ordem de avaliação dos casos",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Os casos são avaliados na ordem em que aparecem e o primeiro que corresponde define a gravidade",
                true
            ],
            [
                "A gravidade final sai de uma média ponderada dos níveis de todos os casos definidos na própria regra",
                false
            ],
            [
                "A gravidade vem do nível de risco declarado na origem AWS que produziu o evento",
                false
            ],
            [
                "A gravidade é sempre HIGH nas regras customizadas, independentemente dos casos",
                false
            ]
        ]
    },
    {
        "statement": "O moinho Moagem Leste ativou o Cloud SIEM esta semana e quer uma cobertura inicial de ameaças em AWS sem escrever uma única consulta. Qual recurso fornece essa partida rápida?",
        "explanation": "As regras out-of-the-box formam um catálogo gerenciado pelo Datadog que já cobre as fontes AWS, bastando conferir o que está ligado e ativar o restante. O MITRE ATT&CK é uma base de conhecimento de técnicas, não um importador de consultas. Monitores de métrica são outro objeto do produto e não viram regras de segurança por clonagem. O serviço profissional pode ajudar, mas não é o recurso de cobertura imediata.",
        "topic": "Regras out-of-the-box",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "O catálogo de regras out-of-the-box, gerenciado e mantido pelo Datadog para as fontes AWS",
                true
            ],
            [
                "A importação das técnicas do site do MITRE ATT&CK como consultas prontas de detecção",
                false
            ],
            [
                "A clonagem dos monitores de métrica existentes em regras de segurança",
                false
            ],
            [
                "A contratação do serviço profissional do Datadog para redigir as primeiras regras do time",
                false
            ]
        ]
    },
    {
        "statement": "A rede de academias LumenFit quer detectar logins no console AWS de um papel administrativo sem MFA. Qual construção entrega essa detecção com uma regra customizada?",
        "explanation": "A regra customizada de detecção nasce de uma query de logs, com cases de severidade e agrupamento por entidade como o usuário, exatamente o formato pedido no cenário. Monitor de métrica olha séries temporais e não o conteúdo dos eventos de log. SLO mede a taxa de sucesso de um serviço, não detecção de ameaça. E o Cloud Security Management avalia postura de configuração, não eventos de login.",
        "topic": "Regra customizada de detecção",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Uma query sobre os logs do CloudTrail com um caso de severidade e agrupamento por usuário",
                true
            ],
            [
                "Um monitor de métrica sobre a contagem de logins do serviço de autenticação",
                false
            ],
            [
                "Um SLO de segurança calculado sobre a taxa de logins sem segundo fator",
                false
            ],
            [
                "Uma tag security aplicada aos logs de aplicação e acompanhada pelo Cloud Security Management",
                false
            ]
        ]
    },
    {
        "statement": "A rede de autopeças TurboPecas terminou de escrever uma regra customizada e quer validar o comportamento antes de liberá-la em produção. Qual recurso valida o efeito da regra sobre os logs reais sem ativá-la?",
        "explanation": "O Historical Job roda a regra sobre os logs existentes e mostra versões leves dos sinais que ela produziria, validando o comportamento sem ativar nada em produção; resultados podem ser convertidos em signals quando faz sentido. Modo silencioso de 24 horas não existe, duplicar a org sandbox é caro e frágil, e comparar com findings do GuardDuty mede outro detector, não esta regra.",
        "topic": "Historical Job como validação",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "O Historical Job, que roda a regra sobre os logs existentes e gera sinais leves",
                true
            ],
            [
                "Um modo de teste silencioso que mantém a regra ativa por 24 horas sem gerar nenhum sinal",
                false
            ],
            [
                "A duplicação da regra em uma organização sandbox com os mesmos logs de produção",
                false
            ],
            [
                "A comparação manual com os findings do GuardDuty durante uma semana de operação",
                false
            ]
        ]
    },
    {
        "statement": "O estúdio FocoClaro convive com um falso positivo: a regra de uso de chave IAM dispara a cada execução do pipeline de deploy automatizado. Qual ajuste resolve o problema preservando a cobertura da regra?",
        "explanation": "O tuning clássico de falso positivo é refinar a consulta, por exemplo excluindo o principal de serviço usado pela automação, mantendo a regra atenta ao restante. Arquivar sinais um a um não escala e não corrige a causa. Desligar a regra em janelas de deploy abre buraco de cobertura exatamente quando as mudanças acontecem. A retenção do index não influencia o disparo da regra.",
        "topic": "Tuning de falso positivo",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Refinar a consulta da regra para excluir o principal de serviço usado pela automação",
                true
            ],
            [
                "Arquivar manualmente cada sinal disparado pelo deploy e manter a regra intocada no catálogo",
                false
            ],
            [
                "Programar a regra para ficar desligada nos horários de deploy noturno",
                false
            ],
            [
                "Aumentar a retenção do index onde os logs do CloudTrail estão armazenados",
                false
            ]
        ]
    },
    {
        "statement": "A agência de viagens RecantoTur formalizou o ciclo de triagem: sinais novos chegam, um analista assume a investigação e o desfecho é registrado ao final. Como o Cloud SIEM apoia esse ciclo?",
        "explanation": "O sinal tem estados de triagem, como aberto, em revisão e arquivado, e pode ser atribuído a um analista, sustentando o ciclo descrito dentro do signal explorer. Sinais não são apagados ao fim do dia, e o histórico importa para auditoria. Tag em log de origem não representa andamento de investigação. A promoção a incidente é decisão do processo, não automática para todo sinal.",
        "topic": "Estados de triagem de sinais",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Com estados de triagem no signal explorer e atribuição do sinal a um responsável",
                true
            ],
            [
                "Com a exclusão periódica dos sinais antigos, que são removidos do explorer ao fim de cada dia",
                false
            ],
            [
                "Com tags aplicadas aos logs de origem para simular o andamento da análise",
                false
            ],
            [
                "Com a promoção automática de todo sinal a incidente ativo no Datadog",
                false
            ]
        ]
    },
    {
        "statement": "O provedor de acesso OndaLivre mantém um analista de threat hunting com consultas recorrentes sobre sinais e logs de segurança. Como o Datadog apoia essa rotina sem reescrever as consultas a cada sessão?",
        "explanation": "As saved views salvam a consulta e os filtros do explorer, permitindo que o analista reabra sua rotina de hunting em um clique. Exportar para S3 e consultar no Athena tira a busca do produto e vira projeto paralelo. Notebook com prints não é instrumento de pesquisa. Clonar dashboards para cada hipótese multiplica a manutenção sem ganho de consulta.",
        "topic": "Hunting proativo com consultas salvas",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Com saved views no explorer, que guardam consultas e filtros para reuso imediato",
                true
            ],
            [
                "Com a exportação dos resultados de cada busca para o S3 e a consulta posterior via Athena",
                false
            ],
            [
                "Com notebooks semanais colados manualmente com os prints das buscas",
                false
            ],
            [
                "Com dashboards clonados a cada nova hipótese de investigação levantada",
                false
            ]
        ]
    },
    {
        "statement": "Na seguradora NucleaSeg, o time preparou material de treinamento sobre signals e precisa das afirmações corretas. Quais DUAS são corretas? (Selecione DUAS opções.)",
        "explanation": "O signal agrega a detecção com gravidade e atributos, e pode ser atribuído a um analista que responde pela triagem, as duas afirmações corretas do treinamento. Ele não é uma linha individual de log, é o resultado agregado da regra sobre os eventos. Abrir case é uma ação do fluxo de resposta, não algo automático para todo signal. A gravidade é definida na geração do sinal, não recalculada a cada linha nova ingerida.",
        "topic": "Características dos signals",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Um signal carrega gravidade e atributos da detecção que o originou",
                true
            ],
            [
                "Um signal pode ser atribuído a um analista responsável pela triagem",
                true
            ],
            [
                "Um signal corresponde a uma linha individual de log marcada como suspeita",
                false
            ],
            [
                "Todo signal abre automaticamente um case no Case Management",
                false
            ],
            [
                "A gravidade do signal é recalculada a cada nova linha de log ingerida",
                false
            ]
        ]
    },
    {
        "statement": "A edtech AstraEdu quer saber se sua detecção cobre as técnicas que mais importam para o negócio. Quais DUAS afirmações sobre o mapeamento MITRE ATT&CK no Cloud SIEM estão corretas? (Selecione DUAS opções.)",
        "explanation": "As regras vêm associadas às técnicas do MITRE ATT&CK e os sinais herdam esse mapeamento, o que permite enxergar a cobertura por tática e técnica e achar lacunas. O padrão de normalização dos pipelines é o OCSF, não o ATT&CK. O mapeamento é classificação e não substitui a consulta que define a regra. Ele também está presente nas regras gerenciadas do catálogo, não apenas nas escritas pelo time.",
        "topic": "Cobertura MITRE ATT&CK",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Regras e sinais trazem as técnicas do MITRE ATT&CK associadas à detecção",
                true
            ],
            [
                "A cobertura mapeada revela lacunas de detecção por técnica ou tática",
                true
            ],
            [
                "O MITRE ATT&CK serve de padrão de normalização de campos no pipeline",
                false
            ],
            [
                "O mapeamento substitui a consulta de log na definição de uma regra custom",
                false
            ],
            [
                "O mapeamento só existe em regras escritas do zero pelo próprio time",
                false
            ]
        ]
    },
    {
        "statement": "O SOC do CofreDigital apresenta dois indicadores de tempo à diretoria como prova de eficiência. O que MTTD e MTTR medem na operação de segurança?",
        "explanation": "MTTD é o tempo médio até detectar, da ocorrência da ameaça ao sinal, e MTTR o tempo médio até responder ou resolver, da detecção ao encerramento. Volume ingerido e sinais arquivados são métricas de volume, não de tempo. Ingestão e latência de regra são componentes técnicos do pipeline, não esses indicadores. Retenção e taxa de falso positivo medem outras dimensões da operação.",
        "topic": "MTTD e MTTR",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "MTTD mede o tempo até a detecção de uma ameaça e MTTR o tempo até a resposta ou resolução",
                true
            ],
            [
                "MTTD mede o volume de logs ingeridos por dia e MTTR o total de sinais arquivados no período",
                false
            ],
            [
                "MTTD mede o tempo de ingestão do log e MTTR a latência da regra no index",
                false
            ],
            [
                "MTTD conta dias de retenção e MTTR a taxa de falso positivo do mês",
                false
            ]
        ]
    },
    {
        "statement": "A imobiliária TerraFirme quer levar à reunião mensal um painel com o volume de sinais por gravidade. Como montar esse acompanhamento no Datadog?",
        "explanation": "O dashboard de segurança plota a métrica de volume de sinais segmentada por gravidade, exatamente o painel mensal pedido. O SLO board discute error budget de serviço, assunto de confiabilidade e não de segurança. Notebook preenchido à mão não é acompanhamento contínuo. E o Service Catalog é um inventário de serviços, não fonte de métricas de sinais.",
        "topic": "Dashboards de segurança",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Com um dashboard de segurança usando a métrica de volume de sinais segmentada por gravidade",
                true
            ],
            [
                "Com um SLO board que calcula o error budget consumido pelo serviço de autenticação da plataforma",
                false
            ],
            [
                "Com um notebook semanal preenchido manualmente com os números do mês",
                false
            ],
            [
                "Com o Service Catalog exibindo a saúde dos serviços que geram logs",
                false
            ]
        ]
    },
    {
        "statement": "O fabricante PortonMax quer automatizar a resposta: ao nascer um sinal crítico, enriquecer o contexto do usuário envolvido e notificar o plantonista, sem intervenção manual. Qual recurso cumpre esse papel de SOAR no Datadog?",
        "explanation": "O Datadog Workflows é a peça de SOAR: encadeia ações como enriquecimento e notificação a partir de um sinal, sem passo manual no meio. O Case Management organiza a investigação, mas não executa runbooks sozinho. O Watchdog sinaliza anomalias de comportamento, não é orquestrador de resposta. E o Agent não roda scripts de resposta por conta própria nos hosts.",
        "topic": "Datadog Workflows",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Datadog Workflows, que encadeia ações disparadas por sinais para enriquecer e responder",
                true
            ],
            [
                "O Case Management, que executa runbooks de resposta automaticamente",
                false
            ],
            [
                "O Watchdog, que detecta anomalias de comportamento nos serviços e dispara playbooks de correção",
                false
            ],
            [
                "O Datadog Agent, que roda scripts locais de resposta nos hosts afetados",
                false
            ]
        ]
    },
    {
        "statement": "No escritório de advocacia DireitoPleno, uma investigação reúne vários sinais relacionados, achados e um responsável até o encerramento. Qual recurso organiza essa investigação no Datadog?",
        "explanation": "O Case Management existe para esse fluxo: reúne sinais e achados em um caso, com responsável atribuído e andamento registrado até o fechamento. Downtime serve para silenciar monitor, não para organizar investigação. Saved view apenas filtra a lista de sinais, sem atribuição ou histórico do caso. Integration pipeline transforma logs na ingestão e não tem papel na investigação.",
        "topic": "Case Management e colaboração",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "O Case Management, que agrupa sinais e achados com atribuição e andamento",
                true
            ],
            [
                "Um downtime agendado sobre o monitor de métrica que teria originado os sinais investigados",
                false
            ],
            [
                "Uma saved view compartilhada com o filtro dos sinais da investigação",
                false
            ],
            [
                "Um integration pipeline que reescreve os logs envolvidos no caso",
                false
            ]
        ]
    },
    {
        "statement": "A clínica CuidaMais tem um time enxuto e o analista precisa entender rápido o contexto de cada sinal que chega. Qual é o papel da assistência de IA na triagem do Cloud SIEM?",
        "explanation": "O Bits Security Analyst do produto acelera a triagem resumindo o contexto do sinal e sugerindo próximos passos, sempre com o analista decidindo o que fazer. Arquivar sem revisão removeria o humano do processo, justamente o que a operação não quer. Escrever e publicar regras sem validação também não é o papel declarado. E o registro das investigações segue no Case Management.",
        "topic": "Assistência de IA na triage",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Resumir o contexto do sinal e sugerir próximos passos, com a decisão mantida no analista",
                true
            ],
            [
                "Arquivar automaticamente os sinais julgados irrelevantes pelo modelo, sem passar por revisão humana",
                false
            ],
            [
                "Escrever e publicar regras de detecção customizadas sem validação do time",
                false
            ],
            [
                "Substituir o Case Management no registro do andamento das investigações",
                false
            ]
        ]
    },
    {
        "statement": "A operadora de satélites OrbitaSat desenha sua resposta a incidentes sobre o Cloud SIEM. Quais DUAS afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "Workflows podem ser disparados por sinais, por exemplo de alta gravidade, e cases agrupam a investigação com um responsável, as duas bases da resposta descrita. A automação roda no Datadog e não exige agente instalado dentro da conta AWS. Dashboards de segurança consomem, sim, dados de sinais. E aumentar retenção não afeta o MTTD, que depende de detecção e de processo.",
        "topic": "Resposta a incidentes com sinais",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Um workflow pode ser disparado quando um sinal de alta gravidade é gerado",
                true
            ],
            [
                "Um case reúne sinais e achados da investigação com um responsável atribuído",
                true
            ],
            [
                "A resposta automatizada exige um agente do Datadog instalado dentro da conta AWS",
                false
            ],
            [
                "Dashboards não podem consumir dados de sinais, apenas de logs indexados",
                false
            ],
            [
                "O MTTD melhora sempre que a retenção do index de logs é aumentada",
                false
            ]
        ]
    },
    {
        "statement": "A marca de moda PlumaModa soube de um content pack com componentes prontos para o cenário dela. Qual é o caminho para começar a usá-lo no Datadog?",
        "explanation": "Os content packs são descobertos no catálogo e ativados na própria organização, o que traz seus componentes de uma vez. Não há fluxo de baixar YAML de repositório público e aplicar por API para packs. O suporte pode orientar, mas a ativação é self service dentro do produto. A CLI dedicada dentro da VPC não existe nesse fluxo.",
        "topic": "Ativação de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Localizar o pack no catálogo de content packs do Cloud SIEM e ativá-lo",
                true
            ],
            [
                "Baixar um pacote YAML do repositório público do Datadog e aplicá-lo manualmente pela API",
                false
            ],
            [
                "Abrir um ticket para o suporte do Datadog instalar o pacote na conta",
                false
            ],
            [
                "Instalar uma CLI dedicada dentro da VPC e sincronizar os componentes",
                false
            ]
        ]
    },
    {
        "statement": "A recicladora ReciclaLoop ativou um content pack e ouviu que componentes prontos passam a ficar disponíveis na org. O que tipicamente passa a existir após a ativação?",
        "explanation": "A ativação do pack traz componentes como dashboards prontos e pipelines OCSF que normalizam os logs, que passam a exibir dados conforme a integração alimenta o produto. Index com retenção ampliada é configuração de logs, não conteúdo que acompanha o pack. Workflows de resposta não são obrigatórios nem substituem runbooks por si só. E as regras gerenciadas do catálogo não são sobrepostas por regras trazidas no pack.",
        "topic": "Componentes de um content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Dashboards prontos e pipelines OCSF que normalizam os logs da integração",
                true
            ],
            [
                "Um index dedicado com retenção ampliada para os logs de segurança",
                false
            ],
            [
                "Workflows de resposta obrigatórios que substituem os runbooks atuais",
                false
            ],
            [
                "Regras customizadas que se sobrepõem às regras gerenciadas do catálogo de detecção",
                false
            ]
        ]
    },
    {
        "statement": "A rede de restaurantes BistroAlto ativou o content pack da integração AWS e alguns componentes aparecem vazios. O que o time deve verificar primeiro na configuração?",
        "explanation": "Componentes vazios quase sempre indicam dados ausentes ou fora do formato esperado, então a primeira verificação é se os logs chegam com os atributos e parâmetros que o pack assume. Reinstalar o Agent não afeta a telemetria de nuvem colhida pela integração. Copiar dashboards manualmente não faz parte do fluxo de pack. E não existe um modo debug do pack a ser ligado.",
        "topic": "Configuração de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Se os logs chegam com os atributos e parâmetros que os componentes do pack esperam",
                true
            ],
            [
                "Se o Datadog Agent foi reinstalado recentemente em todos os hosts da rede de lojas",
                false
            ],
            [
                "Se os dashboards foram copiados manualmente para a organização",
                false
            ],
            [
                "Se o modo debug do content pack foi ligado no app de segurança",
                false
            ]
        ]
    },
    {
        "statement": "O petshop online PetAmigo adotou um content pack e definiu uma rotina de acompanhamento. Quais DUAS práticas fazem parte do uso operacional saudável do pack? (Selecione DUAS opções.)",
        "explanation": "A rotina saudável inclui confirmar que os componentes exibem dados depois da ativação e acompanhar as atualizações do pack para absorver melhorias. O pack não desativa componentes custom por conta própria. A contagem de hosts com Agent não mede a saúde de conteúdo de segurança. E personalizar é possível, desde que o time acompanhe o que mudou em relação à origem.",
        "topic": "Uso operacional de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Conferir se os dashboards do pack exibem dados após a ativação da integração",
                true
            ],
            [
                "Acompanhar as atualizações do pack para absorver melhorias nos componentes",
                true
            ],
            [
                "Deixar que o pack desative componentes custom que entrem em conflito com ele",
                false
            ],
            [
                "Medir a saúde do pack pela quantidade de hosts com Agent instalado",
                false
            ],
            [
                "Evitar qualquer personalização para não perder o suporte do fabricante",
                false
            ]
        ]
    },
    {
        "statement": "Na cooperativa de crédito CredCoop, a reunião semanal aponta três regras que geram quase todo o ruído dos sinais. Qual prática de melhoria contínua resolve o problema preservando a cobertura?",
        "explanation": "A melhoria contínua passa por revisar o que mais gera ruído e refinar a regra, com consulta, limiares e agrupamentos melhores, mantendo a cobertura intacta. Elevar a gravidade das regras ruidosas só dá mais peso ao alerta falso. Desligar notificações em massa cega a operação. Contratar gente sem corrigir a fonte do ruído transfere o problema, não resolve.",
        "topic": "Revisão de ruído das regras",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Revisar as regras mais ruidosas, refinando consultas, limiares e agrupamentos",
                true
            ],
            [
                "Elevar a gravidade das regras ruidosas para forçar a priorização pelo time de plantão",
                false
            ],
            [
                "Desligar as notificações de todas as regras gerenciadas do catálogo",
                false
            ],
            [
                "Contratar mais analistas para absorver o volume de sinais gerado",
                false
            ]
        ]
    },
    {
        "statement": "A trader RumoCereal viu o custo de observabilidade subir depois do Cloud SIEM e quer conter a despesa sem abrir mão das fontes de segurança. Qual alavanca controla esse custo?",
        "explanation": "O custo que importa para o SIEM vem do que é indexado, então indexes e filtros de exclusão por origem controlam a conta preservando as fontes de segurança. Sinais não são a unidade de retenção que rege essa despesa. O produto não tem horário de funcionamento para desligar em fins de semana. Cortar traces do APM atinge outra área e não resolve o custo de logs.",
        "topic": "Custo de ingestão e indexação",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "O que é indexado, controlado com indexes e filtros de exclusão por origem de log",
                true
            ],
            [
                "A retenção dos sinais gerados, que pode ser reduzida para encurtar o armazenamento",
                false
            ],
            [
                "O horário de funcionamento do Cloud SIEM, desligado em fins de semana",
                false
            ],
            [
                "O volume de traces do APM, cortado pela metade em todos os serviços",
                false
            ]
        ]
    },
    {
        "statement": "Na PitStop Motors, a regra de uso de chave de acesso fora do horário parou de disparar depois que o time, para cortar custo, excluiu da indexação uma fatia de logs que considerava barulhenta. Em que parte do fluxo do Cloud SIEM se decide quais logs ingeridos ficam disponíveis para as detection rules?",
        "explanation": "As rules só avaliam o que está indexado, e a inclusão ou exclusão de logs mora nos filtros dos indexes, exatamente onde a fatia cortada desapareceu. O pipeline faz parse e normalização, não seleciona o que fica retido. A rule consulta o index pronto e o workflow atua depois do signal, nunca na escolha dos logs.",
        "topic": "Indexes e filtros de exclusão",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Nos indexes de logs, cujos filtros de inclusão e exclusão definem o que fica avaliável pelas rules.",
                true
            ],
            [
                "Na detection rule, que seleciona sozinha, a cada disparo, quais logs ingeridos devem ser avaliados.",
                false
            ],
            [
                "No pipeline de normalização, que descarta eventos sem atributos no padrão OCSF antes da indexação.",
                false
            ],
            [
                "No workflow de resposta, que filtra quais logs podem originar signals antes da triagem da fila.",
                false
            ]
        ]
    },
    {
        "statement": "No Lente Livre, o auditor suspeita que um mesmo IP externo baixou milhares de fotos de clientes direto de um bucket S3 ao longo da noite. Qual fonte AWS, quando ingerida no Datadog, mostra esses acessos em nível de objeto junto com o IP do requisitante?",
        "explanation": "Os S3 access logs registram cada requisição ao bucket com o requisitante, o IP e o objeto tocado, exatamente o recorte da investigação. O AWS Config documenta configuração, o CloudWatch agrega métricas sem detalhe por objeto e o trail de gerenciamento do CloudTrail cobre a camada de gerenciamento da conta. O download das fotos só aparece na fonte certa.",
        "topic": "S3 access logs como fonte",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os S3 access logs, que registram as requisições aos objetos do bucket com o IP de origem e a operação feita.",
                true
            ],
            [
                "O AWS Config, que guarda o histórico de configuração do bucket entre as mudanças de política e permissão.",
                false
            ],
            [
                "As métricas do CloudWatch, que agregam contadores de requisições por bucket sem o detalhe de cada objeto acessado.",
                false
            ],
            [
                "O trail de gerenciamento do CloudTrail da conta, que cobre as chamadas de API de gerenciamento e deixa de fora o download dos objetos.",
                false
            ]
        ]
    },
    {
        "statement": "Na Feira Digital, o time nota rajadas de requisições suspeitas contra o endpoint de login do marketplace, que roda atrás de um balanceador. Qual fonte AWS mostra cada requisição HTTP junto com o IP do cliente e a resposta devolvida a ele?",
        "explanation": "Os access logs do ELB guardam cada requisição que passa pelo balanceador, com IP do cliente, pedido e status de resposta, dando a base para detectar stuffing e sondagem. Os VPC Flow Logs param na camada de rede, o Route 53 mostra DNS e o AWS Config olha configuração. Nenhum deles enxerga a requisição HTTP em si.",
        "topic": "ELB access logs como fonte",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os access logs do ELB, que registram as requisições recebidas com o IP do cliente, o pedido e o código de resposta.",
                true
            ],
            [
                "Os VPC Flow Logs, que resumem o tráfego aceito nas interfaces de rede sem enxergar a camada de aplicação.",
                false
            ],
            [
                "O AWS Config, que audita a configuração do balanceador sem capturar as requisições que passam por ele.",
                false
            ],
            [
                "Os logs do Route 53 resolver, que mostram as consultas de DNS dos recursos internos e não as requisições do aplicativo.",
                false
            ]
        ]
    },
    {
        "statement": "Na Toca Filmes, a suspeita é de que um host comprometido esteja exfiltrando dados por DNS, com consultas a domínios longos e incomuns em intervalos regulares. Qual fonte AWS alimenta essa detecção quando ingerida no Datadog?",
        "explanation": "O Route 53 Resolver registra as consultas de DNS resolvidas na VPC, permitindo caçar padrões de exfiltração e beaconing por nomes incomuns. Os access logs do ELB cobrem HTTP, o AWS Config olha configuração e o CloudWatch agrega métricas de desempenho. O canal de DNS só aparece na fonte certa.",
        "topic": "Route 53 Resolver como fonte",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os logs do Route 53 Resolver, que registram as consultas de DNS feitas pelos recursos nas VPCs da conta.",
                true
            ],
            [
                "Os access logs do ELB, que registram as requisições HTTP dos players de vídeo ao backend de streaming da plataforma.",
                false
            ],
            [
                "O AWS Config, que versiona as mudanças de configuração dos recursos de mídia sem enxergar o tráfego em si.",
                false
            ],
            [
                "As métricas do CloudWatch, que agregam a latência das transcodificações sem o conteúdo das consultas feitas.",
                false
            ]
        ]
    },
    {
        "statement": "Na Fiação Andorinha, o aprendiz leu sobre OCSF na documentação e o mentor precisa explicar o que esse acrônimo representa no fluxo de logs. O que é o OCSF no contexto do Cloud SIEM?",
        "explanation": "O OCSF é um padrão aberto de schema do setor, não um formato proprietário nem um serviço. Os pipelines mapeiam os campos de cada origem para atributos padronizados alinhados a esse padrão. Assim a mesma consulta funciona sobre CloudTrail, Okta ou qualquer fonte normalizada. Retenção e indexação continuam sendo responsabilidade dos indexes.",
        "topic": "Padrão OCSF",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "Um padrão aberto de schema do setor, que os pipelines usam para padronizar os nomes de atributos das fontes.",
                true
            ],
            [
                "Um serviço gerenciado da AWS de detecção de ameaças, que substitui o GuardDuty no monitoramento das contas.",
                false
            ],
            [
                "Um formato de compressão de logs proprietário do Datadog, que reduz o custo de ingestão dos eventos de segurança.",
                false
            ],
            [
                "Uma política de retenção de eventos de segurança da nuvem, que define por quanto tempo os signals ficam no explorer.",
                false
            ]
        ]
    },
    {
        "statement": "No Vinhedo Solano, o comitê de segurança perguntou onde cada etapa do fluxo é configurada no produto, para evitar a confusão clássica de ajustar uma coisa no lugar da outra. Quais DUAS pareamentos de etapa e configuração estão corretos? (Selecione DUAS opções.)",
        "explanation": "A detecção se configura nas rules, que consultam os logs indexados, e a resposta vive nos workflows, cases e integrações de notificação. A normalização pertence aos pipelines, a retenção aos indexes com seus filtros e a coleta à integração com a AWS ou ao Firehose. A preocupação do comitê é típica: trocar o lugar de cada configuração é o erro clássico.",
        "topic": "Onde cada etapa se configura",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Detecção: nas rules, out-of-the-box ou custom, que consultam os logs indexados e geram os signals.",
                true
            ],
            [
                "Resposta: nos workflows, nos cases e nas integrações de notificação, depois que o signal é gerado.",
                true
            ],
            [
                "Normalização: dentro das detection rules, aplicada no momento exato em que cada rule dispara sobre os logs do index.",
                false
            ],
            [
                "Retenção: no content pack, definida no momento da sua ativação e igual para toda a organização da vinícola.",
                false
            ],
            [
                "Coleta: no Signal Explorer, escolhida pela pessoa analista no momento em que filtra a fila de triage do dia.",
                false
            ]
        ]
    },
    {
        "statement": "No Instituto Sabiá, um signal de criação de role administrativa abriu na fila e a pessoa responsável precisa responder rápido quem fez o quê, sobre qual recurso e de onde. O que o painel do signal traz para essa primeira leitura?",
        "explanation": "O painel do signal concentra a leitura inicial: gravidade calculada pelos casos de severidade, quem praticou a ação, sobre qual recurso, de quais IPs e a timeline dos eventos. Isso permite decidir os próximos passos sem sair da tela. Postura de configuração é papel do CSM e o texto bruto sozinho não entrega esse contexto.",
        "topic": "Atributos do painel do signal",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Gravidade, atributos do ator, recurso alvo, IPs de origem e a timeline dos eventos do signal.",
                true
            ],
            [
                "Apenas o texto bruto do último log casado, exigindo buscas manuais para qualquer contexto adicional da investigação.",
                false
            ],
            [
                "O plano de correção da configuração da conta, gerado pela análise de postura do produto CSM.",
                false
            ],
            [
                "A lista de hosts com Agent instalado na mesma subrede do recurso apontado pelo signal aberto.",
                false
            ]
        ]
    },
    {
        "statement": "Na Passo Leve, a liderança quer padronizar a triage e cobrou do time o domínio dos estados da fila de signals. Quais DUAS afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "A fila vive dos estados: Open para o signal novo, Under Review para a investigação ativa e Archived com motivo e descrição registrados. Arquivar não apaga logs, não exige case e mudar de estado pede permissão específica de escrita de signals. Se a atividade suspeita reaparece, o signal reabre em vez de nascer outro registro.",
        "topic": "Estados do signal na triage",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Todo signal nasce Open, vai para Under Review na investigação ativa e termina Archived com motivo.",
                true
            ],
            [
                "Se o problema voltar a acontecer, um signal arquivado pode reabrir em vez de nascer outro registro.",
                true
            ],
            [
                "Arquivar um signal apaga da organização os logs que deram origem à detecção correspondente.",
                false
            ],
            [
                "Todo signal precisa antes virar um case para que a pessoa analista possa arquivá-lo ao fim do plantão.",
                false
            ],
            [
                "Qualquer pessoa da organização muda o estado de um signal sem precisar de permissão específica no produto.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cogumelo Games, o analista confirmou num signal que um IP suspeito tocou a conta de staging e quer saber tudo o que esse IP fez em todas as fontes nos últimos sete dias. Como o Datadog apoia essa continuação da investigação?",
        "explanation": "O caminho é o pivô: do painel do signal, atributos como o IP de origem viram filtros de uma busca ampla no Log Explorer. A direção é sempre da rule para o signal, nunca o contrário, e o case organiza a investigação sem enriquecer nada sozinho. O AWS Config olha configuração, não atividade em logs.",
        "topic": "Pivô do signal para o Log Explorer",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Partindo dos atributos do signal para uma busca completa no Log Explorer por aquele ator ou IP de origem.",
                true
            ],
            [
                "Revertendo o signal nos logs que o originaram, já que a rule reconstrói todos os eventos a partir da própria detecção.",
                false
            ],
            [
                "Abrindo um case e aguardando o Case Management enriquecer automaticamente o histórico do IP envolvido.",
                false
            ],
            [
                "Consultando o console do AWS Config para cruzar a linha de base de configuração da conta de staging.",
                false
            ]
        ]
    },
    {
        "statement": "Na Plateia Aberta, o time reclama que só descobre problemas quando um signal dispara e quer incorporar a procura ativa por ameaças na rotina. O que caracteriza o threat hunting nessa operação?",
        "explanation": "No hunting o gatilho é a pessoa analista: ela formula uma hipótese, traduz em query sobre logs indexados e valida com dados. A fila por gravidade é a operação reativa, o scan de postura do CSM olha configuração e testes sintéticos medem disponibilidade. A caça busca justamente o que nenhuma regra viu ainda.",
        "topic": "Threat hunting contra operação reativa",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Hipótese formulada pela pessoa analista, validada com queries sobre os logs indexados, sem esperar signal.",
                true
            ],
            [
                "O processamento da fila de signals por ordem de gravidade, do mais crítico para o mais antigo na fila do dia.",
                false
            ],
            [
                "A varredura de configuração das contas de nuvem feita pelo CSM contra as práticas conhecidas de hardening.",
                false
            ],
            [
                "A execução de testes sintéticos nos portais de venda de ingressos para medir a disponibilidade do ambiente.",
                false
            ]
        ]
    },
    {
        "statement": "Na Cerâmica Tupã, a regra de escalonamento de permissões dispara toda semana pelo mesmo job de manutenção, executado por uma conta de serviço documentada. Qual tratamento corrige esse falso positivo preservando a cobertura?",
        "explanation": "Falso positivo recorrente e documentado se corrige na origem: a exceção sai da query ou vira uma suppression com o motivo registrado, e a validação acontece antes de a alteração valer. Desativar a regra derruba a cobertura de um escalonamento real, arquivar à mão todo domingo deixa o ruído de pé e excluir a conta do index cega a detecção. O ajuste mira somente o padrão benigno, nunca a regra inteira.",
        "topic": "Tuning de falso positivo",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Retirar a exceção conhecida da query ou criar uma suppression documentada, validando antes de aplicar.",
                true
            ],
            [
                "Desativar a regra por completo até o próximo planejamento trimestral, aceitando o período sem cobertura.",
                false
            ],
            [
                "Elevar a severidade do caso correspondente para o plantão priorizar e arquivar manualmente todo domingo.",
                false
            ],
            [
                "Excluir os logs da conta de serviço do index de segurança, reduzindo o que as rules conseguem avaliar.",
                false
            ]
        ]
    },
    {
        "statement": "Na Íbis Seguros, o plantão não quer vigiar a fila o dia inteiro e precisa que signals críticos cheguem automaticamente ao time certo. Qual recurso do Cloud SIEM entrega esse roteamento?",
        "explanation": "As Notification Rules roteiam signals para pessoas ou times, mantendo o on-call informado sem precisar olhar o explorer. Saved views apenas repetem buscas, bulk actions são operações manuais em lote e monitors de ingestão vigiam custo, não ameaça. O roteamento por critérios é o papel das notification rules.",
        "topic": "Notification Rules",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "As Notification Rules, que enviam signals para pessoas ou times específicos conforme critérios definidos.",
                true
            ],
            [
                "As saved views do Signal Explorer, que reexecutam sozinhas as buscas salvas em horário comercial combinado.",
                false
            ],
            [
                "As ações em lote de arquivamento, que fecham os signals antigos em bloco para liberar a fila do dia.",
                false
            ],
            [
                "Os monitors de métrica sobre o volume de logs, que alertam quando a ingestão passa do orçamento contratado.",
                false
            ]
        ]
    },
    {
        "statement": "No Eixo Transportes, um relatório de ameaças do setor citou técnicas específicas de persistência usadas contra transportadoras. Como o time confere quais dessas técnicas já têm detection rule pronta no catálogo?",
        "explanation": "O mapa MITRE ATT&CK cruza as técnicas do framework com as regras do catálogo, mostrando cobertura e lacunas na mesma tela. O volume de signals arquivados mede disparo, não mapeamento, e a ingestão por fonte diz o que entra, não o que se detecta. A decisão de ativar ou criar regra parte da lacuna vista no mapa.",
        "topic": "Mapa de cobertura MITRE ATT&CK",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Consultando o mapa MITRE ATT&CK, que mostra quais técnicas têm regras prontas e onde estão as lacunas.",
                true
            ],
            [
                "Contando os signals arquivados por gravidade no último mês para inferir as técnicas cobertas hoje.",
                false
            ],
            [
                "Comparando o volume de logs ingeridos por fonte com a lista completa de integrações ativas da organização.",
                false
            ],
            [
                "Abrindo um ticket para o suporte do Datadog mapear manualmente as regras do catálogo ao relatório.",
                false
            ]
        ]
    },
    {
        "statement": "Na Rádio Timbira, um episódio único de força bruta contra o portal gerou quase duzentos signals separados, enterrando a fila do plantão. O que define quantos eventos entram em cada signal?",
        "explanation": "Não existe número fixo de logs por signal: tudo depende da lógica de agrupamento definida na regra. Agrupar pela chave certa, como o usuário alvo, condensa o episódio em um signal com todos os eventos na timeline. Cases, retenção do index e pipeline de normalização não participam dessa decisão de composição.",
        "topic": "Agrupamento da detection rule",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "A lógica de agrupamento da regra, que decide quais eventos casados formam um único signal agregado.",
                true
            ],
            [
                "A quantidade de cases abertos pelo plantão, que divide os disparos conforme a investigação avança.",
                false
            ],
            [
                "A retenção do index de logs, que limita quantos eventos ficam disponíveis para cada disparo da regra.",
                false
            ],
            [
                "O pipeline de normalização, que separa os eventos por fonte antes de qualquer avaliação da regra.",
                false
            ]
        ]
    },
    {
        "statement": "No Viveiro Mangue, o analista vai estruturar a rotina mensal de caça a ameaças sobre os logs já indexados. Quais DUAS práticas fazem parte de um hunting bem conduzido? (Selecione DUAS opções.)",
        "explanation": "O hunting começa com hipótese e termina em evidência: boletins de intelligence e lacunas de cobertura alimentam a pergunta, e a query sobre logs indexados responde. Quando a busca tem valor recorrente, ela vira saved view compartilhada com o time. Repetir o que as rules já arquivaram ignora o objetivo de achar o invisível, e o histórico é justamente a matéria prima da caça.",
        "topic": "Práticas de threat hunting",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Formular uma hipótese refutável a partir de boletins de intelligence ou de lacunas vistas no MITRE ATT&CK.",
                true
            ],
            [
                "Salvar a query validada como saved view para repetir a caçada e compartilhar o filtro com o time.",
                true
            ],
            [
                "Restringir a busca aos signals que as regras já arquivaram, para não duplicar o trabalho da detecção.",
                false
            ],
            [
                "Criar uma regra de produção nova para cada hipótese levantada, sem qualquer validação prévia com queries exploratórias.",
                false
            ],
            [
                "Monitorar apenas os eventos em tempo real, descartando o histórico indexado como material envelhecido.",
                false
            ]
        ]
    },
    {
        "statement": "No Baru Alimentos, o plantão inicia o turno com a fila cheia de signals de gravidades diferentes e tempo limitado. Qual princípio organiza uma triage saudável dessa fila?",
        "explanation": "A fila saudável prioriza por gravidade: crítico e alto nunca ficam enterrados atrás de ruído. O FIFO pode deixar um incidente sério esperando atrás de dezenas de avisos menores, e volume de logs ou ordem alfabética não mede risco. As saved views do plantão ajudam a enxergar os recortes certos da fila.",
        "topic": "Priorização da fila de signals",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Priorizar por gravidade, garantindo que detecções críticas não esperem atrás de ruído de baixo impacto.",
                true
            ],
            [
                "Processar por ordem de chegada, mantendo a fila estritamente FIFO do signal mais antigo para o mais novo.",
                false
            ],
            [
                "Ordenar pela quantidade de logs por signal, resolvendo primeiro as detecções com mais eventos agregados.",
                false
            ],
            [
                "Distribuir os signals em ordem alfabética de ator para dividir o trabalho igualmente entre as pessoas analistas.",
                false
            ]
        ]
    },
    {
        "statement": "No Tsunami Delivery, a liderança mapeou o ciclo de resposta a incidentes do time e quer saber onde cada peça do Cloud SIEM entra. Qual pareamento está correto?",
        "explanation": "No ciclo clássico, a regra que casa logs e gera o signal é a detecção, o explorer organiza a triage e o workflow executa o runbook na contenção e na erradicação. O case fechado com post-mortem alimenta as lições aprendidas e os dashboards acompanham a recuperação. Os outros pareamentos trocam as fases das peças.",
        "topic": "Fases da resposta a incidentes",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "A regra gera o signal na detecção, e o workflow executa o runbook na contenção do incidente.",
                true
            ],
            [
                "O dashboard de métricas substitui a detecção, e a regra atua somente nas lições aprendidas do ciclo.",
                false
            ],
            [
                "O case abre na preparação do ciclo, e o Signal Explorer cuida da erradicação dos artefatos maliciosos.",
                false
            ],
            [
                "O workflow dispara na preparação, e a triage da fila acontece apenas na recuperação do ambiente.",
                false
            ]
        ]
    },
    {
        "statement": "No Grupo Ubá, o dashboard executivo precisa mostrar quanto tempo a operação leva para detectar, assumir e resolver cada ameaça. Quais métricas de signal alimentam esse painel?",
        "explanation": "Os tempos vivem nas métricas por signal: detectar vai da ocorrência ao signal, assumir do signal até a pessoa analista e resolver até o arquivamento, com MTTD e MTTR como médias do período. Ingestão e custo são operação de logs, latência é aplicativo e hosts são infraestrutura. O painel executivo de segurança parte dos tempos do signal.",
        "topic": "Métricas de tempo dos signals",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "time_to_detect, time_to_acknowledge e time_to_resolve, os tempos medidos por signal na operação.",
                true
            ],
            [
                "A contagem de logs ingeridos por serviço e o custo estimado de ingestão do período apresentado.",
                false
            ],
            [
                "A latência p95 dos endpoints públicos e a taxa de erro das APIs do aplicativo de vendas do grupo.",
                false
            ],
            [
                "O número de hosts com Agent instalado e a versão média do Agent em cada conta AWS do grupo.",
                false
            ]
        ]
    },
    {
        "statement": "Na Paguê Fintech, o time vai montar o primeiro workflow de resposta e quer saber o que consegue encadear dentro dele. Quais ações um workflow do Datadog tipicamente inclui?",
        "explanation": "O catálogo de ações cobre notificações, tickets, chamadas HTTP e ações de integrações que enriquecem o contexto do evento, o suficiente pra um runbook completo. Mensagem fixa é só um pedaço, reescrever logs retroativamente não existe e instalar Agent não é ação de resposta. O encadeamento dessas ações é o que caracteriza o SOAR.",
        "topic": "Ações de workflow",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Notificar canais, criar tickets, chamar APIs externas por HTTP e enriquecer com contexto.",
                true
            ],
            [
                "Apenas enviar mensagens de texto fixas para o e-mail do plantão de segurança, sem nenhuma integração.",
                false
            ],
            [
                "Reescrever retroativamente os logs do incidente para padronizar a evidência enviada à auditoria externa.",
                false
            ],
            [
                "Instalar Agents novos nos hosts afetados e promover a versão dos pacotes internos de observabilidade.",
                false
            ]
        ]
    },
    {
        "statement": "Na Clínica Vértice, o time discute o que automatizar na resposta, já que desabilitar um usuário ou revogar uma chave é ação de alto impacto. Qual critério guia essa decisão com segurança?",
        "explanation": "A regra prática do SOAR: o que é repetido e compreendido vira workflow, e a decisão de impacto alto continua com a pessoa humana, com a ação disruptiva condicionada a execução manual. Automatizar decisões remove o julgamento necessário e manter tudo manual desperdiça o instrumento. O gatilho manual concilia velocidade e controle.",
        "topic": "Critério de automação e aprovação",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Resposta repetida e bem entendida vai para o workflow, com a ação disruptiva sob gatilho manual.",
                true
            ],
            [
                "Automatizar tudo o que for técnico, incluindo as decisões de impacto, para eliminar o fator humano.",
                false
            ],
            [
                "Manter todas as respostas manuais, porque qualquer automação é proibida em ambiente de saúde.",
                false
            ],
            [
                "Automatizar apenas os relatórios de fechamento do mês, deixando contenção e erradicação fora do escopo.",
                false
            ]
        ]
    },
    {
        "statement": "Na Galeria Central, um incidente se espalhou por vários signals de contas diferentes e o analista vai abrir um case para centralizar a investigação. O que acontece com os signals ao entrarem no case?",
        "explanation": "Ao criar o case a partir dos signals, o comportamento padrão leva o estado para under review e traduz a severidade em prioridade, com timeline e responsável mantendo a fonte única da verdade. Os signals não são arquivados nem rebaixados, e o case tem efeito real na organização da investigação. No fechamento, o motivo registrado realimenta o aprendizado.",
        "topic": "Case criado a partir de signals",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Passam a under review, a severidade vira prioridade do case e a investigação ganha timeline e responsável.",
                true
            ],
            [
                "São arquivados automaticamente, porque o case assume o lugar dos signals no histórico permanente da organização.",
                false
            ],
            [
                "Têm a gravidade rebaixada para o mínimo, já que o caso concentra o risco em um único registro aberto.",
                false
            ],
            [
                "Continuam em Open, pois o case é apenas um comentário agregador sem qualquer efeito sobre a fila do dia.",
                false
            ]
        ]
    },
    {
        "statement": "No Estaleiro Pontal, o incidente foi contido e a diretoria quer garantia de que a operação aprende com o ocorrido. O que sustenta a fase de lições aprendidas no Cloud SIEM?",
        "explanation": "O aprendizado mora no fechamento: o motivo do caso e o post-mortem viram ajuste concreto, com regras tunadas e suppressions documentadas para o padrão benigno. Retenção não é resposta, contratação não muda o processo e reverter ajustes joga fora a melhoria conquistada no incidente.",
        "topic": "Lições aprendidas",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "O case fechado com motivo, o post-mortem documentado e o tuning de regras com as suppressions geradas.",
                true
            ],
            [
                "O aumento automático da retenção dos indexes de logs, preservando por mais tempo os eventos do caso.",
                false
            ],
            [
                "A contratação de mais pessoas analistas para o próximo plantão, diluindo o volume de signals por pessoa.",
                false
            ],
            [
                "A troca das regras custom por versões anteriores estáveis, revertendo os ajustes feitos sob pressão.",
                false
            ]
        ]
    },
    {
        "statement": "Na Editora Letra Viva, o time revisou automação e colaboração antes de expandir o uso do SOAR. Quais DUAS afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "Workflows podem começar por agendamento recorrente, útil pra varreduras e relatórios, e também por execução manual a partir do signal aberto, que carrega o contexto do evento e mantém o humano no circuito pra ação de alto impacto. Não exigem Agent do Datadog na conta AWS, não dependem de case aberto antes de executar e o Case Management não substitui o Signal Explorer como fila de triage.",
        "topic": "Workflows e cases",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Um workflow pode começar por agendamento recorrente, útil para varreduras e relatórios periódicos.",
                true
            ],
            [
                "Um workflow pode ser iniciado manualmente a partir do signal aberto, com o contexto do evento.",
                true
            ],
            [
                "Workflows só executam com um Agent do Datadog instalado dentro da conta AWS envolvida no evento.",
                false
            ],
            [
                "Todo workflow precisa de um case aberto antes de executar qualquer ação de contenção da editora.",
                false
            ],
            [
                "O Case Management substitui o Signal Explorer como fila oficial da triage diária do plantão de segurança.",
                false
            ]
        ]
    },
    {
        "statement": "Na Marina Jangada, o time vai cobrir uma fonte nova de segurança e ouviu falar do content pack como atalho. O que é um content pack no contexto do Cloud SIEM?",
        "explanation": "O pack empacota conteúdo de segurança para uma integração: detection rules, dashboards e até pipelines que já conversam entre si. Ele não substitui a coleta, não é index nem serviço de plantão. O efeito prático é começar coberto em vez de montar a cobertura peça por peça.",
        "topic": "Conceito de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Um pacote pronto de conteúdo de segurança para uma integração, com componentes desenhados para trabalhar juntos.",
                true
            ],
            [
                "Uma integração que substitui a coleta de logs e passa a gravar os próprios eventos dentro da conta AWS.",
                false
            ],
            [
                "Um index de logs dedicado, com retenção ampliada e filtros exclusivos para a fonte correspondente do pack.",
                false
            ],
            [
                "Um serviço gerenciado de resposta que assume o plantão de segurança da marina durante todos os turnos da operação.",
                false
            ]
        ]
    },
    {
        "statement": "Na Arome Perfumaria, o content pack da integração foi ativado e o time quer entender o que muda na organização. Qual é o efeito esperado dessa ativação?",
        "explanation": "Ativar o pack adiciona o conteúdo gerenciado à organização, conectado aos dados que a integração traz, e o material próprio do time segue intacto. Não há substituição de regras custom nem reprocessamento de histórico. Os ajustes locais continuam possíveis, inclusive clonando dashboards para derivar versões próprias.",
        "topic": "Efeito da ativação de um pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Rules e dashboards passam a existir na org, ligados aos dados da integração, sem apagar o conteúdo do time.",
                true
            ],
            [
                "As regras custom do time são substituídas pelas versões do pack para evitar conflitos de detecção.",
                false
            ],
            [
                "Os logs históricos da organização são reprocessados e realocados para o index automático criado pelo próprio pack.",
                false
            ],
            [
                "A organização passa a exigir aprovação do fabricante para qualquer ajuste local nos dashboards instalados.",
                false
            ]
        ]
    },
    {
        "statement": "Na Marcenaria Âmbar, o content pack foi ativado ontem, mas nenhum signal apareceu desde então. A equipe garante que o pack está instalado. O que explica o silêncio?",
        "explanation": "A equação é direta: ingestão indexada gera detecção. O pack é um consumidor refinado dos logs, então sem a fonte ingerida, indexada e normalizada as regras ficam em silêncio. Não existe carência, liberação manual de dashboard nem homologação por suporte. Resolvida a ingestão, o conteúdo passa a ter matéria prima.",
        "topic": "Dependência de ingestão do pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "O pack consome logs da fonte, e sem a ingestão indexada e normalizada dessa fonte nada dispara.",
                true
            ],
            [
                "O pack entra em período de carência silenciosa de trinta dias corridos antes de liberar as regras internas.",
                false
            ],
            [
                "Os dashboards do pack precisam ser abertos manualmente toda manhã para liberar as detecções do dia.",
                false
            ],
            [
                "As regras do pack aguardam validação do suporte do Datadog, que aprova cada cliente antes do uso.",
                false
            ]
        ]
    },
    {
        "statement": "No Horto Verde, o time vai escolher os próximos packs no catálogo do Datadog. Quais DUAS afirmações sobre content packs estão corretas? (Selecione DUAS opções.)",
        "explanation": "O catálogo organiza os packs por categoria de fonte e os dashboards instalados podem ser clonados e adaptados sem tocar no original. O pack não instala Agent, não mexe nas regras custom e não altera a retenção dos indexes. Essas fronteiras evitam expectativas erradas na adoção do conteúdo.",
        "topic": "Catálogo e componentes de packs",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "O catálogo agrupa os packs por categoria de fonte, como Authentication e Cloud Audit, facilitando a busca.",
                true
            ],
            [
                "Dashboards de pack servem de base para derivações: o time clona, ajusta as queries e publica a versão própria.",
                true
            ],
            [
                "Cada pack instala um Agent dedicado junto à fonte para coletar e reter os eventos localmente no próprio ambiente.",
                false
            ],
            [
                "Ativar dois packs parecidos apaga as regras custom da organização para eliminar detecções duplicadas.",
                false
            ],
            [
                "Todo pack amplia automaticamente a retenção dos indexes de logs da organização que o ativou no catálogo.",
                false
            ]
        ]
    },
    {
        "statement": "No Recife Navegantes, o pack de segurança está ativo há um mês e o time definiu o ritual de acompanhamento. Como se reconhece um pack saudável na prática?",
        "explanation": "A saúde do pack se observa pelos efeitos, componente a componente: a regra dispara quando existe atividade suspeita e fica em silêncio quando não existe, e o dashboard mostra dados recentes. Silêncio total e widgets vazios indicam problema na ingestão, e custo crescente não mede saúde. O ritual acompanha exatamente esses sinais.",
        "topic": "Saúde de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Regras ativas disparando quando existe atividade suspeita na fonte e dashboards populando com dados recentes.",
                true
            ],
            [
                "Silêncio absoluto de signals desde a ativação, sinal de que a detecção está estável e o ambiente limpo.",
                false
            ],
            [
                "Widgets dos dashboards vazios, comportamento normal enquanto a integração não completa o primeiro trimestre.",
                false
            ],
            [
                "Custo de ingestão crescente ao longo das semanas, prova de que a fonte envia cada vez mais eventos à plataforma.",
                false
            ]
        ]
    },
    {
        "statement": "Na Tecelagem Kariri, novas pessoas analistas entram no SOC a cada trimestre e o time sente a curva de aprendizado travar a triage. O que caracteriza um enablement bem construído nessa fase?",
        "explanation": "Enablement é rotina, não evento: o runbook por tipo de signal orienta a decisão, o pareamento transfere critério e a revisão dos arquivamentos cria o feedback que melhora o time. Vídeo único não acompanha, certificação sozinha não ensina a fila da casa e liberação total é risco, não aprendizado. O resultado se mede na qualidade da triage.",
        "topic": "Enablement contínuo",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Programa contínuo com runbooks por tipo de signal, pareamento com analistas experientes e revisão dos arquivamentos.",
                true
            ],
            [
                "Um vídeo único de duas horas gravado na implantação, enviado por e-mail a cada nova contratação do time.",
                false
            ],
            [
                "Apenas a certificação externa do fabricante, exigida como pré-requisito para acessar a fila de signals.",
                false
            ],
            [
                "Liberação de permissões administrativas totais já no primeiro dia, para que o novato aprenda explorando o produto sozinho.",
                false
            ]
        ]
    },
    {
        "statement": "No Atlas Couro, seis meses de operação deixaram um histórico grande de signals arquivados com motivo registrado. Qual uso desse histórico caracteriza a melhoria contínua correta?",
        "explanation": "O motivo do arquivamento é dado: agrupado por regra, revela a taxa de falso positivo e aponta onde o tuning entrega mais ganho. Volume de signals não é sucesso, elevar gravidade multiplica o ruído e reverter ajustes joga fora o aprendizado. O ciclo de melhoria parte dessa leitura do histórico.",
        "topic": "Feedback dos arquivamentos",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Analisar os motivos de arquivamento para medir falsos positivos e priorizar o tuning das regras responsáveis.",
                true
            ],
            [
                "Contar o total de signals gerados no período como indicador de sucesso da detecção diária do time.",
                false
            ],
            [
                "Elevar a gravidade das regras que mais arquivaram no período, para forçar o plantão a olhar o dobro de detecções por turno.",
                false
            ],
            [
                "Reverter as regras ajustadas durante o período, voltando às versões originais do catálogo gerenciado.",
                false
            ]
        ]
    },
    {
        "statement": "No Mercado Bonfim, o time ativou o Cloud SIEM esperando que o produto passasse a buscar sozinho os eventos das contas AWS, mas nenhum signal aparece. O que o Cloud SIEM de fato faz nesse cenário?",
        "explanation": "O Cloud SIEM é a camada de detecção: aplica detection rules sobre logs que já chegaram ao Datadog pela integração AWS ou pelo Amazon Data Firehose e estão indexados. Sem coleta e indexação prévias não há matéria-prima, e por isso nenhum signal nasce. Ele não instala agentes nas contas nem substitui a integração existente. O caminho para resolver é corrigir a ingestão, não reconfigurar o SIEM.",
        "topic": "Papel do Cloud SIEM na coleta",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Avalia os logs que já foram coletados e indexados no Datadog, sem ser o responsável pela coleta.",
                true
            ],
            [
                "Instala um agente em cada conta AWS da empresa para capturar os eventos de segurança na própria origem.",
                false
            ],
            [
                "Roda um job periódico dentro da AWS para copiar os arquivos de log armazenados nos buckets da conta.",
                false
            ],
            [
                "Substitui a integração AWS e passa a gerar findings próprios direto na console do provedor de nuvem.",
                false
            ]
        ]
    },
    {
        "statement": "A Saborear Alimentos opera mais de vinte contas AWS, uma por fábrica e centro de distribuição, cada uma com o próprio CloudTrail. Como o Cloud SIEM apoia a detecção nesse arranjo?",
        "explanation": "A detecção se apoia na centralização: os eventos das várias contas podem fluir para a mesma organização do Datadog, onde uma única rule cobre todas e gera signals correlacionados. Não é preciso espelhar contas na AWS nem abrir uma organização Datadog por conta, o que fragmentaria a visão. Consultar APIs na hora da investigação, sem ingestão, não sustenta detection rules sobre logs indexados.",
        "topic": "Arquitetura multi-conta",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Centraliza os eventos das várias contas em uma organização Datadog, onde rules únicas geram signals correlacionados.",
                true
            ],
            [
                "Exige uma organização Datadog separada para cada conta AWS da empresa, com detecção independente e sem visão consolidada.",
                false
            ],
            [
                "Depende de espelhar todos os eventos em uma única conta AWS antes de qualquer ingestão de log no Datadog.",
                false
            ],
            [
                "Consulta as APIs de cada conta AWS somente no momento da investigação, sem ingerir nem indexar qualquer log.",
                false
            ]
        ]
    },
    {
        "statement": "O Palco Streaming recebeu picos de requisições suspeitas contra a API de vídeo, e o time quer examinar método, URL e código de resposta de cada chamada recebida pelos balanceadores. Qual fonte AWS fornece esse detalhe quando ingerida no Datadog?",
        "explanation": "Os access logs do ELB registram as requisições HTTP processadas pelos balanceadores, com método, URL e código de resposta, exatamente o recorte pedido. O CloudTrail cobre a camada de gerenciamento com identidade de quem chamou a API. VPC Flow Logs mostram fluxos de rede sem a semântica HTTP, e Route 53 resolver logs mostram consultas de DNS.",
        "topic": "ELB access logs no troubleshooting",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os access logs do ELB, que registram as requisições HTTP processadas pelos balanceadores da conta.",
                true
            ],
            [
                "O CloudTrail, que registra as chamadas de API de gerenciamento com a identidade e o IP de quem chamou.",
                false
            ],
            [
                "Os VPC Flow Logs, que registram os fluxos de rede aceitos e rejeitados nas interfaces das instâncias.",
                false
            ],
            [
                "Os Route 53 resolver logs, que mostram as consultas de DNS feitas pelos recursos internos da conta.",
                false
            ]
        ]
    },
    {
        "statement": "A Tecelagem São Vito está documentando o desenho de ingestão do Cloud SIEM para o comitê de arquitetura. Quais DUAS afirmações descrevem corretamente esse fluxo? (Selecione DUAS opções.)",
        "explanation": "Os pipelines de normalização padronizam campos de fontes diferentes, como CloudTrail e provedores de identidade, antes de os logs irem para o index. As detection rules só entram em cena depois, avaliando eventos já normalizados e indexados. A normalização OCSF é papel do Datadog, não de algo rodando dentro da conta AWS, e o Firehose com Datadog Destination dispensa manter um forwarder próprio.",
        "topic": "Fluxo de ingestão e normalização",
        "domain": "Cloud SIEM Fundamentals for AWS",
        "options": [
            [
                "Os pipelines de normalização padronizam campos de fontes diferentes antes de os logs irem para o index.",
                true
            ],
            [
                "As detection rules avaliam os eventos depois de normalizados e disponíveis no index de logs do Datadog.",
                true
            ],
            [
                "A normalização no padrão OCSF acontece dentro da conta AWS, antes de qualquer dado deixar o ambiente.",
                false
            ],
            [
                "As detection rules avaliam os eventos ainda em trânsito, antes da indexação, para reduzir a latência de detecção.",
                false
            ],
            [
                "A coleta via Amazon Data Firehose exige sempre uma função Lambda de forwarder rodando na conta do cliente.",
                false
            ]
        ]
    },
    {
        "statement": "A Vinícola Pedra Alta criou uma rule custom para uso de chaves IAM fora do horário comercial, mas ela gera um signal por evento e o plantão se perde na fila. Qual configuração da rule resolve o problema?",
        "explanation": "O agrupamento define como a rule agrega os eventos que casam com a query: agrupar por um atributo como a identidade do usuário faz os eventos repetidos virarem um único signal por entidade. Elevar a severidade muda a classificação, não a quantidade de signals. Reduzir a janela esconde eventos espaçados, e a preview é ferramenta de validação, não parte da execução.",
        "topic": "Agrupamento de detection rules",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Definir o agrupamento por um atributo comum, como a identidade do usuário, unindo eventos em um signal.",
                true
            ],
            [
                "Elevar a severidade do caso para CRITICAL, fazendo com que eventos repetidos sejam somados em um único signal.",
                false
            ],
            [
                "Reduzir a janela de tempo da consulta, para que menos eventos sejam avaliados em cada execução da rule.",
                false
            ],
            [
                "Desativar a simulação de logs reais, evitando que cada evento exibido vire um signal distinto.",
                false
            ]
        ]
    },
    {
        "statement": "A Caravela Sistemas mantém um ERP próprio cujo log de auditoria já chega ao Datadog como log indexado, e o time quer detectar tentativas repetidas de login falho nesse produto. O que permite essa detecção no Cloud SIEM?",
        "explanation": "O Cloud SIEM avalia qualquer log indexado, não só fontes nativas da AWS, então uma rule custom sobre o log do ERP resolve: a query filtra os logins falhos, os cases definem a severidade e o agrupamento une as tentativas por usuário. Nenhuma integração exclusiva é exigida. Métricas não são a base dessas rules, e content pack é conveniência, não pré-requisito.",
        "topic": "Detecção sobre logs de aplicação",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Uma rule custom com query sobre o log do ERP indexado, cases de severidade e agrupamento por usuário.",
                true
            ],
            [
                "Uma integração exclusiva do ERP, obrigatória porque o SIEM só aceita as fontes nativas da AWS.",
                false
            ],
            [
                "A conversão do log do ERP em métricas custom, já que rules de segurança avaliam apenas métricas e nunca logs.",
                false
            ],
            [
                "Um content pack específico do ERP, sem o qual nenhum log de aplicação consegue entrar em detection rules.",
                false
            ]
        ]
    },
    {
        "statement": "Na Mineração Serro Azul, as tentativas de força bruta chegam espaçadas ao longo de vinte minutos, e a rule atual não dispara porque cada avaliação enxerga um recorte curto demais. O que ajustar?",
        "explanation": "A rule soma os eventos que casam com a query dentro de uma janela de tempo configurada; se as tentativas se espalham por vinte minutos e a janela é curta, o limiar nunca é atingido. Ampliar a janela acumula as tentativas espaçadas em uma mesma avaliação. Trocar severidade muda a classificação e não a agregação, e misturar fontes sem relação só dilui o sinal.",
        "topic": "Janela de tempo da rule",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Ampliar a janela de tempo que a consulta abrange, somando tentativas espaçadas em uma mesma avaliação.",
                true
            ],
            [
                "Reduzir ainda mais a janela de tempo da consulta, concentrando as tentativas em execuções menores da rule.",
                false
            ],
            [
                "Trocar a severidade do caso de INFO para CRITICAL, acelerando a avaliação dos logs pela detection rule.",
                false
            ],
            [
                "Adicionar fontes de log sem relação à query, diluindo as tentativas entre eventos de outros serviços.",
                false
            ]
        ]
    },
    {
        "statement": "No Táxi Aéreo Asa Branca, uma analista confirmou credenciais comprometidas de um usuário e precisa levantar rápido todos os signals abertos ligados a esse ator. Qual recurso apoia esse passo da investigação?",
        "explanation": "O Signal Explorer é a superfície de triagem e investigação: filtra os signals por atributos como o ator envolvido, a gravidade e o intervalo de tempo, exatamente o levantamento pedido. O catálogo de packs instala conteúdo, não consolida signals. Pipelines agem na ingestão e não reprocessam por ator, e dashboards visualizam séries sem serem o caminho de investigação.",
        "topic": "Signal Explorer",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "O Signal Explorer com filtros por atributos do signal, como o ator, a gravidade e o intervalo de tempo.",
                true
            ],
            [
                "O catálogo de content packs, procurando um pack que consolide os signals gerados para um mesmo usuário.",
                false
            ],
            [
                "A lista de pipelines de normalização, reprocessando os logs do ator até gerar novos signals consolidados.",
                false
            ],
            [
                "O editor de dashboards, exigindo a criação de um painel dedicado antes de qualquer filtragem de signals.",
                false
            ]
        ]
    },
    {
        "statement": "As Mármores Ondina vão ampliar a detecção além do catálogo, e o líder listou afirmações sobre rules custom. Quais DUAS estão corretas? (Selecione DUAS opções.)",
        "explanation": "Uma rule custom combina uma query de logs com cases que definem a severidade conforme limiares e condições configurados. Antes de ir ao plantão, ela pode ser validada com uma preview sobre logs reais, mostrando o que teria disparado. Elas aceitam qualquer log indexado, convivem com o catálogo out-of-the-box em vez de substituí-lo e não exigem agente instalado na AWS.",
        "topic": "Detection rules custom",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Combinam uma query de logs com cases que definem a severidade conforme limiares e condições.",
                true
            ],
            [
                "Podem ser validadas com um historical job sobre logs reais antes de ativar em produção.",
                true
            ],
            [
                "Funcionam apenas com as fontes listadas no catálogo out-of-the-box, bloqueando logs de aplicações próprias.",
                false
            ],
            [
                "Substituem automaticamente as rules out-of-the-box quando passam a cobrir o mesmo evento de segurança.",
                false
            ],
            [
                "Exigem um agente do Datadog instalado em cada região da AWS para executar a query dentro do ambiente.",
                false
            ]
        ]
    },
    {
        "statement": "O Instituto Raízes tem as contas de produção e de sandbox na mesma organização Datadog, e a rule de console login dispara sem parar por causa do time de testes. Como restringir a detecção ao ambiente relevante?",
        "explanation": "Incluir na query da rule um filtro pela tag de ambiente limita a avaliação aos logs de produção, que é o recorte que interessa ao plantão. Criar uma organização só para o sandbox duplica rules e fragmenta a visão. Reduzir a severidade mantém o ruído nos dois ambientes, e desativar a coleta do sandbox abre mão de visibilidade para resolver um problema de escopo.",
        "topic": "Escopo por tags na query",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Incluir na query da rule um filtro pela tag de ambiente, limitando a avaliação aos logs de produção.",
                true
            ],
            [
                "Criar uma organização Datadog só para o sandbox, duplicando todas as rules nos dois ambientes.",
                false
            ],
            [
                "Reduzir a severidade do caso do sandbox para INFO, mantendo a avaliação e o ruído nos dois ambientes.",
                false
            ],
            [
                "Desativar a coleta de logs do sandbox na integração AWS, abrindo mão de qualquer visibilidade dos testes.",
                false
            ]
        ]
    },
    {
        "statement": "No Laboratório Ponta Clara, uma analista recebeu um signal de exclusão suspeita de trail de auditoria e quer entender a detecção sem sair da tela do signal. O que ela encontra no próprio signal?",
        "explanation": "O signal carrega os logs que originaram a detecção e a query da rule que casou, além de atributos como gravidade e a entidade envolvida, dando contexto para investigar no próprio painel. Ele não aplica correção nem rollback na AWS, porque é registro de detecção, não de remediação. Também não produz relatório final de incidente, que é trabalho do analista no processo de resposta.",
        "topic": "Investigação do signal",
        "domain": "Security Monitoring and Threat Detection",
        "options": [
            [
                "Os logs que originaram a detecção e a query da rule, além de atributos como gravidade e entidade envolvida.",
                true
            ],
            [
                "Somente o nome da rule e a data do evento, exigindo exportar os logs brutos para uma ferramenta externa de análise.",
                false
            ],
            [
                "A correção automática da configuração na AWS, com o rollback do evento aplicado pelo próprio signal.",
                false
            ],
            [
                "Um relatório final de incidente com causa raiz e responsáveis já preenchidos pelo time de segurança.",
                false
            ]
        ]
    },
    {
        "statement": "As Lojas Volt querem que o canal do plantão no Slack seja avisado sempre que um signal CRITICAL nascer, sem depender de alguém olhar o console. O que configurar no Datadog?",
        "explanation": "A própria detection rule envia notificações quando gera um signal, com destino configurável para canais como Slack e e-mail, o que atende o aviso automático. Dashboard dedicado é passivo e depende de alguém olhar. Query salva de hunting é execução manual por turno, e filtro de index controla o que é indexado, não quem é avisado.",
        "topic": "Notificações de detection rules",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "A notificação na própria detection rule, enviando mensagens ao canal configurado quando o signal nasce.",
                true
            ],
            [
                "Um dashboard dedicado aos signals críticos, atualizado em tempo real para o plantão acompanhar o console.",
                false
            ],
            [
                "Uma query salva de threat hunting, executada manualmente pelo plantonista no início de cada turno.",
                false
            ],
            [
                "Um filtro de index de logs, garantindo que apenas os eventos críticos sejam indexados e avisados.",
                false
            ]
        ]
    },
    {
        "statement": "Na Rapidinho Entregas, o runbook de resposta a credenciais comprometidas já existe como workflow, e o time quer executá-lo sob demanda em signals já abertos, além do gatilho automático. Como o Datadog apoia isso?",
        "explanation": "Workflows aceitam tanto gatilhos automáticos quanto execução manual, e rodar a partir de um signal aberto passa o contexto dele como entrada do runbook. Não é preciso reescrever o workflow por signal, e nada precisa sair do Datadog, já que a execução fica registrada com o histórico dos passos. A opção manual complementa a automática no ritmo do analista.",
        "topic": "Datadog Workflows",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "O workflow aceita execução manual a partir do signal aberto, recebendo o contexto dele como entrada.",
                true
            ],
            [
                "O workflow roda somente quando disparado automaticamente, sem qualquer opção de execução sob demanda.",
                false
            ],
            [
                "A execução manual exige reescrever o workflow do zero para cada signal aberto no explorador.",
                false
            ],
            [
                "O runbook precisa ser executado fora do Datadog, porque workflows não aceitam o contexto de signals.",
                false
            ]
        ]
    },
    {
        "statement": "A Vigilância Atalaia quer que, diante de um signal de chave de acesso exposta, a resposta automatizada desabilite a chave na AWS antes de notificar o time. O que montar no Datadog Workflows?",
        "explanation": "O workflow orquestra ações em sequência: um passo chama a API da AWS para desabilitar a chave e o seguinte notifica o plantão, fechando a contenção automatizada. Monitor de métricas só alerta sobre limiares, não contém. Dashboard com lista de chaves é revisão manual, e um case registra a investigação sem executar nenhuma ação na infraestrutura.",
        "topic": "Automação de contenção",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Um passo que chama a API da AWS para desabilitar a chave, seguido de um passo de notificação ao plantão.",
                true
            ],
            [
                "Um monitor de métricas que alerta quando o número de chaves expostas cruza um limiar configurado.",
                false
            ],
            [
                "Um dashboard com a lista de chaves ativas da conta, revisado manualmente pelo time antes de qualquer contenção.",
                false
            ],
            [
                "Um case no Case Management listando as chaves afetadas, sem nenhum passo que execute a contenção.",
                false
            ]
        ]
    },
    {
        "statement": "Na CasaMatriz Decoração, um único incidente gerou cinco signals relacionados, e a investigação vai atravessar vários dias com mais de um analista envolvido. Como organizar essa investigação no Datadog?",
        "explanation": "O Case Management consolida signals relacionados de um mesmo incidente em um case, com responsável, status, comentários e histórico até o encerramento, mesmo com vários analistas. Arquivar os signals um a um perde o vínculo entre eles e o histórico compartilhado. Dashboards não são registro de investigação, e criar rules novas só multiplica notificações.",
        "topic": "Case Management",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Um case que reúne os signals relacionados, com responsável, comentários e status até o encerramento.",
                true
            ],
            [
                "Cinco signals arquivados individualmente, sem vínculo entre si nem histórico compartilhado de análise.",
                false
            ],
            [
                "Um dashboard por signal, com cada analista anotando os achados nos widgets do próprio painel criado.",
                false
            ],
            [
                "Uma rule nova para cada signal, para que cada detecção gere a sua própria notificação de andamento.",
                false
            ]
        ]
    },
    {
        "statement": "A Âncora Seguros está desenhando a resposta automatizada sobre o Cloud SIEM. Quais DUAS afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "Workflows podem ser disparados automaticamente quando uma detection rule gera um signal, e cada execução fica registrada, permitindo auditar o que foi automatizado em cada incidente. A triagem humana continua necessária, porque a automação executa passos definidos e não substitui o julgamento do analista. Workflows também vão além de notificar, com ações e chamadas externas, e case não é pré-requisito de notificação.",
        "topic": "Automação de resposta",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Workflows podem ser disparados automaticamente quando uma detection rule gera um novo signal.",
                true
            ],
            [
                "Cada execução de workflow fica registrada, permitindo auditar o que foi automatizado em cada incidente.",
                true
            ],
            [
                "A automação de resposta elimina a necessidade de qualquer triagem humana em todos os signals do ambiente.",
                false
            ],
            [
                "Workflows só conseguem enviar notificações, sem ações de contenção nem consultas a sistemas externos.",
                false
            ],
            [
                "Todo signal precisa obrigatoriamente virar um case antes de qualquer notificação ao time de plantão.",
                false
            ]
        ]
    },
    {
        "statement": "A Faculdade Ápice vai apresentar ao conselho a evolução trimestral do tempo de detecção e de resposta, junto com o volume de signals por gravidade. Como montar esse acompanhamento no Datadog?",
        "explanation": "Dashboards de segurança sustentam esse acompanhamento contínuo, com MTTD e MTTR ao longo do tempo e o volume de signals por gravidade para a visão de liderança. Planilha manual depende de disciplina e erro de digitação, query ad hoc na véspera perde a série histórica, e não existe pack de relatórios gerado por apresentação para essa necessidade.",
        "topic": "Dashboards de segurança",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Um dashboard de segurança com MTTD e MTTR ao longo do tempo e o volume de signals por gravidade.",
                true
            ],
            [
                "Um relatório manual em planilha, preenchido pelo plantonista ao final de cada semana de operação do SOC.",
                false
            ],
            [
                "Uma query ad hoc no Log Explorer, executada apenas na véspera de cada reunião trimestral do conselho.",
                false
            ],
            [
                "Um content pack de relatórios executivos, ativado somente para gerar os números da apresentação.",
                false
            ]
        ]
    },
    {
        "statement": "Na operadora VerdeVida, todo incidente de segurança confirmado precisa existir como ticket no sistema de ITSM da empresa. Como o Datadog apoia essa exigência na prática?",
        "explanation": "Um workflow pode criar o ticket no ITSM quando o signal é confirmado, usando integrações disponíveis ou uma chamada HTTP ao sistema da operadora, com o número e o responsável registrados na execução. Dashboard sincronizado apenas exibe informações e não abre tickets. Regra de retenção controla vida útil de logs, e export manual por e-mail não acompanha o volume da operação.",
        "topic": "Integração com ITSM",
        "domain": "Incident Response, Dashboarding, and Automation (SOAR)",
        "options": [
            [
                "Um workflow que cria o ticket no ITSM quando o signal é confirmado, por integração nativa ou chamada HTTP.",
                true
            ],
            [
                "Um dashboard sincronizado com o ITSM, exibindo os tickets existentes ao lado dos signals abertos no console.",
                false
            ],
            [
                "Uma regra de retenção de logs que arquiva o signal no sistema de ITSM depois do encerramento do caso.",
                false
            ],
            [
                "Um export manual do signal em JSON, enviado por e-mail à equipe do ITSM para cadastro no sistema deles.",
                false
            ]
        ]
    },
    {
        "statement": "A Cooperativa Campo Rico ouviu falar de um content pack com detecções e dashboards prontos para AWS e quer saber exatamente o que vai receber antes de ativar. O que o catálogo mostra nessa avaliação?",
        "explanation": "A página do pack no catálogo lista os componentes incluídos, como dashboards e rules, junto dos requisitos de configuração da integração, permitindo avaliar a aderência antes de ativar. O conteúdo é visível previamente, não é revelado só depois. As queries não exigem compilação pelo time, e não há ambiente de simulação com ataques sobre a conta real.",
        "topic": "Avaliação de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Os componentes incluídos no pack, como dashboards e rules, e os requisitos de configuração da integração.",
                true
            ],
            [
                "Somente o nome do pack e o preço estimado, com o conteúdo revelado apenas depois da ativação na organização.",
                false
            ],
            [
                "O código fonte completo das queries, que precisa ser revisado e compilado pelo time antes do primeiro uso.",
                false
            ],
            [
                "Um ambiente de simulação com ataques sintéticos executados sobre a conta AWS real da cooperativa.",
                false
            ]
        ]
    },
    {
        "statement": "O Expresso Litoral ativou o content pack da integração AWS e se perguntou quem vai manter aquelas detecções ao longo do tempo. O que significa o conteúdo do pack ser gerenciado pelo Datadog?",
        "explanation": "O conteúdo padrão do pack é mantido pelo Datadog como linha de base, e o time concentra esforço nos ajustes de contexto local e nas rules próprias. O conteúdo não fica congelado nem é repassado para a AWS manter. Tampouco exige consultoria para evoluir, porque a manutenção faz parte do modelo de conteúdo gerenciado do catálogo.",
        "topic": "Conteúdo gerenciado do pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "O Datadog mantém o conteúdo padrão do pack, e o time foca nos ajustes locais e nas rules próprias.",
                true
            ],
            [
                "O time assume a manutenção integral das queries do pack, que deixam de receber qualquer atualização.",
                false
            ],
            [
                "O conteúdo fica congelado na ativação, e novas detecções exigem contratar um serviço de consultoria.",
                false
            ],
            [
                "A manutenção passa a ser da AWS, que escreveria as rules do SIEM do cliente dentro do catálogo.",
                false
            ]
        ]
    },
    {
        "statement": "O Estúdio Miragem ativou um content pack, e o dashboard incluído cobre boa parte da operação, mas a líder quer painéis com a identidade e os KPIs do estúdio. Qual é a prática recomendada?",
        "explanation": "Usar o dashboard do pack como base e trabalhar sobre uma cópia adapta o painel ao contexto local preservando o original como referência. Reconstruir tudo do zero desperdiça conteúdo pronto. Editar o dashboard original em produção mistura mudanças locais no conteúdo vindo do pack, e descartar os painéis deixa buraco na operação até o próximo incidente.",
        "topic": "Dashboards do content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Usar o dashboard do pack como base, duplicando e adaptando a cópia ao contexto e aos KPIs do estúdio.",
                true
            ],
            [
                "Reconstruir todos os painéis do zero, ignorando o dashboard incluído para evitar qualquer herança.",
                false
            ],
            [
                "Editar o dashboard original do pack diretamente em produção, aplicando os KPIs sem gerar uma cópia.",
                false
            ],
            [
                "Descartar os dashboards do pack e manter apenas as rules, criando painéis somente quando houver incidente.",
                false
            ]
        ]
    },
    {
        "statement": "A Clínica Bem Viver mudou a política de retenção e os filtros de indexação há duas semanas e, desde então, as rules do content pack AWS pararam de gerar signals. Por onde começa a investigação?",
        "explanation": "As rules do pack consultam logs indexados, então a primeira verificação é se os logs das fontes que alimentam o pack continuam sendo ingeridos e indexados após a mudança de retenção e filtros. Sem logs no index, nenhuma rule dispara, por melhor configurada que esteja. Reinstalar o pack não devolve dados, elevar severidade não cria signal de log ausente, e o problema não está na geração de findings na AWS.",
        "topic": "Troubleshooting de content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Verificar se os logs das fontes que alimentam o pack continuam sendo ingeridos e indexados no Datadog.",
                true
            ],
            [
                "Reinstalar o content pack do zero, repetindo a ativação antes de qualquer verificação de ingestão.",
                false
            ],
            [
                "Aumentar a severidade de todos os cases do pack, forçando os signals a voltarem ao explorador.",
                false
            ],
            [
                "Abrir um chamado de suporte na AWS, tratando a falha como um problema de geração de findings no provedor.",
                false
            ]
        ]
    },
    {
        "statement": "A Academia Movimento vai adotar content packs e listou afirmações sobre o ciclo de vida deles. Quais DUAS estão corretas? (Selecione DUAS opções.)",
        "explanation": "A ativação acontece pelo catálogo de content packs, sem exigir escrever código ou queries próprias, e a saúde do pack depende da ingestão contínua das fontes subjacentes que alimentam os componentes. Packs convivem com rules custom da organização, a ativação acrescenta conteúdo em vez de substituir o existente, e o acompanhamento operacional é papel compartilhado, não exclusivo do Datadog.",
        "topic": "Ciclo de vida do content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "A ativação acontece pelo catálogo de content packs, sem exigir escrever código próprio.",
                true
            ],
            [
                "A saúde do pack depende da ingestão contínua das fontes subjacentes que alimentam os componentes.",
                true
            ],
            [
                "Depois de ativado, o pack não pode conviver com rules custom criadas pela própria organização.",
                false
            ],
            [
                "A ativação de um pack substitui todo o conteúdo existente da organização, incluindo dashboards locais.",
                false
            ],
            [
                "O acompanhamento operacional do pack é responsabilidade exclusiva do Datadog, sem nenhum papel do cliente.",
                false
            ]
        ]
    },
    {
        "statement": "Os Móveis Tremembé ativaram o content pack da AWS, mas várias rules disparam para serviços que a empresa nem usa, gerando ruído no plantão. Qual é o ajuste adequado?",
        "explanation": "As rules podem ser desativadas individualmente, então o time mantém ativas as que cobrem serviços realmente usados e desliga as demais, cortando o ruído sem perder cobertura relevante. O pack não exige uso integral nem bloqueia desativações. Recriar rules desnecessárias como custom só adiciona trabalho, e ignorar os signals deixa a fila crescer sem tratamento.",
        "topic": "Rules do content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Desativar as rules do pack que não se aplicam ao ambiente, mantendo ativas as que cobrem serviços usados.",
                true
            ],
            [
                "Manter todas as rules ativas, porque o pack exigiria o uso integral e bloquearia as desativações individuais.",
                false
            ],
            [
                "Recriar manualmente cada rule desnecessária como custom, apenas para registrar o ruído esperado do ambiente.",
                false
            ],
            [
                "Ignorar os signals das rules irrelevantes, deixando a fila crescer sem qualquer alteração de configuração.",
                false
            ]
        ]
    },
    {
        "statement": "A Rede Cine Aurora ativou o content pack da AWS nesta semana, e a liderança quer saber o que confirma que o pack está gerando valor na operação. O que procurar?",
        "explanation": "O valor aparece nos componentes em uso: dashboards do pack populando com dados reais, rules ativas avaliando os logs e signals fluindo para a triagem do plantão. Não existe e-mail de certificação pós-ativação. Ausência total de signals pode indicar ingestão faltando em vez de ambiente seguro, e os logs brutos seguem disponíveis, não são substituídos pelos dashboards.",
        "topic": "Valor operacional do content pack",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Dashboards do pack populando, rules ativas avaliando os logs e signals fluindo para a triagem.",
                true
            ],
            [
                "Um e-mail de certificação do pack, emitido pelo Datadog depois da ativação completa na organização.",
                false
            ],
            [
                "A ausência total de signals desde a ativação, como prova de que o ambiente não sofre qualquer ameaça.",
                false
            ],
            [
                "O desaparecimento dos logs brutos, substituídos pelos dashboards agregados do content pack ativado.",
                false
            ]
        ]
    },
    {
        "statement": "Na Editora Papel Vento, o content pack cobre o essencial de AWS, mas o fluxo editorial proprietário tem riscos que nenhuma rule pronta conhece. Como equilibrar as duas necessidades?",
        "explanation": "O pack entrega a linha de base de AWS mantida pelo Datadog, e rules custom sobre os logs do fluxo editorial cobrem os riscos proprietários, somando camadas. Desativar o pack inteiro abre lacunas que a rule custom não alcança. Dashboard estático não detecta nada, e esperar um pack do segmento editorial adia indefinidamente a cobertura que já pode existir.",
        "topic": "Content pack e rules custom",
        "domain": "Content Pack Implementation and Usage",
        "options": [
            [
                "Manter o pack como base de cobertura e escrever rules custom para os riscos do fluxo editorial próprio.",
                true
            ],
            [
                "Desativar o pack inteiro, porque as rules custom cobririam sozinhas qualquer risco de segurança.",
                false
            ],
            [
                "Registrar os riscos editoriais em um dashboard estático, sem detecção, mantendo o pack intocado.",
                false
            ],
            [
                "Esperar um pack específico do segmento editorial, adiando a detecção dos riscos proprietários do negócio.",
                false
            ]
        ]
    },
    {
        "statement": "A Gestora Timbira mantém dezenas de rules custom editadas por analistas diferentes e quer revisão, histórico e reversão de mudanças como faz com o código. Qual prática apoia essa gestão?",
        "explanation": "Gerenciar as rules como configuração versionada via API do Datadog, com ferramentas de infraestrutura como código, traz revisão, histórico e reversão ao conteúdo de detecção. Documento compartilhado depende de disciplina manual e diverge. Congelar as rules bloqueia o tuning necessário, e comentários em signals arquivados não formam um registro de mudanças confiável.",
        "topic": "Gestão de detection rules",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Gerenciar as rules como configuração versionada via API do Datadog, com revisão e reversão de mudanças.",
                true
            ],
            [
                "Registrar as mudanças em um documento compartilhado, editado manualmente a cada ajuste de severidade.",
                false
            ],
            [
                "Congelar as rules depois da criação, proibindo qualquer ajuste para evitar divergência entre os analistas.",
                false
            ],
            [
                "Delegar o histórico ao próprio plantão, que anotaria as alterações nos comentários dos signals arquivados.",
                false
            ]
        ]
    },
    {
        "statement": "A Confecção Vale do Linho mantém rules herdadas da implantação que nunca geraram um único true positive, apenas falsos positivos recorrentes. Como tratar essas rules na melhoria contínua?",
        "explanation": "A melhoria contínua revisa cada rule pelo histórico de true e false positives e pelo contexto, desligando ou recalibrando as que não agregam valor. Preservar todas indefinidamente infla a fila sem ganho de cobertura real. Desligar em lote tudo que é antigo corta detecções que já funcionaram, e elevar severidade só transforma ruído em interrupção crítica.",
        "topic": "Cobertura versus ruído",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Reavaliar cada uma com métricas e contexto, desligando ou recalibrando as que não agregam valor.",
                true
            ],
            [
                "Preservar todas indefinidamente, porque qualquer rule ativa sempre soma cobertura relevante ao ambiente.",
                false
            ],
            [
                "Desligar em lote todas as rules antigas, incluindo as que já produziram detecções reais no passado.",
                false
            ],
            [
                "Elevar a severidade das rules, convertendo os falsos positivos em signals críticos para o plantão.",
                false
            ]
        ]
    },
    {
        "statement": "O Estúdio Rabisco quer evoluir a detecção de forma planejada, priorizando as próximas rules com base em lacunas de cobertura e no risco do negócio. Qual abordagem apoia esse planejamento?",
        "explanation": "Um roadmap trimestral guiado pelo mapeamento de lacunas contra técnicas de ataque, como as do MITRE ATT&CK, e pelo risco do negócio prioriza as próximas detecções com critério. Ordem alfabética do catálogo ignora risco, e a espera passiva por pedidos dos times cede a agenda da segurança. Ativar todo o catálogo sem avaliar aderência troca lacuna por ruído.",
        "topic": "Roadmap de cobertura de detecção",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Um roadmap trimestral guiado pelo mapeamento de lacunas contra técnicas de ataque e pelo contexto do negócio.",
                true
            ],
            [
                "A criação de rules na ordem alfabética do catálogo, garantindo equilíbrio entre os temas disponíveis.",
                false
            ],
            [
                "A espera passiva por solicitações dos times de desenvolvimento, sem qualquer iniciativa do próprio time de segurança.",
                false
            ],
            [
                "A cópia integral do catálogo out-of-the-box, ativando todas as rules sem avaliar aderência ao contexto.",
                false
            ]
        ]
    },
    {
        "statement": "A Distribuidora Girassol avalia a maturidade da operação do Cloud SIEM e listou afirmações sobre enablement e melhoria contínua. Quais DUAS estão corretas? (Selecione DUAS opções.)",
        "explanation": "Treinamento recorrente do plantão mantém a triagem consistente mesmo com rotatividade, e métricas como MTTD e MTTR orientam onde investir nas melhorias. As detection rules geram signals, mas o julgamento da triagem continua humano. Ruído e custo exigem revisão periódica de rules e ingestão, e a cobertura precisa ser revisitada conforme o negócio e as ameaças mudam.",
        "topic": "Enablement e melhoria contínua",
        "domain": "Automation and Operational Improvement",
        "options": [
            [
                "Treinamento recorrente do plantão mantém a triagem consistente mesmo com a rotatividade do time.",
                true
            ],
            [
                "Métricas de segurança, como MTTD e MTTR, orientam onde investir nas melhorias da operação.",
                true
            ],
            [
                "O enablement é dispensável, porque as detection rules executariam a triagem de forma totalmente automática.",
                false
            ],
            [
                "Ruído e custo se resolvem sozinhos com o tempo, sem revisão periódica das rules e da ingestão.",
                false
            ],
            [
                "A cobertura de detecção é definida uma única vez na implantação e não precisa ser revisitada depois.",
                false
            ]
        ]
    },
    {
        "statement": "Na Dátil Contabilidade, o CISO precisa apresentar ao conselho, todo trimestre, um panorama das ameaças que a empresa enfrentou e do risco residual por área. Qual peça do Cloud SIEM sustenta esse relatório?",
        "explanation": "O domínio de compliance e reporting cobre o rastreio de ameaças e o relatório de risco: dashboards agregando sinais por gravidade, serviço e tempo são a base do panorama trimestral pro conselho. Fila em CSV é operação manual sem agregação, o log bruto do CloudTrail não resume risco e a lista de regras desativadas não mostra o que a empresa enfrentou.",
        "topic": "Relatório de risco pra diretoria",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "Dashboards com métricas de sinais por gravidade e área",
                true
            ],
            [
                "A fila bruta de signals abertos, exportada em CSV por e-mail",
                false
            ],
            [
                "O log original do CloudTrail compactado no bucket de origem",
                false
            ],
            [
                "A lista de regras desativadas da organização no trimestre",
                false
            ]
        ]
    },
    {
        "statement": "A Mirassol Clínicas passa por certificação de segurança e o auditor quer ver os controles de detecção mapeados aos requisitos do framework adotado pela empresa. O que produz essa evidência no Cloud SIEM?",
        "explanation": "O subdomínio de compliance framework mapping pede a relação entre cada controle exigido e a detecção que o cobre: mapear as regras aos controles do framework adotado gera a evidência da auditoria. Não existe pack de framework pronto pra compra, exportar logs pra planilha não mapeia controle nenhum e desligar regras sem true positivo reduz a cobertura exatamente quando ela está sendo auditada.",
        "topic": "Mapeamento de framework de conformidade",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "Mapear cada regra de detecção aos controles do framework adotado",
                true
            ],
            [
                "A compra de um content pack novo de framework na loja do Datadog",
                false
            ],
            [
                "A exportação dos logs brutos pra planilha do time de auditoria",
                false
            ],
            [
                "O desligamento das regras sem true positive no último semestre",
                false
            ]
        ]
    },
    {
        "statement": "O auditor da Jenipapo Agro pede a evidência completa de um incidente respondido há dois meses: quando foi detectado, quem investigou e o que foi feito. Qual combinação responde?",
        "explanation": "O subdomínio de audit reporting e evidence generation se apoia no que o produto registra: o case guarda o histórico do incidente com assignee e timeline de atividade, e os signals arquivados carregam a detecção com data e motivo. E-mail informal não é evidência gerenciada, memória de servidor reiniciado não persiste e relatório de custo da conta não fala do incidente.",
        "topic": "Evidência de auditoria de incidente",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "O case com a timeline de atividade e os signals arquivados",
                true
            ],
            [
                "O e-mail informal que o analista mandou no dia do incidente",
                false
            ],
            [
                "A memória do servidor de aplicação reiniciado na época",
                false
            ],
            [
                "O relatório de custo da conta AWS do mês correspondente",
                false
            ]
        ]
    },
    {
        "statement": "Na Urubici Telecom, o time quer que logs com IPs e domínios conhecidos de campanhas maliciosas ganhem essa marcação automaticamente na ingestão. O que habilita isso?",
        "explanation": "Threat intelligence e security research é subdomínio de compliance e reporting: o enriquecimento na ingestão anexa indicadores conhecidos aos logs, com atributos de indicators matched e categorias como malware, tor e scanner. Dashboard por país não conhece campanhas, copiar lista de IP na mão não escala e retenção estendida apenas guarda por mais tempo, sem enriquecer nada.",
        "topic": "Threat intelligence na ingestão",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "O enriquecimento com threat intelligence na ingestão dos logs",
                true
            ],
            [
                "Um dashboard com filtro de IP por país de origem do tráfego",
                false
            ],
            [
                "A cópia manual de listas de IPs ruins num bloco de notas local",
                false
            ],
            [
                "A política de retenção estendida dos indexes de aplicação",
                false
            ]
        ]
    },
    {
        "statement": "A diretoria da Kairós Educação quer saber se o programa de segurança melhorou: descoberta e resolução estão mais rápidas que no semestre passado? Quais métricas respondem?",
        "explanation": "Security metrics e performance monitoring é subdomínio de compliance e reporting: time to detect e time to resolve dos signals medem a velocidade de descoberta e de resolução, com métricas próprias do produto pra compor o comparativo entre semestres. Buckets e roles criados, volume de emails e linhas de código nada dizem sobre a agilidade do programa de segurança.",
        "topic": "Métricas de performance do programa",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "Time to detect e time to resolve dos signals da organização",
                true
            ],
            [
                "O número de buckets S3 e de roles IAM criados no último semestre",
                false
            ],
            [
                "O volume de emails transacionais enviados pela plataforma toda",
                false
            ],
            [
                "A quantidade de linhas de código da aplicação de cadastro",
                false
            ]
        ]
    },
    {
        "statement": "A Praia Bela Turismo concluiu o primeiro trimestre de Cloud SIEM com fila barulhenta e custo alto de ingestão. Quais DUAS práticas de otimização se aplicam? (Selecione DUAS opções.)",
        "explanation": "Optimization and best practices é subdomínio de compliance e reporting: tunar as regras com mais falso positivo usando suppressions reduz o ruído da fila, e revisar as fontes ingeridas junto dos filtros de exclusão dos indexes controla o custo sem cegar a detecção. Desligar as regras out-of-the-box abre buracos de cobertura, ignorar a fila acumula risco em vez de reduzi-lo e criar outra organização não muda ruído nem volume.",
        "topic": "Otimização e boas práticas do programa",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "Tunar as regras com mais falso positivo, com suppressions",
                true
            ],
            [
                "Revisar fontes ingeridas e filtros de exclusão dos indexes",
                true
            ],
            [
                "Desligar todas as regras out-of-the-box e usar só as custom",
                false
            ],
            [
                "Ignorar a fila de sinais por um mês inteiro pra baixar o ruído",
                false
            ],
            [
                "Comprar mais uma organização Datadog somente pra segurança",
                false
            ]
        ]
    },
    {
        "statement": "A Fagulha Energia define a política de segurança dos logs: eventos de auditoria precisam ficar consultáveis por mais tempo que logs operacionais comuns. Como o Cloud SIEM suporta essa política?",
        "explanation": "Data retention e security policies é subdomínio de compliance e reporting: a política se materializa em indexes com períodos distintos, dando ao de segurança uma retenção maior que a dos logs comuns. Um único index com a menor retenção viola a política, desativar a indexação de application logs cega regras que dependem deles e o disco local do Agent não é repositório consultável do SIEM.",
        "topic": "Política de retenção de logs de segurança",
        "domain": "Compliance and Reporting",
        "options": [
            [
                "Indexes separados com retenção maior pros logs de segurança",
                true
            ],
            [
                "Um único index com a menor retenção possível pra toda a org",
                false
            ],
            [
                "Desativar a indexação de logs de aplicação por completo",
                false
            ],
            [
                "Guardar os logs de segurança somente no disco do Agent local",
                false
            ]
        ]
    }
];
