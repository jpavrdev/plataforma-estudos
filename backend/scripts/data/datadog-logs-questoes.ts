// Banco de questões do simulado Datadog Log Management Fundamentals. Regras do banco: distratores da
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
        "statement": "Na OrbitPay, uma transferência foi debitada duas vezes e o comitê de auditoria precisa responder, meses depois, qual operador aprovou cada execução e em que momento exato. A conta tem métricas de infraestrutura, traces de APM e logs retidos. Qual fonte responde à pergunta do comitê e por quê?",
        "explanation": "A auditoria pede o registro do evento individual: quem agiu, sobre o quê e em que momento. O log é imutável e discreto, escrito no ato do fato, e por isso é a fonte da verdade do que já aconteceu. A métrica resume estado amostrado ao longo do tempo e não identifica a ação individual; o trace mostra o percurso de uma requisição entre serviços, mas não é trilha de auditoria; o dashboard é camada de consumo, não fonte de registro.",
        "topic": "Logs x métricas x traces",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "O log, registro imutável do evento individual, com timestamp e o contexto de quem agiu.",
                true
            ],
            [
                "A métrica, medida do estado do sistema amostrada em intervalos regulares ao longo do tempo.",
                false
            ],
            [
                "O trace, caminho completo de uma requisição entre os serviços por onde ela passou.",
                false
            ],
            [
                "O dashboard, tela que agrega indicadores de vários produtos num mesmo painel visual.",
                false
            ]
        ]
    },
    {
        "statement": "O comitê de arquitetura da VerdeMar questionou o custo da plataforma de logs e pediu que o time de SRE listasse necessidades reais endereçadas por logs. Quais DUAS necessidades a lista pode defender com propriedade? (Selecione DUAS opções.)",
        "explanation": "As duas certas são necessidades clássicas do log: detecção, com o erro registrado no ato alimentando monitores antes de o cliente reclamar, e auditoria, em que a trilha imutável de acesso responde exigências regulatórias. Amostrar estado em intervalos fixos é o papel da métrica, e seguir o caminho de uma requisição entre serviços é o papel do trace, então nenhuma das duas justifica a plataforma de logs. Consolidar eventos em médias reduziria exatamente a riqueza que motiva manter logs.",
        "topic": "Por que logs existem",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Detecção precoce: o erro aparece no log no ato e um monitor acorda o plantonista.",
                true
            ],
            [
                "Auditoria e compliance: quem acessou o quê e quando, com registro imutável retido.",
                true
            ],
            [
                "Amostrar o estado do sistema em intervalos fixos para alimentar gráficos e alertas.",
                false
            ],
            [
                "Rastrear o caminho de uma requisição entre serviços distribuídos, de ponta a ponta.",
                false
            ],
            [
                "Reduzir o volume ingerido ao consolidar os eventos individuais em médias periódicas.",
                false
            ]
        ]
    },
    {
        "statement": "A equipe de infraestrutura da Kariri Cloud herdou um parque que emite syslog puro, com linhas como <134>Dec 6 10:03:12 web-01 sshd[2841], e está se preparando para o parse. Quais DUAS afirmações sobre o formato syslog estão corretas? (Selecione DUAS opções.)",
        "explanation": "O campo PRI codifica facility e severity juntos, no valor facility vezes 8 mais severity, e é isso que o 134 da linha carrega. Na escala de severity, os valores vão de 0 a 7, com 0 (Emergency) como o mais grave e 7 (Debug) como o menos grave, o inverso da intuição de que 7 seria pior. As severidades não vão de 1 a 8, o PRI não carrega porta de origem nenhuma, e o RFC 5424 trouxe structured data em vez de remover o timestamp da mensagem.",
        "topic": "Formato syslog",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "O campo PRI codifica facility e severity juntos, no valor facility vezes 8 mais severity.",
                true
            ],
            [
                "As severidades vão de 0 a 7, com 0 (Emergency) como a mais grave e 7 como Debug.",
                true
            ],
            [
                "As severidades vão de 1 a 8, com o valor 8 reservado para mensagens originadas no kernel.",
                false
            ],
            [
                "O campo PRI carrega a porta UDP de origem usada pelo daemon que enviou cada mensagem.",
                false
            ],
            [
                "O RFC 5424 removeu o timestamp das mensagens para reduzir o tamanho ocupado em rede.",
                false
            ]
        ]
    },
    {
        "statement": "Na Turboflix, cada exceção da aplicação gera um stack trace de 25 linhas. Depois que a coleta entrou no ar, o time encontrou 25 logs separados no Datadog e perdeu o contexto do erro original. Qual comportamento de emissão explica o resultado e o que fazer?",
        "explanation": "O stack trace é o exemplo clássico de evento multiline: um único evento ocupando várias linhas. Sem regra de agrupamento na coleta, cada linha do trace vira um log próprio e o contexto se perde, exatamente o sintoma observado. A severidade do log não agrupa linhas, a retenção do índice não remonta eventos e normalizar timestamp em UTC é boa prática, mas não concatena linhas de um mesmo evento.",
        "topic": "Logs multiline",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "É evento multiline: a coleta precisa de regra de agrupamento, senão cada linha vira um log próprio.",
                true
            ],
            [
                "É evento single line: trocar a severity do log para error faz o trace voltar a se agrupar sozinho.",
                false
            ],
            [
                "É falha de retenção: aumentar os dias do índice devolve as linhas de volta ao mesmo evento no Explorer.",
                false
            ],
            [
                "É falha de fuso horário: normalizar o timestamp das linhas em UTC agrupa o trace na ingestão.",
                false
            ]
        ]
    },
    {
        "statement": "O time da Merkatus vai escrever uma aplicação nova e quer escolher, já na emissão, o formato de log que minimize o trabalho de parsing no Datadog. Qual formato atende e por quê?",
        "explanation": "JSON estruturado é o melhor caso: o Agent reconhece o formato e cada campo nomeado nasce como atributo consultável, sem regra de parse nenhuma. Texto plano exige escrever regras Grok à mão, e elas quebram quando alguém muda a frase. Syslog padroniza PRI, timestamp e host, mas não traz atributos de negócio, e CSV segue sendo formato não reconhecido que precisa de processamento na ingestão.",
        "topic": "Formato JSON",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "JSON estruturado com campos nomeados: o Agent reconhece e os atributos já nascem consultáveis.",
                true
            ],
            [
                "Texto plano com padrão fixo: legível no terminal, e o Grok Parser escreve as regras automaticamente.",
                false
            ],
            [
                "Syslog puro via rsyslog: o padrão RFC entrega os atributos de negócio prontos para uso como facets.",
                false
            ],
            [
                "CSV delimitado por ponto e vírgula: colunas fixas que dispensam qualquer processamento na ingestão.",
                false
            ]
        ]
    },
    {
        "statement": "Os serviços da Frota Azul logam datas como 12/06/26 10:03, sem fuso declarado. Na última investigação, o time cruzou logs de dois serviços e a linha do tempo não bateu, com dia trocado por mês em parte das linhas. Qual prática de emissão elimina o problema?",
        "explanation": "Datas em formato local e sem fuso são ambíguas: 12/06/26 pode ser 12 de junho ou 6 de dezembro conforme quem lê, e nada declara o fuso. A prática robusta é emitir o timestamp em ISO 8601 com fuso explícito, preferindo UTC com sufixo Z. Ensinar o fuso de cada host no parse multiplica exceções, logar data só em erro deixa eventos normais sem ordem, e o horário de recepção não representa o momento do fato quando há atraso no caminho.",
        "topic": "Timestamp de log",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Emitir o timestamp em ISO 8601 com fuso declarado, preferindo UTC com sufixo Z.",
                true
            ],
            [
                "Manter o formato local e ensinar o fuso de cada host no parse de cada pipeline.",
                false
            ],
            [
                "Logar a data apenas em eventos de erro, deixando os eventos normais sem carimbo.",
                false
            ],
            [
                "Confiar no horário de recepção do Datadog como data oficial de todo log ingerido.",
                false
            ]
        ]
    },
    {
        "statement": "Na SaúdeViva, o monitor apontou falhas no serviço de agendamento. Ao investigar, o time viu o erro concentrado em um único host da frota, saudável nos demais. O que essa observação, lida pela dupla host e serviço, indica?",
        "explanation": "A dupla responde perguntas diferentes: host isola a máquina e serviço generaliza o componente. Erro em um host só, com o mesmo serviço saudável nos outros hosts, aponta para problema daquela máquina, como disco, memória ou configuração local, e não para o código compartilhado. Se fosse bug do código, a falha tenderia a aparecer em todos os hosts do serviço; falha de coleta e ruído de severidade não explicam o padrão observado.",
        "topic": "Host e serviço",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Provável problema de máquina naquele host, já que o serviço saudável nos demais aponta para fora do código.",
                true
            ],
            [
                "Provável bug no código do serviço, já que uma falha presente em um único host costuma se repetir em toda a frota.",
                false
            ],
            [
                "Provável falha de coleta, já que o Agent de cada host envia apenas os logs do primeiro serviço instalado na máquina.",
                false
            ],
            [
                "Provável ruído de severidade, já que eventos de nível WARNING emitidos por um host sobem como error no serviço todo.",
                false
            ]
        ]
    },
    {
        "statement": "No gateway da PagCash, um pagamento falhou duas vezes e passou na terceira tentativa de retry. O desenvolvedor logou o caso como ERROR e o monitor acordou o plantonista de madrugada sem incidente real. Qual nível representa o evento com honestidade?",
        "explanation": "O nível deve afirmar a verdade do evento: a operação quase falhou, mas se recuperou por conta própria, o que é exatamente a definição de WARNING, um sinal precoce sem quebra de fato. ERROR descreve operação que falhou de verdade e infla o plantão, gerando fadiga de alerta. INFO apagaria a anomalia que merece atenção, e DEBUG rebaixaria a sinal precoce a detalhe interno sem valor operacional.",
        "topic": "Níveis de severidade",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "WARNING, porque a operação quase falhou e se recuperou: sinal precoce, sem quebra de fato.",
                true
            ],
            [
                "ERROR, porque houve tentativa que falhou e qualquer falha parcial já merece status error no log.",
                false
            ],
            [
                "INFO, porque o resultado final foi sucesso e o processo segue sem qualquer anormalidade.",
                false
            ],
            [
                "DEBUG, porque detalhes de tentativa são diagnóstico interno sem valor para a operação.",
                false
            ]
        ]
    },
    {
        "statement": "O suporte da Loomi pediu deixar o nível DEBUG ligado permanentemente em produção para diagnosticar um defeito intermitente que aparece a cada poucos dias. Qual prática atende o pedido sem sacrificar a operação?",
        "explanation": "DEBUG em produção permanente explode o volume, encarece a ingestão e afoga o erro real no ruído. A prática correta é manter INFO ou WARNING como piso e ativar DEBUG por janela, durante o diagnóstico pontual, desligando ao final. Aceitar o custo permanente ou padronizar DEBUG em todos os serviços ignora o prejuízo de busca e bolso, e proibir DEBUG em absoluto desperdiça a ferramenta exatamente quando ela é necessária.",
        "topic": "Níveis de severidade",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Manter INFO como piso e ativar DEBUG apenas nas janelas de diagnóstico, desligando ao final.",
                true
            ],
            [
                "Aceitar DEBUG permanente em produção e tratar o custo extra de ingestão como preço do diagnóstico.",
                false
            ],
            [
                "Padronizar DEBUG como piso de todos os serviços da conta para facilitar qualquer investigação futura.",
                false
            ],
            [
                "Recusar DEBUG em produção por completo e diagnosticar apenas com os logs de nível WARNING.",
                false
            ]
        ]
    },
    {
        "statement": "No cluster da Cesta Cheia, um pod reiniciou durante um incidente e, na investigação, os logs anteriores ao reinício não estavam em lugar nenhum. O time usa stdout como canal único de emissão. Por que os logs sumiram e qual a correção?",
        "explanation": "stdout pertence ao runtime do contêiner: o que é escrito nele vai junto com o ciclo do contêiner e não sobrevive ao reinício por si só. A persistência além desse ciclo é papel do coletor, como o Agent do node coletando o arquivo de log do contêiner antes da perda, ou de um volume dedicado. Aumentar limites de reinício, ajustar rotação do driver ou normalizar fuso não devolvem linhas que ninguém coletou a tempo.",
        "topic": "Canais de emissão",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "stdout vai com o contêiner: quem garante a persistência é a coleta pelo Agent do node ou um volume.",
                true
            ],
            [
                "stdout é persistente por padrão: basta aumentar o limite de reinícios do pod para preservar as linhas antigas.",
                false
            ],
            [
                "stdout grava no disco do node: ativar a rotação automática do driver de log preserva as linhas após o reinício.",
                false
            ],
            [
                "stdout perde linhas por fuso horário: normalizar o timestamp dos pods em UTC evita a perda após o reinício.",
                false
            ]
        ]
    },
    {
        "statement": "A aplicação legada da Aurora Foods grava /var/log/aurora/pedidos.log numa VM e o disco chegou a 95% porque o arquivo cresceu sem parar por meses. O time vai adotar rotação com logrotate. Sobre quem decide a rotação e o papel do coletor, qual afirmação é correta?",
        "explanation": "A política de rotação compete ao emissor no host: é o logrotate, ou a política interna da aplicação, que renomeia o arquivo cheio e abre outro. O coletor não define nem executa a rotação; ele acompanha o arquivo pela rotação para continuar coletando sem perder linhas nem duplicar. Atribuir a rotação ao Datadog ou ao Agent inverte os papéis, e dispensar rotação confiando que o Agent removeria linhas do arquivo de origem não corresponde a como a coleta funciona.",
        "topic": "Canais de emissão",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "A rotação compete ao emissor no host, e o Agent acompanha o arquivo pela rotação na coleta.",
                true
            ],
            [
                "A rotação compete ao Datadog, que trunca o arquivo de origem assim que o envio é confirmado.",
                false
            ],
            [
                "A rotação compete ao coletor local, que precisa renomear cada arquivo antes de fazer o envio.",
                false
            ],
            [
                "A rotação é dispensável: o Agent remove as linhas do arquivo logo depois de ingerir cada lote.",
                false
            ]
        ]
    },
    {
        "statement": "Na frota nova de VMs da Zeus Bank, o serviço de risco roda sob systemd e journalctl -u risco mostra todo o histórico que o time precisa coletar. Não há daemon syslog de rede configurado e o serviço não grava arquivo próprio. Qual é a origem certa desses logs?",
        "explanation": "Em hosts Linux modernos, serviços sob o systemd escrevem no journald, o journal central do sistema, e é de lá que o histórico sai com journalctl. O Datadog trata essa coleta configurando a fonte do Agent para o journald. Ouvir a porta 514 serviria a um daemon syslog de rede, que o cenário diz não existir; apontar type file para /var/log/syslog presume um arquivo que nada garante estar lá; e a captura de stdout é o caminho de contêiner, não de um serviço de VM sob systemd.",
        "topic": "Canais de emissão",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "O journal do systemd (journald): o Agent coleta dele configurando a fonte correspondente.",
                true
            ],
            [
                "O daemon syslog de rede do host: o Agent precisa ouvir a porta 514 para receber essas mensagens.",
                false
            ],
            [
                "O arquivo /var/log/syslog do host: a coleta usa type file com path fixo no conf.d da fonte.",
                false
            ],
            [
                "O stdout do processo: o runtime captura e o Agent do node coleta o arquivo de log do contêiner.",
                false
            ]
        ]
    },
    {
        "statement": "O time da OrbitPay instalou o Datadog Agent nas VMs e criou o conf.d da fonte com a seção logs apontando o caminho certo, mas nada chega ao Log Explorer. As métricas do host aparecem normalmente no Datadog. Qual passo da ativação da coleta ficou faltando?",
        "explanation": "A coleta de logs no Agent não vem ativa por padrão: é preciso habilitá-la, com logs_enabled na configuração do Agent, e então o conf.d da fonte passa a valer. Métricas chegando normalmente mostra que o Agent está instalado e se comunicando, então o problema não é conectividade. Pipeline customizado, service remapper ou marcação na interface não fazem um log que nunca saiu do host aparecer no Explorer.",
        "topic": "Coleta no Agent",
        "domain": "Log Collection",
        "options": [
            [
                "Ativar a coleta de logs no Agent com logs_enabled e reiniciar o serviço da integração.",
                true
            ],
            [
                "Criar um pipeline customizado com filtro vazio para puxar os logs da fonte diretamente.",
                false
            ],
            [
                "Promover o atributo source com um service remapper colocado no topo da lista de pipelines.",
                false
            ],
            [
                "Marcar a integração da fonte como ativa na aba de configuração do Log Explorer na interface.",
                false
            ]
        ]
    },
    {
        "statement": "O analista da Kariri Cloud escreveu o conf.d da fonte com type: file e o path correto do arquivo, e nada mais. Depois de ativar a coleta, os logs chegam, mas aparecem no Log Explorer com service e source vazios. O que faltou no arquivo de configuração?",
        "explanation": "Cada entrada da seção logs carrega as chaves que identificam a origem: service nomeia o serviço dono do log e source nomeia a integração ou a fonte, e é delas que o Explorer e os pipelines nativos dependem para organizar e processar. Sem elas, o log chega sem identidade de origem. A severidade vem do próprio log ou do status remapper, acompanhar rotação não depende de chave rotation, e format json não existe como requisito para identificação.",
        "topic": "Coleta no Agent",
        "domain": "Log Collection",
        "options": [
            [
                "As chaves service e source na entrada de logs, que identificam a origem das linhas no Datadog.",
                true
            ],
            [
                "A chave severity com o nível padrão da fonte, que alimenta o status de cada log ingerido.",
                false
            ],
            [
                "A chave rotation com a política de logrotate, que ensina o Agent a acompanhar o arquivo do host.",
                false
            ],
            [
                "A chave format com o valor json, que libera o reconhecimento automático dos atributos na fonte.",
                false
            ]
        ]
    },
    {
        "statement": "Depois de criar o conf.d apontando /var/log/checkout/app.log e ativar a coleta, os logs da Cesta Cheia continuam ausentes. O arquivo pertence ao usuário checkout com modo 640, e o comando sudo -u dd-agent cat /var/log/checkout/app.log retorna permission denied. Qual é a causa e a correção?",
        "explanation": "O sintoma delata a causa: o usuário com que o Agent roda não consegue ler o arquivo, então a coleta nunca começa, ainda que path e logs_enabled estejam certos. A correção é conceder permissão de leitura ao usuário do Agent no arquivo e no diretório do caminho. Mudar para 666 resolve por caminho errado ao abrir escrita para todos, transferir a propriedade quebra o processo dono do log, e não existe diretório exclusivo permitido ao Agent para coleta.",
        "topic": "Coleta no Agent",
        "domain": "Log Collection",
        "options": [
            [
                "O usuário do Agent não tem permissão de leitura: conceder leitura ao dd-agent no arquivo e no diretório.",
                true
            ],
            [
                "O modo 640 é inválido para coleta: ajustar o arquivo para permissão 666 com escrita liberada a todos do host.",
                false
            ],
            [
                "O arquivo precisa pertencer ao root: transferir a propriedade para o usuário administrador da máquina.",
                false
            ],
            [
                "O path está errado: coletar de /var/log/datadog/app.log, o único diretório permitido para o Agent.",
                false
            ]
        ]
    },
    {
        "statement": "No Kubernetes da Turboflix, o time quer que os logs do contêiner da API cheguem com source e service corretos sem escrever YAML de conf.d por pod. O Agent já roda nos nodes como DaemonSet e os contêineres emitem para o stdout. Qual mecanismo do Datadog entrega essa configuração nos contêineres?",
        "explanation": "Em contêineres, a coleta do stdout é automática pelo Agent do node, e a configuração por workload vem do label de autodiscovery com.datadoghq.ad.logs, que carrega as definições de coleta, incluindo source e service, direto no manifesto. A anotação ad.checks é para checks de integração, não para a seção de logs; sidecar tail é caminho alternativo desnecessário aqui; e DD_LOGS_ENABLED é variável do Agent, não configuração por deployment.",
        "topic": "Logs de contêineres",
        "domain": "Log Collection",
        "options": [
            [
                "O label de autodiscovery com.datadoghq.ad.logs no pod, que define a coleta daquele contêiner.",
                true
            ],
            [
                "A anotação com.datadoghq.ad.checks no deployment, que replica o check de logs em todos os namespaces do cluster.",
                false
            ],
            [
                "O sidecar de tail obrigatório, que segue o stdout de cada contêiner do pod e reencaminha as linhas ao Agent.",
                false
            ],
            [
                "A variável DD_LOGS_ENABLED no manifesto do deployment, que ativa a coleta só para aquele workload.",
                false
            ]
        ]
    },
    {
        "statement": "A Merkatus roda a maior parte da plataforma em serviços gerenciados da AWS e não pode instalar o Datadog Agent nesses serviços. Quais DUAS formas documentadas levam esses logs da AWS ao Datadog? (Selecione DUAS opções.)",
        "explanation": "Os dois caminhos documentados para levar logs de serviços gerenciados da AWS ao Datadog são o delivery stream do Amazon Kinesis Data Firehose com o Datadog como destination e o encaminhamento por Lambda, com o Lambda Forwarder ou a Lambda Extension. Sidecar por função Lambda não é mecanismo suportado, bucket S3 conectado como fonte é caminho de arquivamento e não de coleta, e metric stream do CloudWatch transporta métricas, não logs.",
        "topic": "Logs da AWS",
        "domain": "Log Collection",
        "options": [
            [
                "Um delivery stream do Amazon Kinesis Data Firehose com o Datadog como destination.",
                true
            ],
            [
                "O Lambda Forwarder ou a Lambda Extension do Datadog encaminhando os logs das funções e grupos.",
                true
            ],
            [
                "O Datadog Agent instalado em modo sidecar, acoplado a cada função Lambda da conta em execução.",
                false
            ],
            [
                "A exportação periódica dos grupos de log para um bucket S3 conectado depois como fonte de logs.",
                false
            ],
            [
                "Um metric stream do CloudWatch direcionado ao Datadog, entregando os eventos de log já agregados.",
                false
            ]
        ]
    },
    {
        "statement": "O access log de health check do gateway da PagCash gera 40% do volume ingerido e nunca foi consultado. O time quer cortar essas linhas sem tocar na aplicação e antes que elas saiam do host. O que usar?",
        "explanation": "O requisito é duplo: descartar ainda na origem e sem mudar a aplicação, e isso é exatamente o papel da regra de exclusão configurada no Agent, que derruba as linhas que casam o padrão antes do envio. Exclusion filter do índice e pipeline com filtro negado agem depois que as linhas já saíram do host, e trocar o nível da biblioteca exigiria alterar a emissão da aplicação, o que o cenário veda.",
        "topic": "Filtragem na origem",
        "domain": "Log Collection",
        "options": [
            [
                "Regra de exclusão na origem no Agent, que descarta as linhas que casam o padrão antes do envio.",
                true
            ],
            [
                "Exclusion filter no índice do Datadog, que descarta os logs depois de já terem saído do host e chegado.",
                false
            ],
            [
                "Pipeline com filtro negado no Datadog, que impede o processamento das linhas sem parar o envio delas.",
                false
            ],
            [
                "Redução do nível mínimo da biblioteca do gateway para WARNING, silenciando o health check na emissão.",
                false
            ]
        ]
    },
    {
        "statement": "Os logs da SaúdeViva levam número de cartão e CPF em claro, e a área de segurança exige que esses valores nunca saiam do host. A aplicação é legada e não pode ser alterada. Qual recurso resolve na origem?",
        "explanation": "A exigência é que o dado sensível nunca deixe o host, e a aplicação não muda: o caminho é a regra de processamento do Agent que mascara os valores que casam o padrão antes do envio. Grok Parser e exclusion filter agem no Datadog, quando o valor já cruzou a rede, e category processor apenas etiqueta logs já ingeridos sem remover dado nenhum.",
        "topic": "Ofuscação na origem",
        "domain": "Log Collection",
        "options": [
            [
                "Regra de processamento no Agent que mascara os valores que casam o padrão antes do envio.",
                true
            ],
            [
                "Grok Parser no pipeline do Datadog, que renomeia os campos sensíveis somente depois da chegada à plataforma.",
                false
            ],
            [
                "Exclusion filter no índice do Datadog, que descarta por completo os logs com dados sensíveis já ingeridos.",
                false
            ],
            [
                "Category processor com tag de dado sensível, marcando os logs afetados para revisão manual posterior.",
                false
            ]
        ]
    },
    {
        "statement": "O analista da Loomi criou um pipeline com um category processor que aplica a tag lento e esqueceu de definir o filtro do pipeline. Qual é o efeito observado no processamento dos logs da conta?",
        "explanation": "O filtro do pipeline decide quem entra no processamento, e pipeline sem filtro captura todos os logs. O esquecimento faz o category processor etiquetar a conta inteira em vez de só o serviço alvo, o clássico acidente que a prova cobra. O pipeline não fica inativo nem restrito a logs sem service, e modo somente leitura é característica dos pipelines nativos de integração, não de pipeline customizado sem filtro.",
        "topic": "Pipelines",
        "domain": "Log Collection",
        "options": [
            [
                "Sem filtro o pipeline captura todos os logs, e o category processor roda sobre a conta inteira.",
                true
            ],
            [
                "Sem filtro o pipeline fica inativo e nenhum log passa pelos processors da lista até definir um serviço.",
                false
            ],
            [
                "Sem filtro o pipeline captura apenas os logs que chegam sem nenhum service definido na origem.",
                false
            ],
            [
                "Sem filtro o pipeline entra em modo somente leitura, igual aos pipelines nativos de integração.",
                false
            ]
        ]
    },
    {
        "statement": "A arquiteta da Zeus Bank está desenhando o fluxo de processamento de logs da conta e precisa descrever a ordem em que tudo roda. Quais DUAS afirmações são corretas? (Selecione DUAS opções.)",
        "explanation": "A ordem tem dois níveis. Entre pipelines, a lista roda por ordem de prioridade, ajustável na interface, e o log entra em todo pipeline cujo filtro casa, não só no primeiro, de modo que o que um extrai o próximo já enxerga. Dentro de cada pipeline, os processors rodam na ordem em que aparecem na lista, de cima para baixo, o que explica parse antes de remapper. Só o primeiro casar e execução em paralelo contradizem o modelo, e a ordem não é alfabética.",
        "topic": "Pipelines",
        "domain": "Log Collection",
        "options": [
            [
                "Entre pipelines, a lista roda por ordem de prioridade e o log entra em todo pipeline cujo filtro casa.",
                true
            ],
            [
                "Dentro de um pipeline, os processors rodam na ordem em que aparecem na lista, de cima para baixo.",
                true
            ],
            [
                "Entre pipelines, apenas o primeiro da lista cujo filtro casa processa o log; os demais são pulados.",
                false
            ],
            [
                "Dentro de um pipeline, os processors rodam em paralelo e vale o resultado do processor que terminar primeiro.",
                false
            ],
            [
                "Entre pipelines, a ordem segue o nome em ordem alfabética e não pode ser reordenada pela interface.",
                false
            ]
        ]
    },
    {
        "statement": "O pipeline nativo da integração nginx da VerdeMar quase atende, mas o time precisa mudar o parse de um atributo. Na interface, o pipeline aparece bloqueado para edição. Como proceder?",
        "explanation": "Pipelines nativos de integração vêm somente leitura, porque pertencem à integração e seriam sobrescritos. O caminho documentado é clonar o pipeline nativo e editar a cópia, ou criar um pipeline customizado com filtro mais específico para o caso. Suporte não libera edição de pipeline nativo, não existe modo avançado que o torne editável, e refazer todo o parse do zero em pipeline próprio é trabalho desnecessário quando o clone já traz as regras prontas.",
        "topic": "Pipelines",
        "domain": "Log Collection",
        "options": [
            [
                "Clonar o pipeline nativo e editar a cópia, ou criar um pipeline customizado com filtro próprio.",
                true
            ],
            [
                "Abrir pedido no suporte do Datadog para liberar a edição dos pipelines nativos bloqueados da conta.",
                false
            ],
            [
                "Reinstalar a integração nginx em modo avançado, que traz o pipeline nativo já editável pela interface.",
                false
            ],
            [
                "Desativar o pipeline nativo e repetir todo o parse dele em um pipeline customizado feito do zero.",
                false
            ]
        ]
    },
    {
        "statement": "O log de texto da Frota Azul tem uma linha por evento no formato IP VERBO rota codigo duracao, como em 10.0.0.42 GET /checkout 200 1543. Qual regra Grok extrai cada pedaço da linha como atributo consultável?",
        "explanation": "A sintaxe do Grok é %{pattern:nome_do_atributo}: o pattern casa o trecho e o nome após os dois pontos batiza o atributo que nasce, com ip para o endereço, word para o verbo, notSpace para a rota e number para código e duração. Expressão regular comum não é a linguagem do parser; patterns sem nome de atributo não extraem nada endereçável; e capturar a linha inteira com data resolve só metade do problema, deixando tudo num campo só.",
        "topic": "Grok Parser",
        "domain": "Log Collection",
        "options": [
            [
                "web %{ip:network.client_ip} %{word:http.method} %{notSpace:url.path} %{number:http.status_code} %{number:duracao_ms}",
                true
            ],
            [
                "Uma expressão regular PCRE no lugar da regra Grok, já que o parser aceita regex comum nativamente na mesma lista de regras.",
                false
            ],
            [
                "web %{ip} %{word} %{notSpace} %{number} %{number}, sem nome de atributo depois dos dois pontos de cada pattern.",
                false
            ],
            [
                "web %{data:linha}, capturando a linha inteira como um único atributo de mensagem sem campos endereçáveis.",
                false
            ]
        ]
    },
    {
        "statement": "O time da Aurora Foods escreveu as regras Grok do log de texto legado e quer se antecipar às pegadinhas de prova. Quais DUAS afirmações sobre o Grok Parser são corretas? (Selecione DUAS opções.)",
        "explanation": "O sufixo de tipo, como em %{number:duracao_ms:int}, converte o valor extraído em número de verdade, habilitando agregações; e com várias regras na lista o parser tenta na ordem e usa a primeira que casa, o que resolve access log e error log no mesmo serviço. Helper rules existem justamente para nomear e reusar patterns compostos; o texto que não casa nenhuma regra passa sem parse e chega cru ao Explorer, não é descartado; e não há concatenação de resultados de regras parciais.",
        "topic": "Grok Parser",
        "domain": "Log Collection",
        "options": [
            [
                "O sufixo de tipo, como em %{number:duracao_ms:int}, converte o valor extraído em número de verdade.",
                true
            ],
            [
                "Com várias regras na lista, o parser tenta na ordem e usa a primeira que casa com a linha.",
                true
            ],
            [
                "Helper rules não existem no parser: cada regra precisa repetir todos os patterns, sem possibilidade de reuso.",
                false
            ],
            [
                "O texto que não casa nenhuma regra é descartado na ingestão e nunca chega a aparecer no Log Explorer.",
                false
            ],
            [
                "Com várias regras na lista, o parser concatena o resultado de todas as regras que casam parcialmente.",
                false
            ]
        ]
    },
    {
        "statement": "O Agent da OrbitPay ficou fora do ar por 20 minutos. Depois que voltou, os logs do período apareceram no Explorer numa rajada, todos com timestamps da hora da recuperação, e a linha do tempo da investigação ficou errada. O que faltou no processamento?",
        "explanation": "Sem data reconhecida no log, o Datadog marca o evento com o horário de recepção, e foi isso que a rajada revelou: as linhas chegaram juntas quando o Agent voltou e foram carimbadas com a hora da chegada. O date remapper promove o atributo de data extraído do texto, pelo Grok, a timestamp oficial do log, restaurando a hora do fato. Status remapper corrige severidade, pipeline sem filtro não toca em timestamp e service remapper trata a origem do serviço.",
        "topic": "Remappers",
        "domain": "Log Collection",
        "options": [
            [
                "Um date remapper promovendo o atributo de data extraído do texto a timestamp oficial do log.",
                true
            ],
            [
                "Um status remapper normalizando a severidade das linhas reenviadas, que chegam todas como info.",
                false
            ],
            [
                "Um pipeline sem filtro definido, para que os logs reenviados entrem em todos os pipelines da conta.",
                false
            ],
            [
                "Um service remapper alinhando o serviço das linhas ao nome oficial, em vez da hora de recepção.",
                false
            ]
        ]
    },
    {
        "statement": "A aplicação legada da VerdeMar loga a severidade num campo gravidade com valores de 1 a 5, e a busca status:error não encontra os erros da aplicação no Datadog. Qual processor resolve e como?",
        "explanation": "O campo gravidade não é um dos nomes reconhecidos por padrão, então o nível nunca chega ao status oficial e tudo cai num status genérico. O status remapper ensina o Datadog a ler o campo indicado e normaliza o valor no status do log, o que faz a busca por status:error funcionar. Date remapper trata timestamp, category processor etiqueta sem tocar no status, e extrair gravidade para a mensagem viraria busca de substring, não status.",
        "topic": "Remappers",
        "domain": "Log Collection",
        "options": [
            [
                "O status remapper, que ensina o Datadog a ler gravidade e normaliza o valor no status do log.",
                true
            ],
            [
                "O date remapper, que reordena as severidades pela data de emissão de cada linha de log ingerida.",
                false
            ],
            [
                "O category processor, que cria as tags gravidade_1 a gravidade_5 sem tocar no status oficial do log.",
                false
            ],
            [
                "O Grok Parser, que copia gravidade para a mensagem e a busca passa a funcionar por substring no texto.",
                false
            ]
        ]
    },
    {
        "statement": "O legado da Cesta Cheia loga app_name=checkout-api dentro do texto de cada linha, e no Log Explorer tudo aparece sob um service genérico, o que quebra a correlação com métricas e traces. Qual correção aplicar no pipeline?",
        "explanation": "O service é a cola entre logs, métricas e traces, e o service remapper existe para promover um atributo extraído, como o app_name do texto, ao service oficial do log. É mais barato que reconfigurar a emissão do legado e resolve dentro do pipeline. O attribute remapper na direção proposta renomearia ao contrário, e o category processor só adiciona tag, sem promover o campo ao service oficial.",
        "topic": "Remappers",
        "domain": "Log Collection",
        "options": [
            [
                "Um service remapper promovendo o atributo extraído app_name ao service oficial do log.",
                true
            ],
            [
                "Um attribute remapper renomeando o campo service para app_name em todos os logs da conta integrada.",
                false
            ],
            [
                "Um category processor aplicando a tag checkout-api aos logs, sem alterar o service oficial de cada um.",
                false
            ],
            [
                "Um lookup processor consultando uma reference table com os nomes de serviço de cada aplicação da casa.",
                false
            ]
        ]
    },
    {
        "statement": "A aplicação de pedidos da Merkatus grava em JSON o campo status com o estado do pedido (novo, pago, enviado). Depois da coleta, a severidade dos logs ficou estranha e a busca por status:error retornou pedidos. Qual é a causa e o caminho?",
        "explanation": "status é reserved attribute no Datadog, com significado especial: define a severidade do log. Ao gravar o estado do pedido nesse nome, a aplicação contaminou o status oficial, e a busca por status:error passa a casar valores de negócio. O caminho é renomear o atributo da aplicação, na emissão ou com remapper no pipeline, para um nome fora da lista reservada. Não é caso de sensitividade, facet por substring nem measure numérica.",
        "topic": "Reserved attributes",
        "domain": "Log Collection",
        "options": [
            [
                "status é reserved attribute: o valor da aplicação contamina a severidade; renomear o campo resolve.",
                true
            ],
            [
                "status é um standard attribute opcional: qualquer valor é aceito e a busca por status:error é case-sensitive.",
                false
            ],
            [
                "status é um facet automático de texto: a busca por status:error funciona como substring e por isso retorna os pedidos.",
                false
            ],
            [
                "status é uma measure numérica: os valores de texto foram convertidos e a busca casou por proximidade de valor.",
                false
            ]
        ]
    },
    {
        "statement": "A Zeus Bank tem 12 serviços e cada um batizou o código HTTP de um jeito: status_code, http_code, statusCode. O time vai adotar a convenção de standard attributes do Datadog, com http.status_code e companhia. Quais DUAS vantagens a adoção compra? (Selecione DUAS opções.)",
        "explanation": "Com todos os serviços gravando http.status_code, existe um único facet de código HTTP que funciona para a conta inteira, em vez de um nome por serviço, e os pipelines de integração já reconhecem os nomes da convenção, poupando remappers. Standard attribute não estende retenção de índice, não reduz o peso do volume ingerido e não elimina a sintaxe de busca: as consultas continuam usando operadores e curingas como antes.",
        "topic": "Standard attributes",
        "domain": "Log Collection",
        "options": [
            [
                "Facets uniformes: um único facet de código HTTP passa a funcionar para todos os serviços da conta.",
                true
            ],
            [
                "Pipelines de integração prontos, que já reconhecem os nomes da convenção sem remapper adicional.",
                true
            ],
            [
                "Retenção estendida automaticamente: logs com nomes padronizados ficam mais dias nos índices da conta.",
                false
            ],
            [
                "Ingestão mais barata: atributos com nome padrão pesam menos no volume faturado a cada mês.",
                false
            ],
            [
                "Busca sem sintaxe: campos padronizados dispensam operadores e curingas em qualquer consulta do Explorer.",
                false
            ]
        ]
    },
    {
        "statement": "A arquiteta da Turboflix está montando o pipeline de enriquecimento e listou objetivos ao lado dos processors candidatos. Quais TRÊS associações entre objetivo e processor estão corretas? (Selecione TRÊS opções.)",
        "explanation": "As três corretas associam cada processor ao seu papel canônico: category processor etiqueta por faixa de valor, como a tag erro_cliente para códigos 400 a 499; arithmetic processor calcula atributo novo somando atributos existentes; URL parser decompõe a URL em host, path e parâmetros da query string como atributos próprios. As outras duas trocam os papéis: derivar navegador e sistema do User-Agent é do user agent parser, não do GeoIP, que trabalha sobre o IP; e enriquecer com região vinda de tabela externa é o lookup processor com reference tables.",
        "topic": "Processors",
        "domain": "Log Collection",
        "options": [
            [
                "Category processor: aplicar a tag erro_cliente aos logs com http.status_code na faixa de 400 a 499.",
                true
            ],
            [
                "Arithmetic processor: somar duracao_dns, duracao_conn e duracao_transfer no atributo duracao_total_ms.",
                true
            ],
            [
                "URL parser: quebrar http.url em url.host, url.path e parâmetros da query string como atributos próprios.",
                true
            ],
            [
                "GeoIP parser: derivar o navegador e o sistema operacional do cliente a partir do cabeçalho User-Agent da requisição.",
                false
            ],
            [
                "User agent parser: enriquecer cada log com a região da loja consultando uma reference table externa carregada.",
                false
            ]
        ]
    },
    {
        "statement": "A plataforma de streaming vai liberar a versão nova do serviço de recomendação em rollout canário. O time quer acompanhar o comportamento dos pods novos vendo as linhas chegarem enquanto o tráfego é desviado, sem nada a consultar no passado. Qual ferramenta abre esse fluxo ao vivo com filtro por serviço?",
        "explanation": "O Live Tail é o stream do que está chegando e aceita a mesma query do Explorer, então filtra o serviço novo em tempo real durante o canário. O Log Explorer consulta o histórico indexado, o log monitor vigia uma condição para alertar e o date remapper processa timestamp no pipeline. Nenhum deles transmite as linhas conforme chegam.",
        "topic": "Live Tail",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "O Live Tail com a query do serviço novo",
                true
            ],
            [
                "O Log Explorer com a saved view do serviço",
                false
            ],
            [
                "Um log monitor de matching sobre o serviço",
                false
            ],
            [
                "O date remapper do pipeline do serviço novo",
                false
            ]
        ]
    },
    {
        "statement": "O app de podcasts teve uma queda de sessões entre 3h10 e 3h50 da madrugada e o plantonista só sentou para investigar às 8h, precisando reconstruir a linha do tempo com filtro por status e contagem por serviço. Qual ferramenta e recurso atendem?",
        "explanation": "O episódio já passou, então a investigação é no Log Explorer, com o intervalo exato do sintoma, facets de status e serviço e contagem por grupo. O Live Tail só transmite o que chega agora, sem buffer nem replay, e a saved view guardaria consulta, não o dado do passado. O log monitor vigia o futuro e não reconstrói a madrugada.",
        "topic": "Log Explorer",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Log Explorer com o intervalo das 3h10 as 3h50 e facets",
                true
            ],
            [
                "Live Tail com buffer retroativo e replay do período",
                false
            ],
            [
                "Saved view com o Live Tail pausado no mesmo horário",
                false
            ],
            [
                "Um log monitor de matching na janela das 3h da madrugada",
                false
            ]
        ]
    },
    {
        "statement": "Na cooperativa de crédito, o time quer a lista dos logs de erro emitidos pelo serviço de autenticação usando os atributos já remapeados service e status, com uma query única e correta. Qual query entrega exatamente essa lista?",
        "explanation": "Os dois atributos já são facets, e dois filtros na mesma query se ligam por AND implícito, casando só os erros da autenticação. O and em minúsculo não é operador e é lido como texto comum da busca, o NOT inverte a condição de status e o texto livre casa qualquer log que contenha as palavras, sem garantir serviço nem status.",
        "topic": "Sintaxe de busca",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "service:autenticacao status:error",
                true
            ],
            [
                "service:autenticacao and status:error",
                false
            ],
            [
                "service:autenticacao NOT status:error",
                false
            ],
            [
                "Texto livre com as palavras autenticacao e error",
                false
            ]
        ]
    },
    {
        "statement": "O serviço fila-notas emite warning e error nas falhas de processamento e o time quer uma única query que traga os dois status desse serviço sem repetir a chave status. Qual query usa a sintaxe correta?",
        "explanation": "Os parênteses agrupam valores de uma mesma chave e o OR maiúsculo casa qualquer um dos dois status mantendo o filtro do serviço. O or minúsculo vira texto comum e a query não casa o esperado, o AND exigiria um log com os dois status ao mesmo tempo e a última opção quebra o escopo, trazendo warning de qualquer serviço. A forma agrupada atende as duas condições de uma vez.",
        "topic": "Sintaxe de busca",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "service:fila-notas status:(warning OR error)",
                true
            ],
            [
                "service:fila-notas status:(warning or error)",
                false
            ],
            [
                "service:fila-notas status:(warning AND error)",
                false
            ],
            [
                "service:fila-notas OR status:warning OR status:error",
                false
            ]
        ]
    },
    {
        "statement": "A rede de entrega da editora roda cdn-edge-1 até cdn-edge-9, cdn-origin-a, cdn-origin-b e o cdn-cache-1. Para a análise de amanhã, o time quer os logs das famílias edge e origin, sem as linhas do cache, cobrindo todos os serviços de uma vez. Quais queries atendem? (Selecione DUAS opções.)",
        "explanation": "A primeira usa o curinga nas duas famílias com OR maiúsculo ligando as condições; a segunda parte do prefixo comum cdn-* e nega a família do cache com NOT, chegando ao mesmo conjunto. A opção com AND exigiria um log com dois valores de service ao mesmo tempo, service:cdn não casa nenhum valor existente e a última inclui explicitamente o cache que o requisito exclui. São duas formas distintas com o mesmo resultado correto.",
        "topic": "Sintaxe de busca",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "service:cdn-edge-* OR service:cdn-origin-*",
                true
            ],
            [
                "service:cdn-* NOT service:cdn-cache-*",
                true
            ],
            [
                "service:cdn-edge-* AND service:cdn-origin-*",
                false
            ],
            [
                "service:cdn NOT service:cdn-cache-*",
                false
            ],
            [
                "service:cdn-* OR service:cdn-cache-*",
                false
            ]
        ]
    },
    {
        "statement": "tempo_resposta_ms é um atributo numérico promovido a measure na plataforma de agendamento e o time quer os logs com tempo de resposta entre 800 e 3000 milissegundos, faixa inclusiva nas duas pontas. Qual query endereça a measure corretamente?",
        "explanation": "Measures são endereçadas com o prefixo @ e a faixa inclusiva usa colchetes com TO entre os limites. Sem o @, o atributo não é tratado como measure numérica, a sintaxe com dois pontos não existe na linguagem de busca e a última opção deixa o segundo limite sem chave, tornando a query inválida. A faixa com TO inclusivo é a forma canônica.",
        "topic": "Sintaxe de busca",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "@tempo_resposta_ms:[800 TO 3000]",
                true
            ],
            [
                "tempo_resposta_ms:[800 TO 3000]",
                false
            ],
            [
                "@tempo_resposta_ms:(800..3000)",
                false
            ],
            [
                "@tempo_resposta_ms:>800 AND <3000",
                false
            ]
        ]
    },
    {
        "statement": "Os logs da operação chegam com o atributo regiao e o valor america do sul, e a busca regiao:america do sul não casa nenhuma linha. O time suspeita do espaço no valor do atributo. Qual query resolve o problema?",
        "explanation": "Valor de facet com espaço precisa de escape com barra invertida antes de cada espaço; sem ele, o espaço divide o valor em pedaços e a query não casa nada, que é o sintoma relatado. Os parênteses agrupam condições em vez de unir um valor, e a opção com OR busca dois valores que não existem sozinhos no atributo. Com o escape, o valor inteiro vira uma condição só.",
        "topic": "Sintaxe de busca",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "regiao:america\\ do\\ sul",
                true
            ],
            [
                "regiao:america do sul",
                false
            ],
            [
                "regiao:(america do sul)",
                false
            ],
            [
                "regiao:america OR regiao:sul",
                false
            ]
        ]
    },
    {
        "statement": "Na operadora de telemedicina, os logs trazem modalidade_atendimento com valores video e presencial, além do número espera_minutos. O time quer filtrar as buscas por modalidade e ver a média de espera por serviço no Explorer. O que criar? (Selecione DUAS opções.)",
        "explanation": "Filtrar por valor de string pede facet, que coloca o atributo no painel de filtros com contagens, e agregar número pede measure, que habilita avg, min e max de espera por grupo. Criar measure de atributo de texto não agrega nada e facet de número filtra valores sem calcular média. A saved view guardaria a consulta, mas sem facet e measure as colunas do requisito nem existem.",
        "topic": "Facets e measures",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Facet para modalidade_atendimento",
                true
            ],
            [
                "Measure para espera_minutos",
                true
            ],
            [
                "Measure para modalidade_atendimento",
                false
            ],
            [
                "Facet para espera_minutos",
                false
            ],
            [
                "Saved view com as duas colunas na lista",
                false
            ]
        ]
    },
    {
        "statement": "O atributo plano_assinatura aparece nos logs da plataforma de cursos como campo estruturado, mas não está no painel de filtros do Explorer, e o time quer passar a filtrar por ele sem mudar a emissão dos logs. Qual é o caminho?",
        "explanation": "A facet nasce na interface a partir do próprio log: abre-se o log no Explorer, clica-se no atributo e ele é promovido a facet, passando a filtrar com valores e contagens. O índice novo define retenção e não promove atributo, a coluna só exibe o valor na lista sem permitir filtro e o texto livre casa conteúdo sem a precisão de atributo. Nada na emissão dos logs precisa mudar.",
        "topic": "Facets e measures",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Criar a facet a partir do atributo no painel do log",
                true
            ],
            [
                "Criar um índice novo só para logs com esse atributo",
                false
            ],
            [
                "Adicionar uma coluna com o atributo na lista do Explorer",
                false
            ],
            [
                "Buscar o atributo como texto livre em todas as consultas",
                false
            ]
        ]
    },
    {
        "statement": "Todo sábado o plantonista da fintech refaz a mesma consulta longa de erros do app mobile, com os mesmos filtros, colunas e intervalo, antes de abrir o turno. Qual recurso do Explorer elimina esse retrabalho e o que ele guarda?",
        "explanation": "A saved view guarda a consulta: query, filtros, intervalo e apresentação, reabrindo tudo com um clique no início de cada turno. O exclusion filter descarta logs na ingestão e mudaria o dado em vez da vista, o log monitor alerta sobre condições e o Live Tail transmite o agora sem nada guardado. Só a saved view elimina o redigitar sem tocar no índice.",
        "topic": "Saved views",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Saved view, que guarda a consulta com filtros e colunas",
                true
            ],
            [
                "Exclusion filter, que corta os logs irrelevantes do índice",
                false
            ],
            [
                "Log monitor, que repete a consulta e avisa por e-mail",
                false
            ],
            [
                "Live Tail, que mantém o stream da consulta sempre aberto",
                false
            ]
        ]
    },
    {
        "statement": "Ao investigar um crash do worker de transcodificação, o engenheiro achou a linha do erro e quer entender o que o processo registrou imediatamente antes e depois dela, sem montar query nova. Qual recurso do painel do log entrega isso?",
        "explanation": "O contexto traz as linhas de antes e depois daquele log, da mesma origem, mostrando o que precedeu o crash sem query adicional. O trace correlaciona pela requisição quando há APM, a saved view reabre consulta e o Live Tail mostra o agora, não a vizinhança de um log passado. Muitos erros são a segunda linha de uma história que começa antes, e é isso que o contexto expõe.",
        "topic": "Contexto do log",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "O contexto, com as linhas vizinhas do mesmo host ou serviço",
                true
            ],
            [
                "O trace distribuído da requisição que gerou o log",
                false
            ],
            [
                "A saved view do serviço com a janela de tempo ampliada em horas",
                false
            ],
            [
                "O Live Tail do host com o stream pausado no momento",
                false
            ]
        ]
    },
    {
        "statement": "A regulamentação exige que os logs de auditoria da corretora fiquem pesquisáveis por 45 dias, enquanto os logs de aplicação podem sair da busca em 7 dias, e o time quer gerenciar os dois prazos de forma independente. Qual mecanismo do Datadog dá retenção por classe de log?",
        "explanation": "Os logs entram em índices com filtro e retenção próprios, então um índice de auditoria com 45 dias e outro de aplicação com 7 dias cumprem os dois prazos de forma independente. A saved view guarda consulta e não estende busca nenhuma, o exclusion filter descarta linhas na ingestão sem noção de prazo e uma retenção global única viola a exigência. Retenção é propriedade do índice que recebe o log.",
        "topic": "Log indexes",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Índices separados, cada um com filtro e retenção próprios",
                true
            ],
            [
                "Saved views distintas para auditoria e aplicação",
                false
            ],
            [
                "Exclusion filters no índice com prazos diferentes por consulta",
                false
            ],
            [
                "Uma única retenção global igual para todos os logs",
                false
            ]
        ]
    },
    {
        "statement": "O time de SRE cortou as linhas do serviço de probe com um exclusion filter no índice e precisa confirmar, para um debug pontual, quais recursos ainda enxergam essas linhas depois do corte. Quais recursos continuam alcançando os logs do probe? (Selecione TRÊS opções.)",
        "explanation": "O exclusion filter corta na indexação, então tudo que depende do índice perde as linhas: Explorer, facets e patterns não veem o probe. O volume segue ingerido, e por isso o Live Tail transmite o fluxo ao vivo, a métrica gerada continua computada na ingestão e o archive recebe o conteúdo em arquivo .json.zst. Esses três caminhos sobrevivem ao corte.",
        "topic": "Exclusion filters",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "O Live Tail com a query do probe durante o fluxo",
                true
            ],
            [
                "Uma métrica gerada de logs com a query do probe",
                true
            ],
            [
                "O archive dos logs ingeridos, em arquivo .json.zst",
                true
            ],
            [
                "O Log Explorer com a query do probe na janela do corte",
                false
            ],
            [
                "Os patterns do Explorer sobre o serviço de probe",
                false
            ]
        ]
    },
    {
        "statement": "Os logs debug dos testes de carga mensais representam metade do volume indexado e ninguém precisa buscá-los depois. O time quer poder vê-los durante o teste e manter as métricas de contagem que já existem, reduzindo o custo de indexação. Qual ação atende tudo isso?",
        "explanation": "O exclusion filter com a query dos logs debug descarta as linhas antes de indexar, derrubando o custo, e o que sobrevive é exatamente o que o time precisa: o Live Tail para ver o teste ao vivo e as métricas geradas, computadas na ingestão. O NOT nas consultas só esconde a vista sem mudar o custo, reduzir retenção continua indexando tudo e a saved view não mexe em dado nenhum. Corte de indexação é feito na ingestão.",
        "topic": "Exclusion filters",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Exclusion filter com a query dos logs debug do teste",
                true
            ],
            [
                "Cláusula NOT nos dashboards para esconder o teste",
                false
            ],
            [
                "Reduzir a retenção do índice de logs durante o mês do teste",
                false
            ],
            [
                "Salvar uma saved view sem os logs do teste de carga",
                false
            ]
        ]
    },
    {
        "statement": "O time está listando o que consegue fazer no Live Tail durante o plantão de sexta à noite. Quais afirmações descrevem corretamente o recurso? (Selecione DUAS opções.)",
        "explanation": "O Live Tail filtra o fluxo ao vivo com a mesma query do Explorer e pode ser pausado para ler uma linha sem perder o resto de vista. Ele não consulta passado, não agrega o fluxo em patterns e não mexe em retenção, que é propriedade do índice. Histórico e agregação moram no Log Explorer.",
        "topic": "Live Tail",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Aceita a mesma sintaxe de busca do Log Explorer",
                true
            ],
            [
                "Permite pausar o stream para ler uma linha específica",
                true
            ],
            [
                "Consulta o histórico indexado das últimas 24 horas",
                false
            ],
            [
                "Agrega o fluxo recebido em patterns durante a transmissão",
                false
            ],
            [
                "Estende a retenção dos logs que passa pelo stream",
                false
            ]
        ]
    },
    {
        "statement": "Na análise dos erros de ontem do e-commerce de móveis, as linhas do ambiente de homolog se misturaram às de produção e poluem a distribuição. O time quer tirá-las apenas desta análise, sem decisão permanente sobre o dado. O que fazer?",
        "explanation": "O NOT na query exclui as linhas apenas desta vista: os logs seguem indexados, pagos e encontráveis por qualquer outra consulta, que é a flexibilidade que o cenário pede. O exclusion filter descartaria na ingestão, decisão permanente e sem volta, a retenção não remove linhas da análise corrente e a amostragem não existe como filtro de consulta. Exclusão temporária se faz na análise; corte econômico se faz na ingestão.",
        "topic": "Filtrar e excluir na análise",
        "domain": "Log Analysis",
        "options": [
            [
                "Excluir com NOT env:homolog na própria query",
                true
            ],
            [
                "Criar exclusion filter no índice para env:homolog",
                false
            ],
            [
                "Reduzir a retenção do índice do ambiente de homolog",
                false
            ],
            [
                "Amostrar o fluxo de homolog com uma fração menor",
                false
            ]
        ]
    },
    {
        "statement": "Na pré-venda de ingressos, o serviço de matrículas gerou 400 mil linhas de erro com mensagens quase idênticas, mudando apenas ids e nomes. A coordenadora quer saber qual erro domina o volume antes de delegar a investigação. Qual agregação responde?",
        "explanation": "Patterns comprime mensagens semelhantes num template, com as partes variáveis como marcadores e a contagem de cada padrão, expondo o erro dominante das 400 mil linhas. Timeseries mostra quando, top list mostra onde por atributo e log stream mostra casos individuais; nenhum deles diz qual mensagem domina. Clicando o padrão do topo, a investigação desce para os logs daquele grupo.",
        "topic": "Patterns",
        "domain": "Log Analysis",
        "options": [
            [
                "Patterns, que agrupa as linhas por template e conta cada padrão",
                true
            ],
            [
                "Timeseries, que plota a contagem de erros ao longo do tempo",
                false
            ],
            [
                "Top list de service, que ranqueia os serviços com mais erros no período",
                false
            ],
            [
                "Log stream, que mostra as linhas individuais da janela do pico",
                false
            ]
        ]
    },
    {
        "statement": "Na retrospectiva do incidente ficaram duas perguntas: qual mensagem de erro é a mais frequente e qual serviço mais erra. Qual par de formas de análise responde as duas, na ordem?",
        "explanation": "Patterns agrupa por template de mensagem e responde qual erro é mais frequente; top values com group by em service conta por valor de atributo e responde qual serviço mais erra. Trocar os papéis inverte as respostas, timeseries e log stream mostram tempo e caso individual, e group by host responde por máquina. Mensagem é template; serviço é valor de atributo.",
        "topic": "Patterns e top values",
        "domain": "Log Analysis",
        "options": [
            [
                "Patterns para a mensagem e top values de service para o serviço",
                true
            ],
            [
                "Top values de service para a mensagem e patterns para o serviço",
                false
            ],
            [
                "Timeseries para a mensagem e log stream para o serviço",
                false
            ],
            [
                "Group by host para as duas perguntas, variando a janela",
                false
            ]
        ]
    },
    {
        "statement": "Durante a renovação dos certificados, erros apareceram em várias máquinas do cluster e o time quer saber se o problema está concentrado em um host ou espalhado por todos, com um ranking imediato. Qual configuração do Explorer entrega isso?",
        "explanation": "O group by host conta os logs da query por máquina e o ranking mostra na hora se o erro está em um host ou em todos. Patterns responderia por template de mensagem, timeseries mostraria a evolução no tempo sem distinguir máquinas e o texto livre não agrega nada. Contagem por valor de atributo é exatamente o papel do group by.",
        "topic": "Group by",
        "domain": "Log Analysis",
        "options": [
            [
                "Group by host com a contagem de logs da query de erro",
                true
            ],
            [
                "Patterns das mensagens de erro da janela da renovação",
                false
            ],
            [
                "Timeseries da contagem de erros sem nenhum agrupamento",
                false
            ],
            [
                "Busca em texto livre pela palavra certificado no período",
                false
            ]
        ]
    },
    {
        "statement": "O player de vídeo emite tempo_render_ms como atributo numérico e o time quer saber qual serviço tem a pior média de render, e não qual deles gera mais linhas. Qual agregação do Explorer responde a essa pergunta?",
        "explanation": "A pergunta é sobre um número por grupo, então a measure com avg agrupada por service devolve a média de render de cada serviço. A contagem e o top values ranqueiam por volume de linhas, que mede ruído e não lentidão, e patterns agrupa mensagens sem agregar valor numérico. Filtrar por facet e agregar por measure é a combinação correta.",
        "topic": "Measures agregadas",
        "domain": "Log Analysis",
        "options": [
            [
                "Medida avg de @tempo_render_ms agrupada por service",
                true
            ],
            [
                "Contagem de logs por grupo com group by service no período",
                false
            ],
            [
                "Top values de service pela contagem de linhas",
                false
            ],
            [
                "Patterns das mensagens que carregam o valor",
                false
            ]
        ]
    },
    {
        "statement": "A página interna de status do banco digital precisa de um gráfico no dashboard com a evolução da contagem de erros do serviço de transferências por hora, alimentado pela consulta de logs e sempre atualizado. Qual widget é esse?",
        "explanation": "O timeseries plota a contagem da query de logs ao longo do tempo, com um grupo por query, e é o widget do quando. A top list ranqueia valores de atributo, o log stream mostra linhas individuais e a table apresenta agregações em colunas sem ser a evolução temporal pedida. Evolução por hora é série temporal.",
        "topic": "Widgets de dashboard",
        "domain": "Log Analysis",
        "options": [
            [
                "Timeseries com a query de erro do serviço",
                true
            ],
            [
                "Top list com a contagem de erro por serviço",
                false
            ],
            [
                "Log stream com a query de erro pausada",
                false
            ],
            [
                "Table com a contagem por hora e por serviço",
                false
            ]
        ]
    },
    {
        "statement": "O relatório semanal de API precisa dos dez endpoints com mais erros 4xx no gateway, em ranking, vivo no dashboard do time. Qual widget entrega exatamente essa lista?",
        "explanation": "A top list mostra os valores mais frequentes de um atributo dentro da query e da janela, exatamente o ranking dos endpoints com mais 4xx. Timeseries mostra evolução no tempo, log stream mostra linhas individuais e patterns agrupa por template de mensagem, não por endpoint. Ranking de atributo é o papel da top list.",
        "topic": "Widgets de dashboard",
        "domain": "Log Analysis",
        "options": [
            [
                "Top list com a query de 4xx agrupada por endpoint",
                true
            ],
            [
                "Timeseries com a contagem de 4xx por dia da semana",
                false
            ],
            [
                "Log stream com a query de 4xx da semana pausada",
                false
            ],
            [
                "Patterns das mensagens de 4xx da semana inteira",
                false
            ]
        ]
    },
    {
        "statement": "No mural do centro de operações, o time quer as linhas de erro do serviço de login chegando ao vivo na tela durante a janela de mudança, com opção de pausar para ler. Qual widget fornece as linhas individuais no dashboard?",
        "explanation": "O log stream é o único dos widgets que mostra o log concreto, com mensagem e atributos, atualizando conforme chega e com pausa para leitura. Os outros três trabalham com valores agregados: contagem no tempo, ranking de atributo e medidas em colunas. Linha individual no dashboard é log stream.",
        "topic": "Widgets de dashboard",
        "domain": "Log Analysis",
        "options": [
            [
                "Log stream com a query de erro do login",
                true
            ],
            [
                "Timeseries da contagem de erro por minuto",
                false
            ],
            [
                "Top list dos hosts com mais erros agora",
                false
            ],
            [
                "Table com a média de erros por host e minuto",
                false
            ]
        ]
    },
    {
        "statement": "A análise de falhas do aplicativo precisa cruzar duas dimensões, versão do app e região do usuário, com a média de uma measure em cada combinação. Qual widget apresenta agregação com duas dimensões e medidas em colunas?",
        "explanation": "A table apresenta agregações em linhas e colunas, com group por duas dimensões e medidas calculadas por célula, que é o cruzamento pedido. Timeseries plota evolução no tempo, top list ranqueia uma dimensão só e log stream mostra linhas individuais sem agregar. Duas dimensões com medida é o caso clássico da table.",
        "topic": "Widgets de dashboard",
        "domain": "Log Analysis",
        "options": [
            [
                "Table com group por versão e região e a measure na coluna",
                true
            ],
            [
                "Timeseries com a contagem por versão na janela da falha",
                false
            ],
            [
                "Top list das versões com maior contagem de erro na região",
                false
            ],
            [
                "Log stream das linhas da versão mais afetada pela falha",
                false
            ]
        ]
    },
    {
        "statement": "O número de sessões caiu 30% e o período tem meio milhão de linhas de log. O time quer a abordagem correta para achar a causa sem se afogar em linhas. Quais práticas fazem parte da análise correta? (Selecione DUAS opções.)",
        "explanation": "Com volume alto, o caminho é começar pelo agregado, que mostra forma, volume e concentração do conjunto, e descer para a linha individual apenas para confirmar o caso. Ler meio milhão de linhas em ordem não escala, exportar tira a investigação da ferramenta sem agregar nada e esperar o Live Tail perde o episódio que já aconteceu. O agregado detecta e prioriza; a linha explica.",
        "topic": "Linhas contra agregado",
        "domain": "Log Analysis",
        "options": [
            [
                "Começar pelo agregado para achar forma e concentração",
                true
            ],
            [
                "Descer para a linha individual só para confirmar o caso",
                true
            ],
            [
                "Ler as linhas em ordem de timestamp até achar diferente",
                false
            ],
            [
                "Exportar tudo e abrir em planilha fora do Datadog",
                false
            ],
            [
                "Aguardar o próximo pico no Live Tail com o stream pausado",
                false
            ]
        ]
    },
    {
        "statement": "O gráfico de latência do serviço de recomendação mostrou um pico às 14h32 e o time quer usar os logs para explicar o que aconteceu naquele momento. Qual é o próximo passo correto?",
        "explanation": "A correlação da métrica para o log leva as tags comuns, principalmente service, e o intervalo do pico para o Log Explorer, onde os logs do momento explicam o que a métrica mediu. Buscar o dia inteiro sem filtro afoga em ruído, deixar o Live Tail aberto perde o episódio passado e exportar o gráfico não traz o porquê. A tag service é a ponte entre os pilares.",
        "topic": "Correlação com métricas",
        "domain": "Log Analysis",
        "options": [
            [
                "Abrir o Log Explorer com a tag do serviço na janela do pico",
                true
            ],
            [
                "Buscar todos os logs do dia inteiro sem nenhum filtro de origem",
                false
            ],
            [
                "Deixar o Live Tail aberto esperando o próximo pico igual",
                false
            ],
            [
                "Exportar o gráfico de latência e anexar no ticket do pico",
                false
            ]
        ]
    },
    {
        "statement": "No trace de uma requisição lenta do carrinho, o time quer ver os logs emitidos por aquela requisição específica junto da span, sem montar query manual. O que habilita esse salto do trace para os logs?",
        "explanation": "A biblioteca de tracing injeta o identificador da requisição, o trace_id, nos logs da aplicação, e a visualização do trace usa esse identificador para trazer as linhas daquela requisição. Não há cópia de mensagem nem índice compartilhado, e a facet de host alinha origem, não identidade de requisição. É o trace_id viajando no log que fecha o ciclo entre trace e log.",
        "topic": "Correlação com traces",
        "domain": "Log Analysis",
        "options": [
            [
                "O trace_id injetado no log pela biblioteca de tracing",
                true
            ],
            [
                "A cópia da mensagem do log no nome da operação da span",
                false
            ],
            [
                "A métrica gerada da span guardada no mesmo índice",
                false
            ],
            [
                "A facet de host compartilhada entre Agent e APM",
                false
            ]
        ]
    },
    {
        "statement": "O salto do gráfico de erros para os logs do serviço de busca nunca aparece na interface, embora logs e métricas existam. A investigação mostrou que os logs chegam com o atributo servico e as métricas com a tag service. Qual é a causa e a correção?",
        "explanation": "A correlação entre pilares depende de identidade comum, e a chave primária é a tag service igual em logs, métricas e traces; com a tag divergente, a interface não tem ponte para oferecer o salto. O caminho é alinhar a emissão, por exemplo remapeando o atributo para service no pipeline com o service remapper. Trace_id é requisito do salto trace-log, não do gráfico para log, e retenção e Live Tail não são a causa.",
        "topic": "Correlação com métricas e traces",
        "domain": "Log Analysis",
        "options": [
            [
                "Tags divergentes quebram a correlação; alinhar o atributo com o service remapper",
                true
            ],
            [
                "Falta o trace_id injetado nos logs; ativar a biblioteca de tracing no serviço de busca",
                false
            ],
            [
                "A retenção do índice é curta; ampliar a janela de busca no Explorer",
                false
            ],
            [
                "O Live Tail não suporta saltos; abrir o Explorer com saved view",
                false
            ]
        ]
    },
    {
        "statement": "Encerrado o incidente de disponibilidade, o time vai documentar o que aconteceu e manter a vigília contínua do serviço. Quais afirmações alinham corretamente notebook e dashboard? (Selecione DUAS opções.)",
        "explanation": "O notebook é a casa da história: células de texto narram cada etapa e células de consulta trazem as evidências, com o tempo de cada célula fixado no momento do incidente. O dashboard é a casa do estado: widgets vigiam o agora e se atualizam sozinhos. Relato passo a passo não é papel do dashboard, vigília não é papel do notebook e retenção é propriedade do índice, não do documento.",
        "topic": "Notebooks",
        "domain": "Log Analysis",
        "options": [
            [
                "Notebook narra a investigação em células de texto e consulta",
                true
            ],
            [
                "Dashboard mostra o estado corrente com widgets atualizados",
                true
            ],
            [
                "Notebook substitui os monitores de log durante a vigília",
                false
            ],
            [
                "Dashboard é o formato certo do relato passo a passo do incidente",
                false
            ],
            [
                "Notebook estende a retenção dos logs citados nas células",
                false
            ]
        ]
    },
    {
        "statement": "A plataforma de ingressos caiu durante a pré-venda e o time montará a análise no Log Explorer: 600 mil linhas de erro na última hora. Quais passos fazem parte da análise correta? (Selecione DUAS opções.)",
        "explanation": "Patterns comprime as 600 mil linhas em templates e expõe o erro dominante, e o group by service mostra onde o erro se concentra, priorizando o próximo passo do funil. Exportar tira a análise da ferramenta sem agregar nada, mexer na retenção não ajuda a investigação corrente e criar exclusion filter agora cortaria da indexação justamente a evidência do incidente. A análise começa pelo agregado e desce para a linha.",
        "topic": "Agregações do Explorer",
        "domain": "Log Analysis",
        "options": [
            [
                "Abrir patterns para achar o template dominante do período",
                true
            ],
            [
                "Fazer group by service para ver onde o erro se concentra",
                true
            ],
            [
                "Exportar as 600 mil linhas para analisar fora do Datadog",
                false
            ],
            [
                "Reduzir a retenção do índice para conter o custo do incidente",
                false
            ],
            [
                "Criar exclusion filter imediatamente para cortar o fluxo",
                false
            ]
        ]
    },
    {
        "statement": "A equipe do checkout criou a query service:checkout status:error no Datadog e quer ser avisada sempre que mais de 25 erros ocorrerem em qualquer janela de 5 minutos, com a configuração mais direta possível. Qual tipo de monitor atende?",
        "explanation": "Contagem de logs que casam com uma query contra um limite numa janela definida é o caso direto do log threshold monitor: query, agregação, janela de 5 minutos e valor de disparo. O outlier compara grupos entre si e dispensa número alvo, o cluster vigia padrões de mensagem e não volume, e a métrica de CPU responde outro problema que não o de erros no log.",
        "topic": "Log threshold monitor",
        "domain": "Log Utilization",
        "options": [
            [
                "Log threshold com query e janela de 5 minutos",
                true
            ],
            [
                "Log outlier agrupado por região do deploy",
                false
            ],
            [
                "Log cluster sobre o padrão das mensagens de erro",
                false
            ],
            [
                "Monitor de métrica de CPU dos hosts do checkout",
                false
            ]
        ]
    },
    {
        "statement": "Ontem a equipe de plataforma adicionou no índice principal um exclusion filter que descarta os logs com a tag team:qa. Na mesma hora, o monitor de log que vigiava essa query parou de disparar, embora os eventos continuem sendo gerados nos hosts. Qual é a explicação correta?",
        "explanation": "O exclusion filter descarta logs na ingestão, antes da indexação, e o monitor de log avalia somente logs indexados: sem eventos no índice, a query do monitor para de casar e o monitor fica mudo. Não existe downtime automático disparado por filtro, e um filtro não cria exigência de facet novo nem altera a janela de avaliação de monitor algum.",
        "topic": "Monitores de log",
        "domain": "Log Utilization",
        "options": [
            [
                "O filtro tirou do índice os logs que o monitor avalia",
                true
            ],
            [
                "O monitor entrou em downtime automático programado pela plataforma",
                false
            ],
            [
                "A query do monitor passou a exigir um facet novo",
                false
            ],
            [
                "O filtro dobrou a janela de avaliação do monitor",
                false
            ]
        ]
    },
    {
        "statement": "O volume normal de erros do serviço de pedidos varia muito entre horário de pico e madrugada, então nenhum limite absoluto serve. O time quer detectar quando um único worker do pool começa a falhar bem mais que os colegas do mesmo conjunto. Qual monitor escolher?",
        "explanation": "O outlier monitor compara o comportamento dos grupos entre si e acusa o grupo que destoou, régua que funciona quando nenhum limite absoluto serve. Threshold exige o número fixo que o cenário descarta, cluster agrupa padrões de mensagem em vez de comparar workers e No Data detecta ausência total de logs, não um componente destoando.",
        "topic": "Log outlier monitor",
        "domain": "Log Utilization",
        "options": [
            [
                "Log outlier com os grupos formados por worker",
                true
            ],
            [
                "Log threshold com limite fixo de erros por hora",
                false
            ],
            [
                "Log cluster sobre o texto das mensagens de erro",
                false
            ],
            [
                "Monitor de No Data com janela de uma hora",
                false
            ]
        ]
    },
    {
        "statement": "Depois de cada deploy aparece, com frequência, um erro inédito que só é descoberto dias depois, pela reclamação do cliente. O time quer ser avisado na hora quando um padrão de mensagem novo começa a ocorrer nos logs do serviço. Qual tipo de monitor resolve?",
        "explanation": "O log cluster monitor trabalha sobre padrões de mensagem agrupados e detecta o padrão novo ou anômalo quando ele começa a ocorrer, exatamente o erro inédito que surge após o deploy. Threshold conta volume sem distinguir mensagem nova de conhecida, outlier compara grupos entre si e a métrica de requests não enxerga o texto do log.",
        "topic": "Log cluster monitor",
        "domain": "Log Utilization",
        "options": [
            [
                "Log cluster, que detecta padrões novos de mensagem",
                true
            ],
            [
                "Log threshold com limite de contagem na janela de uma hora",
                false
            ],
            [
                "Log outlier comparando os hosts entre si",
                false
            ],
            [
                "Monitor de métrica do total de requests",
                false
            ]
        ]
    },
    {
        "statement": "O monitor de erros usa janela de avaliação de 1 hora e limite de 100. Um pico de 80 erros concentrado em um único minuto, seguido de silêncio, não disparou o alerta. Qual é a causa e qual é o ajuste correto?",
        "explanation": "Janela longa dilui pico curto: os 80 erros de um único minuto se espalham pela hora e a contagem da janela nunca rompe o limite de 100. Encurtar a janela, para 5 minutos por exemplo, faz a concentração romper o limite e disparar o alerta. O monitor não ignora picos por padrão, a janela não está curta demais e o limite vale para o alert, não só para o warning.",
        "topic": "Janela de avaliação",
        "domain": "Log Utilization",
        "options": [
            [
                "O pico se diluiu na janela de 1 hora; reduzir a janela",
                true
            ],
            [
                "O monitor ignora picos por padrão; criar um monitor novo",
                false
            ],
            [
                "A janela é muito curta; aumentar para 2 horas",
                false
            ],
            [
                "O limite vale só para warning; recriar o threshold",
                false
            ]
        ]
    },
    {
        "statement": "Um monitor de log dispara acima de 20 erros e volta para OK assim que a contagem cai para 19, disparando de novo na sequência, num ciclo de ida e volta que inunda o canal do time. Qual configuração resolve o problema?",
        "explanation": "O ciclo de ida e volta é o monitor piscante clássico: o valor oscila em volta do limite e cada retorno a OK dispara notificação. O recovery threshold, configurado abaixo do limiar de disparo, como abaixo de 4, exige queda de verdade antes de recuperar. Aumentar o limite só atrasa o disparo, trocar o canal não muda o comportamento e No Data resolve ausência de dados.",
        "topic": "Recovery threshold",
        "domain": "Log Utilization",
        "options": [
            [
                "Recovery threshold abaixo do limiar de disparo",
                true
            ],
            [
                "Aumentar o limite de alerta de 20 para 40 erros",
                false
            ],
            [
                "Trocar o canal de notificação para email",
                false
            ],
            [
                "Ativar No Data no lugar do alert threshold",
                false
            ]
        ]
    },
    {
        "statement": "O importador batch roda à noite e emite um log para cada lote processado. O time quer ser alertado quando o processo morrer e parar de emitir qualquer log, antes que o cliente perceba no dia seguinte. Qual condição no monitor de log entrega isso?",
        "explanation": "Com a condição below 1 na contagem de logs que casam com a query, a ausência de eventos na janela é ela mesma o gatilho: o processo morto que parou de logar faz o monitor disparar. Contagem alta captura volume e não silêncio, warning na média histórica não detecta a parada e a query negativa continua dependendo de logs chegando para casar.",
        "topic": "Condição below 1",
        "domain": "Log Utilization",
        "options": [
            [
                "Contagem de logs below 1 na janela de avaliação",
                true
            ],
            [
                "Contagem above 1000 na janela para capturar travamentos",
                false
            ],
            [
                "Warning acima da média histórica da semana",
                false
            ],
            [
                "Query negativa excluindo o status info",
                false
            ]
        ]
    },
    {
        "statement": "Quais dois fatos valem para monitores de log no Datadog? (Selecione DUAS opções.)",
        "explanation": "O monitor de log roda sobre o índice, então avalia somente logs indexados: o que o exclusion filter descartou é invisível para ele. E a janela de avaliação é limitada, ferramenta de detecção e não de história longa. As demais invertem esses fatos: log descartado não é avaliado, a query usa a mesma sintaxe do Log Explorer e não existe dependência de métrica gerada para o monitor existir.",
        "topic": "Monitores de log",
        "domain": "Log Utilization",
        "options": [
            [
                "A avaliação considera somente os logs indexados",
                true
            ],
            [
                "A janela de avaliação é limitada, não serve para história longa",
                true
            ],
            [
                "O monitor avalia também os logs descartados do índice",
                false
            ],
            [
                "A query do monitor usa sintaxe própria, distinta da do Log Explorer",
                false
            ],
            [
                "O monitor só funciona com métricas geradas de logs",
                false
            ]
        ]
    },
    {
        "statement": "A política do time manda acionar a página do plantonista quando o monitor de log disparar, usando a integração já configurada na conta. Qual menção na mensagem do monitor entrega a página?",
        "explanation": "PagerDuty é o canal de página: a menção @pagerduty seguida do serviço configurado abre o incidente que acorda o plantonista. A menção @slack avisa o canal integrado, @webhook dispara um HTTP POST para sistema interno e um handle genérico de página não corresponde a integração reconhecida nas menções do Datadog.",
        "topic": "@menções",
        "domain": "Log Utilization",
        "options": [
            [
                "@pagerduty-checkout",
                true
            ],
            [
                "@slack-oncall-checkout",
                false
            ],
            [
                "@webhook-pager-checkout",
                false
            ],
            [
                "@page-plantao-checkout",
                false
            ]
        ]
    },
    {
        "statement": "A mensagem do monitor precisa informar o valor medido no disparo e o limite que foi rompido, preenchidos automaticamente pelo Datadog. Qual par de template variables usar?",
        "explanation": "{{value}} entrega o valor medido no momento do disparo e {{threshold}} o limite configurado que foi rompido, ambos preenchidos pelo Datadog na notificação. {{query}} traz a query vigiada, {{host.name}} o grupo que disparou e nenhuma delas informa o número medido contra o limite.",
        "topic": "Template variables",
        "domain": "Log Utilization",
        "options": [
            [
                "{{value}} e {{threshold}}",
                true
            ],
            [
                "{{query}} e {{value}}",
                false
            ],
            [
                "{{host.name}} e {{value}}",
                false
            ],
            [
                "{{threshold}} e {{query}}",
                false
            ]
        ]
    },
    {
        "statement": "Num monitor de log agrupado por env, a mensagem deve acionar o PagerDuty apenas quando o grupo que disparou for env:prod, e avisar apenas o Slack em qualquer outro ambiente, sempre na mesma mensagem. Qual construção entrega isso?",
        "explanation": "A conditional variable por tag avalia a tag do grupo que disparou: {{#is_env \"prod\"}} inclui a menção do PagerDuty somente quando o grupo é de produção, e o bloco invertido cuida dos outros ambientes, tudo numa mensagem só. Downtime silencia janela programada e não escolhe destinatário por tag, {{value}} preenche número e não filtra canal, e empurrar a decisão para um webhook externo deixa a lógica fora do monitor.",
        "topic": "Conditional variables",
        "domain": "Log Utilization",
        "options": [
            [
                "{{#is_env \"prod\"}} com o PagerDuty dentro do bloco",
                true
            ],
            [
                "Downtime recorrente programado nos ambientes fora de produção",
                false
            ],
            [
                "{{value}} comparado a um número dentro da mensagem",
                false
            ],
            [
                "Webhook único que escolhe o canal no destino final",
                false
            ]
        ]
    },
    {
        "statement": "Durante a janela de manutenção do sábado, o deploy gera erros transitórios em staging e em produção ao mesmo tempo. O time quer silenciar somente staging, mantendo os alertas de produção ativos. Qual configuração entrega esse recorte?",
        "explanation": "O downtime aceita escopo por tags: silencia os grupos env:staging e deixa os de produção tocando no mesmo monitor, que segue avaliando e registrando estados. Downtime global silenciaria produção junto, desligar o monitor perde a avaliação e depende de alguém religar, e exclusion filter tiraria o log do índice, quebrando o alerta de produção também.",
        "topic": "Downtime",
        "domain": "Log Utilization",
        "options": [
            [
                "Downtime com escopo env:staging no mesmo monitor",
                true
            ],
            [
                "Downtime global de 24 horas em todos os monitores",
                false
            ],
            [
                "Desligar o monitor durante toda a janela de manutenção",
                false
            ],
            [
                "Exclusion filter que descarte erros do fim de semana",
                false
            ]
        ]
    },
    {
        "statement": "Cada log de pedido do serviço faturamento carrega o atributo numérico valor_bruto, e o time precisa do total faturado por hora em um dashboard. Qual forma de métrica gerada entrega a soma?",
        "explanation": "Somar o valor numérico de um atributo dos logs casados é gauge com measure valor_bruto e agregação sum: a métrica agrega o número dentro da linha. Count contaria quantos pedidos ocorreram e não quanto eles somam, avg devolveria a média em vez do total e group by sobre o atributo em um count criaria uma série por valor, não a soma.",
        "topic": "Métricas geradas",
        "domain": "Log Utilization",
        "options": [
            [
                "Gauge com measure valor_bruto e agregação sum",
                true
            ],
            [
                "Count da query de pedidos agrupada por hora",
                false
            ],
            [
                "Gauge com measure valor_bruto e agregação avg",
                false
            ],
            [
                "Count com group by do atributo valor_bruto",
                false
            ]
        ]
    },
    {
        "statement": "Os logs de healthcheck foram excluídos da indexação por um exclusion filter, mas já existia uma métrica gerada de count sobre eles alimentando um dashboard. O que acontece com a série da métrica?",
        "explanation": "A métrica gerada é calculada no momento da ingestão, sobre todo log ingerido, antes da decisão de indexar: o exclusion filter tira o log do índice, mas a série segue recebendo pontos. O que desaparece é o log na busca do Explorer, não a métrica, e não existe conversão automática de tipo nem perda parcial de eventos.",
        "topic": "Métricas geradas",
        "domain": "Log Utilization",
        "options": [
            [
                "Continua alimentada, pois a métrica nasce na ingestão",
                true
            ],
            [
                "Para de receber pontos até que o filtro seja removido do índice",
                false
            ],
            [
                "Passa a registrar apenas metade dos eventos",
                false
            ],
            [
                "É convertida para gauge pelo próprio Datadog",
                false
            ]
        ]
    },
    {
        "statement": "A métrica gerada de taxa de erro foi criada com group by por request_id e o número de séries explodiu, inflando custom metrics e a conta. Qual é a violação cometida e qual é a correção recomendada?",
        "explanation": "Group by de alta cardinalidade cria uma série por combinação de valores, e identificador como request_id gera uma série por requisição, explodindo custom metrics e a conta. A correção é agrupar por dimensão de negócio, como service e env, e deixar identificador para busca de log. Rollup, tipo da métrica e a query de filtro não mudam o número de séries criadas.",
        "topic": "Cardinalidade do group by",
        "domain": "Log Utilization",
        "options": [
            [
                "Alta cardinalidade no group by; usar dimensão de negócio",
                true
            ],
            [
                "Janela de rollup curta; aumentar o intervalo de rollup da métrica",
                false
            ],
            [
                "Tipo count inadequado; trocar para gauge com avg",
                false
            ],
            [
                "Query ampla demais; remover o filtro status:error",
                false
            ]
        ]
    },
    {
        "statement": "O contrato com o cliente exige guardar dois anos de logs de transação, mas a busca diária usa no máximo a última semana, e o índice atual guarda 15 dias. Qual peça entrega a exigência sem pagar indexação de dois anos?",
        "explanation": "O archive encaminha todo log ingerido, indexado ou não, em JSON comprimido para um bucket da própria conta, e a retenção passa a ser a política do bucket, que cobre dois anos sem custo de indexação. Quando precisar do log antigo, rehydrate ou archive search traz o recorte de volta. Índice com 24 meses pagaria indexação de história que ninguém busca, export manual é pontual e métrica gerada guarda série, não o log.",
        "topic": "Log archives",
        "domain": "Log Utilization",
        "options": [
            [
                "Archive no bucket da própria conta com política longa",
                true
            ],
            [
                "Índice novo com retenção de 24 meses para as transações",
                false
            ],
            [
                "Export manual mensal da busca de transações",
                false
            ],
            [
                "Métrica gerada com group by por dia do calendário",
                false
            ]
        ]
    },
    {
        "statement": "Quais dois fatos valem para métricas geradas de logs no Datadog? (Selecione DUAS opções.)",
        "explanation": "A métrica gerada nasce de uma query de log e é calculada na ingestão, sobre todo log ingerido, antes da decisão de indexar. Por isso o log excluído da indexação por um exclusion filter continua alimentando a série. As demais invertem a mecânica: não exige log indexado, alimenta dashboards e monitores de métrica como métrica comum e suporta count e gauge com measure.",
        "topic": "Métricas geradas",
        "domain": "Log Utilization",
        "options": [
            [
                "São calculadas na ingestão, sobre todo log ingerido",
                true
            ],
            [
                "Log excluído da indexação continua alimentando a série",
                true
            ],
            [
                "Exigem que o log permaneça indexado no índice para ser contado",
                false
            ],
            [
                "Servem apenas para dashboards, não para monitores",
                false
            ],
            [
                "Só suportam a agregação count de linhas de log",
                false
            ]
        ]
    },
    {
        "statement": "Sobre os caminhos de saída de logs no Datadog, como archive, forwarding e export manual, quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "O archive roda na ingestão e encaminha todo log ingerido, indexado ou não, para o bucket configurado na sua conta, em S3, GCS ou Azure Storage. O forwarding entrega logs continuamente a destinos externos, como o SIEM da casa de segurança. As demais erram: archive não exige filtro, export manual é pontual e não pipeline contínuo, e a rehydration não apaga nada do bucket.",
        "topic": "Exportação e arquivamento",
        "domain": "Log Utilization",
        "options": [
            [
                "O archive encaminha todo log ingerido, indexado ou não",
                true
            ],
            [
                "O forwarding entrega logs continuamente a um SIEM externo",
                true
            ],
            [
                "O archive arquiva somente o que casa com filtro obrigatório",
                false
            ],
            [
                "O export manual é a forma contínua de alimentar um data lake",
                false
            ],
            [
                "A rehydration apaga os arquivos do bucket após reidratar",
                false
            ]
        ]
    },
    {
        "statement": "A conta de logs tem duas pontas: o volume que entra na plataforma e o que fica pesquisável no índice. Quais duas afirmações associam corretamente cada ação à ponta que ela corta? (Selecione DUAS opções.)",
        "explanation": "Só deixa de ser ingerido o que não é enviado: filtrar na origem, no Agent ou na aplicação, e desligar o DEBUG esquecido cortam a ingestão. O exclusion filter age depois, na decisão de indexação, e corta somente a indexação. Retenção menor reduz o tempo pesquisável, classe fria do archive barateia o storage e nenhum dos dois mexe no volume que entra.",
        "topic": "Custo de ingestão e indexação",
        "domain": "Log Utilization",
        "options": [
            [
                "Filtrar na origem e desligar o DEBUG reduzem a ingestão",
                true
            ],
            [
                "O exclusion filter reduz a indexação, não a ingestão",
                true
            ],
            [
                "O exclusion filter reduz a ingestão e a indexação juntas",
                false
            ],
            [
                "Encurtar a retenção do índice reduz a ingestão diária",
                false
            ],
            [
                "Mandar o archive para classe fria reduz a ingestão",
                false
            ]
        ]
    },
    {
        "statement": "Para conter a conta de logs, o time avaliou cinco medidas. Quais três estão alinhadas com o desenho econômico recomendado, de pagar pelo que se busca? (Selecione TRÊS opções.)",
        "explanation": "O desenho econômico recomendado corta a ingestão na origem, corta a indexação do que não se busca e preserva o valor em série antes de excluir. Desligar o DEBUG corta a ingestão, o exclusion filter sobre o access log de robôs corta a indexação e a métrica gerada antes da exclusão mantém o sinal dos healthcheck. Aumentar retenção encarece o índice e indexar tudo sem filtro contradiz o princípio de pagar pelo que se busca.",
        "topic": "Custo de ingestão e indexação",
        "domain": "Log Utilization",
        "options": [
            [
                "Desligar o DEBUG esquecido em produção para cortar a ingestão",
                true
            ],
            [
                "Excluir da indexação o access log de robôs com exclusion filter",
                true
            ],
            [
                "Gerar métrica dos healthcheck antes de excluir da indexação",
                true
            ],
            [
                "Aumentar a retenção do índice principal de 15 dias para um ano",
                false
            ],
            [
                "Indexar tudo sem filtro nenhum e contar com o archive para baratear a conta",
                false
            ]
        ]
    },
    {
        "statement": "Uma frota nova de hosts recebeu o Agent e os conf.d de logs foram criados, mas nenhum log de arquivo chega: a seção Logs Agent nem aparece no comando de status. Qual é a primeira verificação do checklist?",
        "explanation": "Sem a seção Logs Agent no status, a coleta de logs do Agent não está ativada: o campo logs_enabled no datadog.yaml, ou a env DD_LOGS_ENABLED em contêiner, é o liga do coletor e o primeiro item do checklist. Índice, pipeline e régua do Explorer agem depois da entrega, que nem começou a acontecer.",
        "topic": "logs_enabled",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Se a coleta de logs está ativada no datadog.yaml",
                true
            ],
            [
                "Se o índice de destino tem retenção suficiente",
                false
            ],
            [
                "Se o pipeline da fonte tem date remapper válido",
                false
            ],
            [
                "Se o Log Explorer está com a régua de tempo certa",
                false
            ]
        ]
    },
    {
        "statement": "Investigando logs que não chegam, o engenheiro quer ver, no próprio host, cada fonte de log configurada, o arquivo seguido e os erros de leitura do coletor. Qual comando traz esse retrato?",
        "explanation": "O comando de status do Agent traz a seção Logs Agent com cada fonte configurada, o arquivo seguido e os erros de leitura do coletor. O flare empacota diagnóstico para o suporte, o journalctl mostra o log do serviço em si e o health devolve um veredito curto, sem detalhe por fonte de log.",
        "topic": "datadog-agent status",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "datadog-agent status, na seção Logs Agent",
                true
            ],
            [
                "datadog-agent flare, que empacota pro suporte",
                false
            ],
            [
                "journalctl -u datadog-agent, que lê o journal",
                false
            ],
            [
                "datadog-agent health, veredito resumido",
                false
            ]
        ]
    },
    {
        "statement": "O arquivo /var/log/faturamento/app.log pertence ao root com modo 600, e o Agent roda como usuário dd-agent. Qual teste confirma se a permissão é o impedimento da coleta?",
        "explanation": "O Agent roda como usuário dd-agent, então o teste direto é ler o arquivo com esse usuário: se o head falha com Permission denied, o coletor também não consegue ler, e o erro fica registrado no agent.log. Ler como root não prova nada sobre o usuário do Agent, reinstalar com administrador é solução errada para um escopo de leitura e copiar o log para o conf.d não é mecanismo de coleta.",
        "topic": "Permissão de leitura",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Rodar head no arquivo como usuário dd-agent",
                true
            ],
            [
                "Ler o arquivo como root e conferir o conteúdo",
                false
            ],
            [
                "Reinstalar o Agent com um usuário administrador",
                false
            ],
            [
                "Copiar o log para dentro do conf.d da fonte",
                false
            ]
        ]
    },
    {
        "statement": "No cluster, um pod grava os logs da aplicação em arquivo dentro do contêiner, em vez do stdout, e nada chega ao Datadog. Qual ajuste resolve a coleta?",
        "explanation": "A coleta de contêiner pelo Agent do node lê o stdout por padrão; aplicação gravando em arquivo dentro do contêiner exige a label com.datadoghq.ad.logs com a seção de logs e o path do arquivo. Retenção do índice não traz log que não foi coletado, Grok Parser estrutura linha que chega e não faz coleta, e um segundo Agent dentro do pod foge do desenho de Agent por node.",
        "topic": "Logs de contêineres",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Label com.datadoghq.ad.logs com o path do arquivo",
                true
            ],
            [
                "Aumentar a retenção do índice de logs de contêiner",
                false
            ],
            [
                "Criar um pipeline com Grok Parser para o stdout",
                false
            ],
            [
                "Instalar um segundo Agent dentro do próprio pod",
                false
            ]
        ]
    },
    {
        "statement": "Depois de 40 minutos de queda de rede, os logs do incidente chegaram amontoados no horário da reconexão, e não no horário em que os eventos ocorreram. O que explica o sintoma e qual processor corrige a linha do tempo?",
        "explanation": "Durante a queda, o buffer local acumulou os eventos e despejou de uma vez na reconexão: a rajada aparece como spike de ingestão no horário em que a conexão voltou. Sem date remapper apontando o atributo de data certo, vale a hora de recepção e a linha do tempo fica amontoada. Status remapper trata severidade, exclusion filter descarta e não ordena, e archive search consulta o passado sem corrigir carimbo.",
        "topic": "Logs atrasados",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "O buffer despejou na reconexão; date remapper corrige",
                true
            ],
            [
                "O relógio do host atrasou; status remapper corrige",
                false
            ],
            [
                "A coleta duplicou os eventos; exclusion filter corrige",
                false
            ],
            [
                "A retenção curta agrupou; archive search corrige",
                false
            ]
        ]
    },
    {
        "statement": "Todo log do serviço pedidos aparece exatamente duas vezes no Log Explorer, com o mesmo timestamp e a mesma mensagem em origens diferentes. Qual é a causa canônica desse sintoma?",
        "explanation": "Duplicata exata quase sempre são duas fontes coletando o mesmo arquivo, como o Agent do host e um encaminhador de nuvem entregando os mesmos eventos por caminhos diferentes. Reinício do Agent não duplica evento na ingestão, retenção dobrada não gera cópia e o monitor de log lê o índice, sem reenviar nada.",
        "topic": "Logs duplicados",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Duas fontes coletando o mesmo arquivo de log",
                true
            ],
            [
                "O Agent reiniciando em intervalos regulares",
                false
            ],
            [
                "O índice com a retenção configurada dobrada",
                false
            ],
            [
                "O monitor de log reenviando cada evento casado",
                false
            ]
        ]
    },
    {
        "statement": "O campo codigo_erro não existe nos logs do serviço, embora o Grok Parser do pipeline esteja configurado para extraí-lo. Qual é a primeira ação recomendada?",
        "explanation": "A causa provável do campo ausente é a regra que não casa com a linha atual, e o simulador do pipeline mostra exatamente o que casa e o que fica de fora usando uma amostra real da linha. Reinstalar o Agent não mexe no parse, e índice novo e retenção mudam armazenamento, não extração de atributo.",
        "topic": "Grok Parser",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Colar amostra real da linha no simulador de regra",
                true
            ],
            [
                "Reinstalar o Agent no host onde o serviço roda",
                false
            ],
            [
                "Criar um índice exclusivo para os logs do serviço",
                false
            ],
            [
                "Encurtar a retenção do índice que recebe os logs",
                false
            ]
        ]
    },
    {
        "statement": "Um campo esperado não aparece nos logs de uma fonte que chega normalmente ao Explorer. Quais duas causas canônicas explicam o parse ausente? (Selecione DUAS opções.)",
        "explanation": "O parse ausente tem duas causas canônicas: a regra Grok que não casa com a linha, deixando o log cru sem os atributos, e o remapper que aponta um atributo que não existe naquele pipeline, como date remapper para timestamp quando o parser extrai data_evento. Indexação, retenção e nível de severidade não interferem na extração de atributos.",
        "topic": "Parse ausente",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "A regra Grok não casa com o formato atual da linha",
                true
            ],
            [
                "Um remapper aponta um atributo que não existe",
                true
            ],
            [
                "O log não está sendo indexado no índice principal",
                false
            ],
            [
                "A retenção do índice é menor que a janela de busca",
                false
            ],
            [
                "O serviço passou a emitir logs em nível DEBUG",
                false
            ]
        ]
    },
    {
        "statement": "Logs de arquivo de um host não chegam ao Datadog. Quais duas verificações fazem parte do checklist canônico dessa situação? (Selecione DUAS opções.)",
        "explanation": "O checklist canônico de logs que não chegam começa na coleta: logs_enabled ativado e restart do Agent depois de editar o conf.d são dois passos clássicos, junto com path do arquivo e permissão de leitura. Cardinalidade de métrica gerada, classe do bucket de archive e downtime de monitor pertencem a outros domínios e não fazem o log chegar.",
        "topic": "Checklist de ingestão",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Se a coleta de logs está ativada no Agent",
                true
            ],
            [
                "Se o Agent foi reiniciado depois de editar o conf.d",
                true
            ],
            [
                "Se a cardinalidade do group by da métrica gerada está alta",
                false
            ],
            [
                "Se o bucket do archive está em classe fria",
                false
            ],
            [
                "Se o monitor de log tem downtime programado",
                false
            ]
        ]
    },
    {
        "statement": "O checklist de ingestão inteiro passou, o log existe no host e o mistério continua. Qual comando empacota configuração e logs do Agent, com segredos mascarados, para abrir um caso com o suporte do Datadog?",
        "explanation": "O flare empacota configuração e logs do Agent, com segredos mascarados, para abrir um caso com o suporte do Datadog quando o diagnóstico local esgotou. O status mostra o estado corrente por fonte, o journalctl lê o log do serviço e o health resume o veredito, nenhum deles prepara pacote para envio.",
        "topic": "datadog-agent flare",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "datadog-agent flare",
                true
            ],
            [
                "datadog-agent status",
                false
            ],
            [
                "journalctl -u datadog-agent",
                false
            ],
            [
                "datadog-agent health",
                false
            ]
        ]
    },
    {
        "statement": "A Aurora Foods vai substituir o emissor de texto plano da aplicação de pedidos por um emissor JSON e quer que service, severidade e timestamp do evento cheguem como atributos reconhecidos sem depender de processors no pipeline. Qual prática na emissão garante isso?",
        "explanation": "A convenção de standard attributes define nomes reconhecidos como atributos reservados, então o log JSON nasce pronto para busca, facet e agregação sem remappers no pipeline. Concatenar todos os valores em um campo único destrói justamente a estrutura que a busca por atributo precisa, e manter o corpo como texto ou JSON escapado empurra o trabalho de volta para o Grok Parser. A escolha feita na emissão é o que decide o tamanho do processamento na plataforma. Emitir com os nomes da convenção une as duas frentes: estrutura na origem e pipeline enxuto depois.",
        "topic": "Standard attributes",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Emitir os campos já com os nomes da convenção de standard attributes",
                true
            ],
            [
                "Concatenar todos os valores em um único campo message dentro do JSON",
                false
            ],
            [
                "Manter o corpo como texto e escrever regra Grok para cada serviço novo",
                false
            ],
            [
                "Emitir o JSON como string escapada e deixar o parse para o pipeline",
                false
            ]
        ]
    },
    {
        "statement": "No gateway da PagCash, falhas de pagamento são logadas com nível WARN e o texto 'pagamento falhou' na mensagem. O monitor de logs configurado com a query status:error nunca dispara e o time quer a causa raiz resolvida de forma duradoura. Qual ação atende?",
        "explanation": "O status remapper apenas aponta qual atributo existente vira a severidade oficial do log; ele não reclassifica um WARN como error com base no texto da mensagem. Trocar o monitor para alertar sobre WARN mascara o sintoma e o exclusion filter descarta linha em vez de corrigir a severidade. A causa raiz está na emissão: evento com impacto de negócio precisa nascer com nível error na origem. Com o nível certo no emissor, monitor, busca e agregação passam a enxergar a falha ao mesmo tempo.",
        "topic": "Níveis de severidade",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Corrigir a emissão para logar falha de negócio como error na origem",
                true
            ],
            [
                "Criar um status remapper que promova WARN para error no pipeline",
                false
            ],
            [
                "Trocar o monitor para alertar sobre WARN e deixar a emissão como está",
                false
            ],
            [
                "Adicionar um exclusion filter para os WARN e alertar o que sobrar",
                false
            ]
        ]
    },
    {
        "statement": "O legado da Frota Azul escreve uma linha por evento sem horário nenhum no corpo do log; a hora só existe como metadado de escrita do arquivo. Num incidente com buffer no caminho de entrega, a reconstrução da linha do tempo saiu torta. Qual é a limitação e o que corrigir na emissão?",
        "explanation": "O timestamp oficial do log vem de um atributo de data do próprio evento; sem esse atributo, vale a hora em que o Datadog recebeu a linha. Com buffer no caminho, recepção e fato divergem e a investigação amontoa o incidente no momento do despejo. O date remapper só oficializa uma data que existe como atributo, não a extrai do sistema de arquivos, e o Agent não carimba a hora do fato na linha. Corrigir é tarefa da emissão: logar a hora do evento na própria linha para o pipeline poder oficializá-la.",
        "topic": "Timestamp do evento",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Vale a hora de recepção; a emissão deve incluir a hora do fato",
                true
            ],
            [
                "O date remapper extrai a hora do arquivo e a ordenação já está correta",
                false
            ],
            [
                "A hora de recepção é sempre igual à do fato quando o Agent está no ar",
                false
            ],
            [
                "O Agent carimba cada linha com o relógio sincronizado do host de origem",
                false
            ]
        ]
    },
    {
        "statement": "A Kariri Cloud roda no mesmo host um serviço legado que emite syslog em texto e um serviço novo que emite JSON, com nomes de campo diferentes. O time quer buscar os dois com a mesma query no estilo service:api status:error. Quais práticas apoiam esse objetivo? (Selecione DUAS opções.)",
        "explanation": "A query comum só funciona quando os dois formatos desembocam nos mesmos atributos reservados. Um pipeline por fonte, com os remappers apontando os campos que cada formato expõe, leva texto e JSON para o mesmo vocabulário de service e status. No lado da emissão, seguir a convenção de standard attributes nos campos do JSON novo reduz o trabalho de remapeamento desde o início. Separar por índices não une a busca, forçar texto plano desperdiça a estrutura que o JSON já traz e abrir mão de atributos mata a query no enunciado.",
        "topic": "Formatos heterogêneos",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Apontar os remappers de cada pipeline para os campos de cada formato",
                true
            ],
            [
                "Seguir a convenção de standard attributes nos campos do JSON novo",
                true
            ],
            [
                "Forçar o serviço novo a emitir texto plano igual ao formato do legado",
                false
            ],
            [
                "Criar dois índices separados na conta, um para cada formato de log",
                false
            ],
            [
                "Abrir mão de atributos e buscar os dois serviços só com texto livre",
                false
            ]
        ]
    },
    {
        "statement": "O suporte da SaúdeViva precisa reconstituir o histórico de ações de um usuário específico durante um incidente, cruzando logs com traces. O que precisa existir na emissão dos eventos para viabilizar essa investigação por usuário?",
        "explanation": "Filtrar por usuário exige que o identificador viaje como campo estruturado em cada evento, no padrão dos standard attributes como user.id. Com o campo presente, ele vira facet de busca e amarra a correlação com métricas e traces pela tag comum. Citar o nome dentro da mensagem de texto só permite busca frágil por string, sem facet nem correlação. Métrica de contagem agrega mas não reconstrói histórico e índice dedicado organiza armazenamento sem criar o dado que falta.",
        "topic": "Contexto do evento",
        "domain": "Logging Fundamentals",
        "options": [
            [
                "Campo estruturado com o identificador do usuário em cada evento",
                true
            ],
            [
                "Contagem de eventos por usuário derivada como métrica de log",
                false
            ],
            [
                "O nome do usuário citado dentro do texto da mensagem do log",
                false
            ],
            [
                "Um índice dedicado somente para logs ligados a ações de usuário",
                false
            ]
        ]
    },
    {
        "statement": "Na OrbitPay, o pipeline do log legado de texto tem um Grok Parser que extrai nivel, app e data_evento da linha, seguido de service remapper, status remapper e date remapper apontando esses atributos extraídos. Por que os remappers precisam vir depois do Grok no pipeline?",
        "explanation": "Os processors de um pipeline executam em ordem, e os remappers enxergam apenas atributos que já existem no log no momento em que rodam. O service remapper aponta um nome de atributo; se executar antes do Grok, o campo ainda não nasceu e não há o que remapear, deixando o log com service genérico, status bruto e hora de recepção. Depois do parse, os atributos extraídos existem e cada remapper oficializa o seu. A validação com uma amostra real no pipeline mostra essa dependência na prática.",
        "topic": "Ordem dos processors",
        "domain": "Log Collection",
        "options": [
            [
                "Os remappers só enxergam atributos que já existem no log após o parse",
                true
            ],
            [
                "A ordem é apenas visual, pois os remappers rodam em paralelo na ingestão",
                false
            ],
            [
                "O Grok sobrescreveria os remappers se executasse por último no pipeline",
                false
            ],
            [
                "Os remappers rodam antes de tudo e o Grok apenas valida o resultado",
                false
            ]
        ]
    },
    {
        "statement": "A Turboflix migrou o emissor do serviço de vídeo de texto plano para JSON, com os campos svc, lvl e ts. O Grok Parser antigo parou de casar e a view salva service:video status:error voltou vazia. Quais ações resolvem? (Selecione DUAS opções.)",
        "explanation": "O log JSON chega com os atributos já estruturados, então a regra Grok do tempo do texto plano perdeu a utilidade e precisa sair do pipeline. O que sobra do pipeline são os remappers: service, status e date devem passar a apontar svc, lvl e ts para os atributos reservados voltarem a ser populados e a view salva voltar a achar os logs. Escrever um Grok novo para quebrar JSON é trabalho redundante, criar facet para svc não popula o atributo reservado service e reinstalar o Agent mexe numa camada que está sã, já que os logs chegam.",
        "topic": "Migração para JSON",
        "domain": "Log Collection",
        "options": [
            [
                "Apontar os remappers de service, status e date para os campos novos",
                true
            ],
            [
                "Remover do pipeline a regra Grok que espera o formato de texto antigo",
                true
            ],
            [
                "Escrever uma regra Grok nova para quebrar o corpo do JSON em atributos",
                false
            ],
            [
                "Criar um facet manual para svc e manter a busca por service:video",
                false
            ],
            [
                "Reinstalar o Agent com DD_LOGS_ENABLED true em todos os hosts de vídeo",
                false
            ]
        ]
    },
    {
        "statement": "No Kubernetes da Cesta Cheia, o deployment novo do checkout está saudável, as métricas do pod chegam, mas nenhum log aparece no Explorer. A investigação mostrou que a imagem nova grava em /var/log/app/api.log dentro do contêiner em vez de escrever no stdout. Qual ação resolve?",
        "explanation": "A coleta padrão de contêiner segue o stdout e stderr, então uma aplicação que grava em arquivo dentro do contêiner fica invisível para o caminho default. A label de autodiscovery com.datadoghq.ad.logs existe exatamente para declarar fontes extras de log por contêiner, com o path do arquivo. Como os outros pods do node entregam logs normalmente, logs_enabled e restart do Agent já estão cobertos, e um conf.d de arquivo no host não enxerga o sistema de arquivos interno do contêiner.",
        "topic": "Logs de contêineres",
        "domain": "Log Collection",
        "options": [
            [
                "Anotar o contêiner com a label com.datadoghq.ad.logs indicando o path",
                true
            ],
            [
                "Ativar logs_enabled no datadog.yaml do node onde o pod do checkout roda",
                false
            ],
            [
                "Reiniciar o Agent do node após conferir a permissão de leitura do dd-agent",
                false
            ],
            [
                "Criar um conf.d com type file no host apontando o mesmo arquivo do pod",
                false
            ]
        ]
    },
    {
        "statement": "A Zeus Bank roda aplicações em VMs EC2 com o Datadog Agent instalado e também serviços gerenciados da AWS em que não pode instalar agente nenhum. Quais caminhos completam a cobertura de logs da conta? (Selecione DUAS opções.)",
        "explanation": "A cobertura híbrida junta um caminho por lado: o Agent segue os arquivos e o stdout das aplicações nas VMs EC2 que ele alcança, e o Kinesis Data Firehose entrega ao Datadog os eventos dos serviços gerenciados que não recebem Agent. Instalar Agent por SSH dentro de um serviço gerenciado contradiz a restrição do cenário e não é possível, e logs_enabled num bastion não coleta nada dos serviços sem agente. Um metric stream transporta séries numéricas, não eventos de log. O Lambda Forwarder é a alternativa citada da doc para o mesmo lado do Firehose.",
        "topic": "Coleta híbrida na AWS",
        "domain": "Log Collection",
        "options": [
            [
                "O Agent das VMs EC2 seguindo os arquivos de log das aplicações",
                true
            ],
            [
                "O Kinesis Data Firehose entregando os logs dos serviços gerenciados",
                true
            ],
            [
                "Instalar o Agent por SSH dentro do serviço gerenciado de fila",
                false
            ],
            [
                "Habilitar logs_enabled somente no datadog.yaml de um host bastion da conta",
                false
            ],
            [
                "Um metric stream do CloudWatch enviando séries no lugar de eventos",
                false
            ]
        ]
    },
    {
        "statement": "A API da Loomi passou a emitir o token de sessão em texto claro dentro do log de acesso. A área de segurança exige que o segredo nunca transite até a plataforma, e o time já conhece o Sensitive Data Scanner. Qual escolha atende ao requisito?",
        "explanation": "O Sensitive Data Scanner age depois que o log já foi entregue à plataforma, mascarando ou substituindo o dado no processamento server-side; o segredo transitou e foi processado antes de qualquer mascaramento. A exigência de o valor nunca transitar só é atendida na origem: ofuscar o campo na própria aplicação ou nas regras de processamento do Agent impede a viagem desde o primeiro hop. O exclusion filter descarta a linha depois da entrega e a retenção curta apenas apaga rápido o que já foi enviado. Origem é a única fronteira antes do trânsito.",
        "topic": "Ofuscação na origem",
        "domain": "Log Collection",
        "options": [
            [
                "Ofuscar o campo na origem, na aplicação ou no processamento do Agent",
                true
            ],
            [
                "Configurar o Sensitive Data Scanner, que mascara antes da indexação",
                false
            ],
            [
                "Criar um exclusion filter que descarta as linhas com o token na chegada",
                false
            ],
            [
                "Reduzir a retenção do índice de destino para o mínimo permitido",
                false
            ]
        ]
    },
    {
        "statement": "Na VerdeMar, a query 'service:checkout and status:error' devolve lista vazia, mas o log com ERROR aparece na tela quando o filtro é removido. O que explica o resultado e qual é a correção imediata?",
        "explanation": "A sintaxe de busca exige operadores em maiúsculo: AND, OR e NOT. Escrito em minúsculo, o and vira um termo de texto livre da query em vez de operador lógico, e a busca deixa de casar o evento que está indexado. O sintoma de o log aparecer sem filtro já descarta coleta, indexação e exclusion filter, e não há por que criar facet para um atributo que filtra normalmente na primeira metade da query. Reescrever com AND maiúsculo devolve o resultado na hora.",
        "topic": "Sintaxe de busca",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "O and minúsculo vira texto da busca; reescrever com AND maiúsculo",
                true
            ],
            [
                "O atributo status não tem facet criado na conta; criar o facet",
                false
            ],
            [
                "Os logs de error foram cortados por um exclusion filter do índice",
                false
            ],
            [
                "A indexação dos erros demora; aguardar alguns minutos e refazer",
                false
            ]
        ]
    },
    {
        "statement": "No gateway da PagCash, a facet de rota alimenta o top list de endpoints, mas a média de duração por rota não agrega: o atributo duration_ms foi criado como facet comum. Qual é o problema e a correção?",
        "explanation": "Facet e measure servem a propósitos diferentes na busca: facet filtra e conta valores, measure agrega números com média, mínimo e máximo. duration_ms carrega valor numérico, então precisa existir como measure para as agregações de análise funcionarem. Transformar rota em measure é o erro inverso, pois rota é string de filtro, e o arithmetic processor do pipeline calcula novos atributos em vez de habilitar a agregação da busca. A correção é recriar o tipo do atributo na configuração de facets e measures.",
        "topic": "Facets x measures",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Facet não agrega números; recriar duration_ms como measure",
                true
            ],
            [
                "Measure não aceita string; converter a facet de rota em measure",
                false
            ],
            [
                "Falta um arithmetic processor no pipeline que calcule a média",
                false
            ],
            [
                "O índice atual não suporta agregação; criar um índice analítico",
                false
            ]
        ]
    },
    {
        "statement": "A Turboflix faz um deploy canário agora e precisa acompanhar os logs do novo pod no momento em que chegam; em seguida, vai investigar o efeito da mesma mudança na janela de ontem à noite. Quais escolhas servem a cada momento? (Selecione DUAS opções.)",
        "explanation": "A escolha da ferramenta segue o momento do evento. O Live Tail transmite os logs em stream durante o deploy, mostrando o canário no instante em que cada linha nasce. Para a janela de ontem, o Log Explorer é o histórico consultável: régua de tempo, query do serviço e facets reconstroem o que já passou. Live Tail não tem histórico para esticar, o Explorer pausado não vira stream ao vivo e patterns agrega conjuntos em vez de transmitir linha a linha.",
        "topic": "Live Tail x Log Explorer",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "Live Tail com filtro do serviço para acompanhar o deploy em tempo real",
                true
            ],
            [
                "Log Explorer com a janela de ontem e a query do serviço para investigar",
                true
            ],
            [
                "Live Tail com a régua de tempo esticada para rever a janela de ontem",
                false
            ],
            [
                "Log Explorer no modo pausado para transmitir os logs do deploy ao vivo",
                false
            ],
            [
                "Patterns transmitindo o stream do canário e agregando a cada linha nova",
                false
            ]
        ]
    },
    {
        "statement": "Na OrbitPay, a busca status:error não retorna o evento, mas abrindo o log a mensagem contém 'ERROR payment declined' em texto. O log chegou com o atributo de status valendo info. Onde está a causa e o que ajustar?",
        "explanation": "O atributo reservado de status só reflete a severidade que o status remapper aponta; a severidade real desta aplicação está apenas no texto da mensagem. Enquanto o remapper apontar um atributo que não carrega a severidade, ou nenhum, o log entra como info e a busca por status:error não o encontra, embora o Explorer pesquise texto da mensagem normalmente. A correção é no pipeline: apontar o status remapper para o atributo extraído que de fato representa o nível. Case do valor e política de índice não explicam info onde devia estar error.",
        "topic": "Status remapper",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "No status remapper, que aponta um atributo sem a severidade real",
                true
            ],
            [
                "No Explorer, que não consegue buscar texto dentro do campo message",
                false
            ],
            [
                "Na sintaxe, pois status:ERROR em maiúsculo casa mais que status:error",
                false
            ],
            [
                "No índice, que só indexa o status de logs acima de certo volume",
                false
            ]
        ]
    },
    {
        "statement": "Na Merkatus, a view salva service:pag status:error, que funcionava há meses, voltou vazia depois do release de ontem. A busca por texto livre com *pagamento recusado* ainda encontra os logs do serviço. Qual é a causa provável?",
        "explanation": "O texto livre achar os logs prova que coleta, entrega e indexação estão sãs: o problema é que os atributos que a view filtra deixaram de nascer. Release que muda o formato da linha é a causa clássica de a regra Grok parar de casar, e o log entra cru, com a mensagem inteira e sem service nem status extraídos. Um exclusion filter que cortasse os erros também os esconderia do texto livre, e facet apagado não explicaria o sumiço de todos os atributos ao mesmo tempo. A correção vem no pipeline, com a regra revalidada contra uma amostra do formato novo.",
        "topic": "View salva e parsing",
        "domain": "Log Searching & Filtering",
        "options": [
            [
                "O release mudou o formato da linha e a regra Grok parou de casar",
                true
            ],
            [
                "Um exclusion filter novo passou a cortar os erros na ingestão",
                false
            ],
            [
                "A coleta do serviço caiu e o Agent parou de entregar os arquivos",
                false
            ],
            [
                "O facet do status foi apagado por acidente durante o release",
                false
            ]
        ]
    },
    {
        "statement": "O monitor de taxa de erro da Cesta Cheia disparou às 9h12. Ao abrir a janela no Explorer, o time vê milhares de linhas info e alguns erros espalhados. Qual recurso expõe o padrão de erro dominante sem ler linha por linha?",
        "explanation": "O fluxo de incidente liga as frentes: o monitor acorda o time, o Explorer filtra a janela e a agregação faz a análise. Patterns agrupa as linhas por semelhança de mensagem e destaca o padrão dominante e as exceções, exatamente o que separa o erro real do ruído info. Top values de host mostra quem mais loga sem revelar o conteúdo, group by env compara ambientes sem agrupar mensagens e exportar CSV com grep é esforço manual fora da plataforma.",
        "topic": "Patterns",
        "domain": "Log Analysis",
        "options": [
            [
                "Patterns, que agrupa linhas semelhantes e destaca o padrão dominante",
                true
            ],
            [
                "Top values da facet de host, ordenando os hosts que mais emitiram linhas",
                false
            ],
            [
                "Group by env, comparando produção contra o ambiente de staging",
                false
            ],
            [
                "Exportar a busca em CSV e processar as linhas com grep local",
                false
            ]
        ]
    },
    {
        "statement": "O volume ingerido pela Zeus Bank dobrou no último mês e o time decidiu cortar o que não tem valor de busca. Qual análise no Explorer aponta o candidato natural ao primeiro corte?",
        "explanation": "Para decidir o corte é preciso quantificar quem puxa o volume, e o top values da facet de rota mostra a participação de cada endpoint na janela analisada. Um endpoint de healthcheck dominando a contagem é o candidato natural a exclusion filter ou filtragem na origem. A média da measure de duração mede latência e não volume, patterns restrito a erros ignora exatamente o ruído info que domina a ingestão e contagem manual de resultados não escala para um mês de dados.",
        "topic": "Top values",
        "domain": "Log Analysis",
        "options": [
            [
                "Top values da facet de rota com a participação de cada endpoint",
                true
            ],
            [
                "Média da measure de duração por rota na mesma janela do mês",
                false
            ],
            [
                "Patterns apenas das mensagens de erro, ignorando as linhas info",
                false
            ],
            [
                "Contagem manual dos resultados de uma busca por status:info",
                false
            ]
        ]
    },
    {
        "statement": "A SaúdeViva viu um pico de latência no gráfico de métrica do serviço de agendamento entre 15h e 15h20. Qual forma de usar os logs dessa janela aproveita a correlação nativa entre as frentes?",
        "explanation": "A correlação entre logs e métricas vive da tag comum: filtrando o widget de logs pelo mesmo service e pela mesma janela do pico, as duas frentes ficam lado a lado na mesma linguagem. A busca sem filtro varre a conta inteira e mistura serviços que nada têm com o pico. O Live Tail mostra o agora e o pico já passou, e o flare é pacote de diagnóstico do Agent, não ferramenta de investigação de aplicação.",
        "topic": "Correlação com métricas",
        "domain": "Log Analysis",
        "options": [
            [
                "Widget de logs filtrado pelo mesmo service na janela do pico",
                true
            ],
            [
                "Busca sem filtro em todos os índices da conta, varrendo tudo",
                false
            ],
            [
                "Live Tail aberto agora, esperando um pico de latência se repetir",
                false
            ],
            [
                "Flare do Agent para capturar os arquivos locais do host de origem",
                false
            ]
        ]
    },
    {
        "statement": "Na Kariri Cloud, depois de uma queda de rede de 25 minutos, o patterns da rajada mostra um suposto surto de erros às 14h20, horário da reconexão. O incidente real aconteceu às 13h55. Qual cuidado a análise exige antes de concluir?",
        "explanation": "Sem date remapper no pipeline da fonte, o timestamp oficial de cada log é a hora de recepção, e o buffer despejado às 14h20 carimbou a rajada inteira com o momento do despejo. A agregação do patterns então agrupou os erros do incidente sob o carimbo errado, fabricando um surto que não existiu naquele horário. Antes de concluir, a análise precisa do eixo corrigido: date remapper apontando a data do evento devolve cada linha à hora do fato. Duplicação tem rastro diferente, o mesmo evento duas vezes, e não desloca horários.",
        "topic": "Hora do fato na análise",
        "domain": "Log Analysis",
        "options": [
            [
                "A rajada vem carimbada pela hora de recepção, não pela do fato",
                true
            ],
            [
                "O patterns duplicou as linhas do buffer e conta cada erro duas vezes",
                false
            ],
            [
                "O surto é real, pois o Agent entrega os logs na ordem em que ocorreram",
                false
            ],
            [
                "A agregação do patterns ignora logs com mais de 15 minutos de atraso",
                false
            ]
        ]
    },
    {
        "statement": "O post-mortem da VerdeMar exige duas entregas: agrupar as mensagens de erro semelhantes da janela do incidente e apresentar a duração média das requisições por endpoint. Quais recursos do Explorer entregam essas análises? (Selecione DUAS opções.)",
        "explanation": "São duas agregações de naturezas diferentes sobre a mesma busca. Patterns agrupa as mensagens semelhantes e expõe o padrão dominante dos erros da janela. A duração média por endpoint é agregação numérica: exige o atributo de duração como measure e um group by pela facet de endpoint. Live Tail é stream do agora, exclusion filter descarta na ingestão em vez de analisar e status remapper corrige severidade de evento, não produz análise.",
        "topic": "Agregações no Explorer",
        "domain": "Log Analysis",
        "options": [
            [
                "Patterns sobre a busca de erros para agrupar mensagens semelhantes",
                true
            ],
            [
                "Média da measure de duração agrupada pela facet de endpoint",
                true
            ],
            [
                "Live Tail na janela do incidente, pausado no meio do agrupamento",
                false
            ],
            [
                "Exclusion filter temporário para reduzir a amostra antes da análise",
                false
            ],
            [
                "Status remapper para reclassificar os eventos da janela como error",
                false
            ]
        ]
    },
    {
        "statement": "O custo de logs da PagCash está alto: linhas de healthcheck representam 40% do volume ingerido, a auditoria exige dois anos de histórico consultável apenas em exceções e o time precisa manter o alerta de taxa de erro funcionando. Quais ações compõem a estratégia correta? (Selecione TRÊS opções.)",
        "explanation": "As três exigências pedem três alavancas diferentes, uma para cada. O exclusion filter tira da indexação o volume ruidoso dos healthchecks, cortando o custo de indexação. A métrica gerada a partir da query de erros deriva o sinal da ingestão e alimenta o monitor, então o alerta sobrevive mesmo com filtros apertados. O archive em armazenamento de objeto guarda a série longa para a auditoria, sem pagar dois anos de índice consultável. Aumentar retenção custa mais e um índice novo com a mesma política só muda a casa do custo.",
        "topic": "Controle de custo",
        "domain": "Log Utilization",
        "options": [
            [
                "Exclusion filter para tirar as linhas de healthcheck da indexação",
                true
            ],
            [
                "Métrica gerada a partir da query de erros para alimentar o monitor",
                true
            ],
            [
                "Archive em armazenamento de objeto para a série longa da auditoria",
                true
            ],
            [
                "Aumentar a retenção dos índices atuais para cobrir os dois anos",
                false
            ],
            [
                "Criar um índice novo com a mesma política e migrar os healthchecks",
                false
            ]
        ]
    },
    {
        "statement": "No Frota Azul, o monitor de logs com a query service:risc status:error nunca disparou, embora os erros existam na aplicação. Os logs desse serviço foram cortados da indexação por um exclusion filter que o time quer manter, pois o volume era ruidoso. Qual recurso devolve o alerta sem perder a economia?",
        "explanation": "Um monitor de log consulta o que está indexado, e o exclusion filter tira exatamente esses logs da indexação, deixando o monitor cego para sempre. A saída que mantém o filtro é trocar a base do alerta: a métrica gerada a partir da query de erros é computada na ingestão e segue existindo para o que o filtro não indexa, então um monitor sobre essa métrica enxerga os erros com a economia intacta. Outlier de volume mede outra coisa, downtime apenas silencia e retenção maior não devolve à busca o que o filtro descarta.",
        "topic": "Exclusion filter x monitors",
        "domain": "Log Utilization",
        "options": [
            [
                "Monitor sobre a métrica gerada da query de erros na ingestão",
                true
            ],
            [
                "Monitor de outlier sobre o volume ingerido do serviço de risco",
                false
            ],
            [
                "Downtime programado no monitor até a revisão do filtro no trimestre",
                false
            ],
            [
                "Retenção maior no índice para segurar os poucos erros que escaparem",
                false
            ]
        ]
    },
    {
        "statement": "A Merkatus quer no dashboard a série mensal de erros por serviço com quinze meses de história, mas o índice desses logs tem retenção de 30 dias. Qual recurso entrega a série longa sem inflar a retenção do índice?",
        "explanation": "A métrica gerada de log conta os eventos na ingestão e guarda a série com a retenção própria das métricas, independente da retenção do índice de origem. O dashboard e o monitor passam a consumir a série como qualquer métrica, sem depender de as linhas continuarem indexadas. O widget de log query só enxerga o que está indexado, aumentar a retenção do índice para quinze meses multiplica o custo e o rehydration do archive é ferramenta de auditoria pontual, não base para um dashboard vivo.",
        "topic": "Métricas geradas",
        "domain": "Log Utilization",
        "options": [
            [
                "Métrica gerada de log, cuja série vive com a retenção de métricas",
                true
            ],
            [
                "Widget de log query com busca nos últimos 30 dias repetida por mês",
                false
            ],
            [
                "Aumentar a retenção do índice para 15 meses e reindexar o passado",
                false
            ],
            [
                "Archive em S3 com rehydration completo a cada leitura do dashboard",
                false
            ]
        ]
    },
    {
        "statement": "O regulador da OrbitPay exige cinco anos de retenção de logs, com consulta esperada apenas na auditoria anual. Qual abordagem atende ao requisito sem manter cinco anos de índice consultável?",
        "explanation": "Indexar é pagar por consulta rápida durante toda a retenção, o que é desperdício para um dado consultado uma vez por ano. O archive em armazenamento de objeto guarda a série longa a custo baixo e o rehydration traz os logs de volta ao Datadog quando a auditoria pede, devolvendo busca e facets sobre a janela reidratada. Índice dedicado com retenção máxima ou um índice por ano mantêm o mesmo custo de indexação esticado no tempo, e CSV em storage perde atributos e não é pesquisável na plataforma.",
        "topic": "Archive e retenção",
        "domain": "Log Utilization",
        "options": [
            [
                "Archive em armazenamento de objeto e rehydration na auditoria",
                true
            ],
            [
                "Índice dedicado com retenção máxima para toda a série histórica",
                false
            ],
            [
                "Um índice novo por ano com a mesma política de retenção longa",
                false
            ],
            [
                "Exportação mensal em CSV guardada em storage de baixo custo",
                false
            ]
        ]
    },
    {
        "statement": "A Aurora Foods debate onde cortar o volume de healthcheck: na origem, no Agent, com exclusion filter ou com busca negativa no Explorer. Quais afirmações descrevem corretamente onde cada mecanismo age? (Selecione DUAS opções.)",
        "explanation": "Cada mecanismo age numa fronteira diferente do percurso do log. O exclusion filter descarta na ingestão, antes da indexação: economiza indexação e retenção, mas a entrega até a plataforma e o processamento já aconteceram. Filtrar na origem ou no Agent corta antes do trânsito, e é a economia que começa no primeiro hop. A query negativa salva só esconde linhas na busca, sem reduzir nada do que é indexado, nenhum filtro apaga retroativamente o que já está indexado e o Live Tail é visualização, não controle de ingestão.",
        "topic": "Onde filtrar logs",
        "domain": "Log Utilization",
        "options": [
            [
                "O exclusion filter descarta antes da indexação, mas depois da entrega",
                true
            ],
            [
                "Filtrar na origem ou no Agent também evita o trânsito do log",
                true
            ],
            [
                "Uma query negativa salva no Explorer reduz o volume indexado da conta",
                false
            ],
            [
                "O exclusion filter apaga retroativamente logs já indexados no índice",
                false
            ],
            [
                "Manter o Live Tail fechado fora do horário de pico reduz a ingestão",
                false
            ]
        ]
    },
    {
        "statement": "O Agent do Turboflix ficou fora do ar por 30 minutos durante um incidente real às 13h50. O alerta de erros só disparou às 14h20, quando a conexão voltou. O que explica o atraso do alerta e o que corrige a agregação no tempo?",
        "explanation": "Durante a queda o buffer local acumulou os eventos e, na reconexão, o acúmulo foi despejado de uma vez. Sem date remapper, o timestamp oficial de cada log é a hora de recepção, então o monitor agregou a rajada inteira sob as 14h20 e o alerta chegou atrasado em relação ao fato. Com o date remapper apontando o atributo de data do evento, cada log volta à hora do fato e tanto o alerta quanto a linha do tempo se corrigem. Relógio do Agent e duplicação de fontes produzem outros rastros, não esse deslocamento.",
        "topic": "Rajada pós-reconexão",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Vale a hora de recepção; date remapper oficializa a hora do fato",
                true
            ],
            [
                "O monitor agrega por minuto de ingestão sem chance de correção",
                false
            ],
            [
                "O relógio do Agent atrasou 30 minutos e precisa de sincronização",
                false
            ],
            [
                "A duplicação de fontes atrasou o cálculo do threshold do monitor",
                false
            ]
        ]
    },
    {
        "statement": "Na Loomi, cada evento de pagamento aparece exatamente duas vezes no Explorer: uma entrega com origem no Agent da VM EC2 e outra vinda do Lambda Forwarder inscrito no log group. Como confirmar a duplicidade e resolver de vez?",
        "explanation": "A duplicata clássica é dupla coleta sobre o mesmo evento, aqui o Agent do host e o encaminhador da nuvem entregando o mesmo conteúdo por caminhos diferentes. O rastro de confirmação é o mesmo timestamp e a mesma mensagem aparecendo em origens diferentes, o que uma busca por um trecho único da mensagem mostra imediatamente. A resolução é desligar uma das fontes, por exemplo remover o log group da inscrição do forwarder ou excluir o arquivo da coleta do Agent. Não existe deduplicação depois da ingestão para colar o que chegou duas vezes.",
        "topic": "Logs duplicados",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Mesmo timestamp e mensagem em origens diferentes; desligar uma fonte",
                true
            ],
            [
                "Mesagens distintas no mesmo host coletor; reinstalar o Agent da VM",
                false
            ],
            [
                "Volume de ingestão caindo pela metade; revisar o filtro do índice",
                false
            ],
            [
                "Status error duplicado por linha; ajustar o status remapper do pipeline",
                false
            ]
        ]
    },
    {
        "statement": "Na Merkatus, desde ontem nenhum log de healthcheck aparece no Explorer, enquanto erros e logs de negócio do mesmo serviço chegam normais. A seção Logs Agent do status mostra a fonte entregando e ontem foi criado um filtro novo no índice. Onde está a causa?",
        "explanation": "O quadro entrega sã com sumiço seletivo aponta para depois da ingestão: o filtro criado ontem no índice casa com a query dos healthchecks e os descarta antes da indexação. Path, permissão e logs_enabled são causas do host que derrubariam tudo daquele host, e não apenas um tipo de evento de um serviço que segue entregando o resto. A conferência é na configuração dos exclusion filters do índice de destino, ajustando a query do filtro para não engolir o que precisa continuar indexado.",
        "topic": "Exclusion filters",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "No exclusion filter do índice, que casa com a query de healthcheck",
                true
            ],
            [
                "No path do conf.d, que parou de apontar o arquivo após a rotação",
                false
            ],
            [
                "Na permissão do dd-agent, que perdeu a leitura do diretório de logs",
                false
            ],
            [
                "No logs_enabled, que voltou ao padrão desligado depois do restart",
                false
            ]
        ]
    },
    {
        "statement": "Os logs do Zeus Bank chegam ao Explorer, mas continuam crus: nem level, nem user, nem a data extraída aparecem como atributos. O pipeline tem um Grok Parser antigo e três remappers. Qual é a primeira ação de diagnóstico?",
        "explanation": "Log na tela com campo ausente é problema de pipeline, não de coleta, e o passo canônico é separar as camadas dentro do processamento. Abrir um log da fonte no Explorer mostra quais atributos existem de fato após o parse; se não nasceu nenhum, a suspeita é a regra Grok que não casa mais com a linha atual. Com a lista de atributos reais em mãos, o próximo passo é conferir remapper por remapper se o atributo apontado existe naquela amostra. Reinstalar Agent, mexer em retenção ou trocar índice não tocam em nada do parse.",
        "topic": "Pipeline sem parse",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Abrir um log da fonte e conferir quais atributos existem de fato",
                true
            ],
            [
                "Reinstalar o Agent do host que originou os logs sem atributos",
                false
            ],
            [
                "Aumentar a retenção do índice até o time refazer os remappers",
                false
            ],
            [
                "Criar um índice novo na conta e redirecionar o pipeline da fonte",
                false
            ]
        ]
    },
    {
        "statement": "Na VerdeMar, os logs das VMs EC2 com o Agent continuam chegando, mas os logs dos serviços gerenciados da AWS pararam depois de uma revisão de permissões na conta. Não há Agent nesse caminho. Qual é a primeira parada do diagnóstico?",
        "explanation": "Dois caminhos, dois lugares para investigar: o que tem Agent segue entregando, então o problema está no caminho da nuvem, que depende do Kinesis Data Firehose ou do Lambda Forwarder. Revisão de permissões recente é o gatilho clássico: o delivery stream ou a função perderam acesso de ler os log groups ou de entregar ao destino. Conferir logs_enabled, permissão de arquivo ou restart do Agent é checklist do mundo do host, que o cenário já mostra sadio por entrega contínua das VMs.",
        "topic": "Entrega na nuvem",
        "domain": "Log Troubleshooting",
        "options": [
            [
                "Configuração e permissões do Firehose ou do Lambda Forwarder",
                true
            ],
            [
                "O campo logs_enabled no datadog.yaml das VMs que seguem enviando",
                false
            ],
            [
                "A permissão de leitura do dd-agent nos arquivos de log das VMs",
                false
            ],
            [
                "O restart do Agent do node mais próximo dos serviços gerenciados",
                false
            ]
        ]
    }
];
