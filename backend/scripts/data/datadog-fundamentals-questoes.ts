// Banco de questões do simulado Datadog Fundamentals. Regras do banco: distratores da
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
        "statement": "A equipe de SRE de uma fintech quer um gráfico contínuo da taxa de erros 5xx por minuto nos últimos 14 dias e um alerta automático quando a taxa passar de 1%. Os serviços já emitem os dados necessários. Qual pilar da observabilidade atende as duas exigências com o menor esforço?",
        "explanation": "Métricas são números nomeados com carimbo de tempo, baratas de armazenar e rápidas de consultar: plotam o gráfico contínuo e alimentam o alerta por limite no mesmo modelo de dado. Logs guardam o detalhe do evento, mas exigiriam agregação pesada para virar série por minuto. Traces respondem por onde a requisição passou, não a taxa agregada no tempo. Eventos de auditoria registram mudanças na conta, não telemetria de serviço.",
        "topic": "Métricas",
        "domain": "Essential Concepts",
        "options": [
            [
                "Métricas numéricas com carimbo de tempo e tags",
                true
            ],
            [
                "Logs estruturados com parsing do campo status",
                false
            ],
            [
                "Traces com spans agregadas por endpoint",
                false
            ],
            [
                "Eventos de auditoria exportados pela API da conta",
                false
            ]
        ]
    },
    {
        "statement": "Um incidente foi causado por uma combinação nunca vista antes: cache expirado no meio de um lote de processamento e retry em cascata entre três serviços. Nenhum alerta existente cobria essa interação. O time quer entender o que a observabilidade agrega ao monitoramento que já roda em produção.",
        "explanation": "Observabilidade é poder investigar perguntas que ninguém previu, inspecionando o estado interno do sistema pelos dados que ele emite, exatamente o caso de uma falha por interação inédita. O monitoramento segue vigiando o previsto com alertas de limite e os dois convivem. Nenhuma das práticas garante alerta antecipado para toda combinação possível de falha, e a observabilidade não substitui os pilares: ela depende deles.",
        "topic": "Observabilidade",
        "domain": "Essential Concepts",
        "options": [
            [
                "Permite investigar perguntas que ninguém previu ao criar os alertas",
                true
            ],
            [
                "Substitui os alertas de limite por gráficos automáticos de tendência",
                false
            ],
            [
                "Garante alerta criado antecipadamente para toda falha futura possível",
                false
            ],
            [
                "Remove a necessidade de coletar logs e traces dos serviços em produção",
                false
            ]
        ]
    },
    {
        "statement": "O checkout de um e-commerce atravessa seis serviços e a latência p95 dobrou depois de um deploy. Os dashboards de CPU e memória de todos os hosts estão normais e o time precisa apontar o serviço exato da cadeia onde o tempo foi consumido. Qual pilar entrega essa resposta diretamente?",
        "explanation": "O trace registra o caminho completo da requisição e a duração de cada trecho em spans, apontando o serviço onde o tempo sumiu sem precisar adivinhar. Métricas por host mostram consumo de recurso, que o cenário já descartou como normais. Logs podem conter duração em linhas isoladas, mas não amarram a cadeia de chamadas entre os seis serviços. Monitores de latência avisam do sintoma, não localizam a origem.",
        "topic": "Traces",
        "domain": "Essential Concepts",
        "options": [
            [
                "Traces distribuídos com a duração de cada span",
                true
            ],
            [
                "Métricas de CPU e memória agregadas por serviço",
                false
            ],
            [
                "Logs estruturados com campo de duração em cada linha",
                false
            ],
            [
                "Monitores de latência configurados por endpoint",
                false
            ]
        ]
    },
    {
        "statement": "Um job de ETL demora o dobro do esperado depois da migração para um volume com throughput limitado. O disco está com 55% de espaço, a CPU em 30% de uso e não há atividade de swap. Qual é a próxima verificação da investigação?",
        "explanation": "Espaço e I/O são dimensões independentes do disco: com espaço sobrando, CPU ociosa e memória tranquila, a lentidão após trocar o volume aponta para saturação de I/O. Os confirmadores são iowait alto na CPU e latência de operação de disco acima do normal. Page cache não é problema e liberar espaço não muda o throughput de um volume saturado.",
        "topic": "I/O de disco",
        "domain": "Essential Concepts",
        "options": [
            [
                "iowait da CPU e a latência das operações de disco",
                true
            ],
            [
                "Espaço livre restante e o alerta de 90% do volume",
                false
            ],
            [
                "Tamanho do page cache acumulado no kernel do host",
                false
            ],
            [
                "Quantidade de processos dormindo no sistema operacional",
                false
            ]
        ]
    },
    {
        "statement": "Um servidor de aplicação ficou lento e o time suspeita de falta de memória de verdade, e não de efeito de cache. Quais duas evidências confirmam essa suspeita? (Selecione DUAS opções.)",
        "explanation": "Swap in/out crescendo indica páginas sendo movidas para o disco por falta de memória real, e memória disponível caindo de forma sustentada mostra o quanto ainda dá para alocar sem ir ao swap: o par confirma o diagnóstico. Page cache alto é memória liberável, não sintoma. Iowait alto aponta para disco e load acima dos núcleos, para disputa de CPU.",
        "topic": "Memória e swap",
        "domain": "Essential Concepts",
        "options": [
            [
                "Atividade de swap in/out crescendo ao longo do tempo",
                true
            ],
            [
                "Memória disponível caindo de forma sustentada",
                true
            ],
            [
                "Page cache ocupando a maior parte da memória do host",
                false
            ],
            [
                "Iowait alto com o throughput de disco em nível estável",
                false
            ],
            [
                "Load average acima do número de núcleos do host",
                false
            ]
        ]
    },
    {
        "statement": "Uma máquina com 16 núcleos mostra load average de 24 enquanto o uso de CPU marca 60%. O time precisa interpretar esse quadro antes de decidir upgrade. O que os números indicam?",
        "explanation": "Load average conta processos em execução mais os prontos para executar: acima do número de núcleos existe fila de espera por vaga de CPU, mesmo com uso percentual moderado, porque o percentual mede tempo de execução e não o tamanho da fila. Falta de memória apareceria como swap crescendo e disponível caindo. Defeito de hardware e subreporte não são a leitura padrão do load.",
        "topic": "Load average",
        "domain": "Essential Concepts",
        "options": [
            [
                "Há mais processos prontos para executar do que núcleos",
                true
            ],
            [
                "Os processos estão bloqueados esperando disco ou rede",
                false
            ],
            [
                "A CPU está com defeito e subreportando o uso real do host",
                false
            ],
            [
                "A memória acabou e o sistema está paginando sem parar",
                false
            ]
        ]
    },
    {
        "statement": "Durante uma janela de deploy às 3 da manhã, o serviço do Datadog Agent reiniciou e não voltou. De manhã, o time quer ler apenas as mensagens de erro daquela janela, no terminal e sem caçar arquivo. Qual comando entrega isso?",
        "explanation": "journalctl -u datadog-agent lê o log do serviço no journal do systemd e as opções de intervalo, como --since e --until, recortam exatamente a janela do incidente. O cat do agent.log exige procurar a hora manualmente num arquivo maior. flare coleta e envia diagnóstico ao suporte, e systemctl status mostra o estado atual da unidade, não o histórico da madrugada.",
        "topic": "journalctl",
        "domain": "Essential Concepts",
        "options": [
            [
                "journalctl -u datadog-agent --since \"03:00\" --until \"04:00\"",
                true
            ],
            [
                "cat /var/log/datadog/agent.log e procurar a janela manualmente",
                false
            ],
            [
                "systemctl status datadog-agent mesmo com a unidade parada",
                false
            ],
            [
                "sudo datadog-agent flare para abrir um caso com o suporte",
                false
            ]
        ]
    },
    {
        "statement": "O analista precisa saber quantas linhas com a palavra error existem no log do Agent, considerando variações de maiúsculas, e quer apenas o número final no terminal. Qual comando devolve exatamente isso?",
        "explanation": "grep -c conta as linhas que casam com o padrão e -i ignora maiúsculas e minúsculas, somando error e Error no mesmo total. less abre o arquivo para leitura interativa sem totalizar nada. tail recorta as últimas linhas sem filtrar por palavra e journalctl sem filtro não isola o termo nem devolve contagem.",
        "topic": "grep",
        "domain": "Essential Concepts",
        "options": [
            [
                "grep -c -i error /var/log/datadog/agent.log",
                true
            ],
            [
                "less /var/log/datadog/agent.log com busca interativa",
                false
            ],
            [
                "tail -n 100 /var/log/datadog/agent.log sem filtro",
                false
            ],
            [
                "journalctl -u datadog-agent -n 50 --no-pager",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um ajuste no datadog.yaml feito num editor configurado para inserir tabulação, o serviço do Agent não inicia e o journal aponta erro de parse no arquivo, citando a linha editada. Qual é a causa mais provável?",
        "explanation": "YAML define hierarquia por indentação com espaços e tabulação não é aceita como indentação: o editor que insere tab quebra o parse na linha editada, exatamente o que o journal aponta. Cerquilha é comentário válido e booleanos não exigem aspas. Vírgula sobrando é o defeito clássico de JSON, o formato da API, não do YAML de configuração.",
        "topic": "YAML",
        "domain": "Essential Concepts",
        "options": [
            [
                "Tabulação usada como indentação, inválida em YAML",
                true
            ],
            [
                "Vírgula sobrando no último item de uma lista do arquivo",
                false
            ],
            [
                "Comentário iniciado com cerquilha dentro do arquivo",
                false
            ],
            [
                "Aspas duplas faltando em valor booleano true da chave",
                false
            ]
        ]
    },
    {
        "statement": "O time revisou os conceitos de rede antes de começar a operar o Agent em produção. Quais duas afirmações sobre os protocolos do dia a dia do Agent estão corretas? (Selecione DUAS opções.)",
        "explanation": "O Agent entrega dados ao Datadog por HTTPS, que viaja sobre TCP na porta 443 de saída, e recebe métricas customizadas pelo DogStatsD em UDP, leve e sem handshake. UDP não garante entrega nem ordem de datagramas, é exatamente por isso que cabe em amostras de métrica. HTTP segue sobre TCP em qualquer rede e o handshake do TCP existe sempre, rede confiável ou não.",
        "topic": "TCP e UDP",
        "domain": "Essential Concepts",
        "options": [
            [
                "O HTTPS do Agent viaja sobre TCP de saída na porta 443",
                true
            ],
            [
                "O DogStatsD do Agent recebe métricas customizadas por UDP",
                true
            ],
            [
                "UDP garante a entrega ordenada dos datagramas enviados na rede",
                false
            ],
            [
                "HTTP em rede local troca o TCP por UDP por padrão",
                false
            ],
            [
                "TCP dispensa o handshake quando a rede é confiável",
                false
            ]
        ]
    },
    {
        "statement": "Uma empresa provisionou 40 VMs novas com Ubuntu e o time precisa instalar o Datadog Agent em todas. O analista júnior pergunta de onde vem o comando de instalação de uma linha com a credencial correta. O que responder?",
        "explanation": "A conta Datadog entrega o instalador de uma linha na página do Agent, nas configurações da organização, já com a API key e o site no lugar. Copiar de lá elimina erro de chave e de região em lote. O repositório da distribuição e o console de nuvem não conhecem a credencial da conta, e a documentação genérica nunca traz a chave da organização.",
        "topic": "Instalação do Agent",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Da página do Agent nas configurações da organização",
                true
            ],
            [
                "Do repositório público de pacotes da distribuição Linux",
                false
            ],
            [
                "Do portal de documentação, digitando a chave depois",
                false
            ],
            [
                "Do console do provedor de nuvem onde a VM nasceu",
                false
            ]
        ]
    },
    {
        "statement": "A frota da empresa mistura hosts Linux e Windows Server, e o time quer o mesmo nível de cobertura em ambos. Nos hosts Windows, como o Agent instalado roda e se mantém coletando?",
        "explanation": "No Windows o Agent é instalado pelo pacote MSI e roda como serviço do Windows, gerenciado pelo sistema operacional como qualquer serviço. O systemd é o gerenciador de serviços do Linux e WSL não é a forma de suporte para frota Windows. Agendador de tarefas e inicialização via registro não sustentam um processo contínuo de coleta.",
        "topic": "Instalação do Agent",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Como serviço do Windows, instalado pelo pacote MSI",
                true
            ],
            [
                "Como job do Agendador de Tarefas executado a cada hora",
                false
            ],
            [
                "Como serviço do systemd dentro de um subsistema WSL",
                false
            ],
            [
                "Como processo em segundo plano iniciado no boot via registro",
                false
            ]
        ]
    },
    {
        "statement": "O Agent roda como contêiner no host e a aplicação, em outro contêiner na mesma rede bridge, envia métricas customizadas por DogStatsD. Nada chega ao Datadog, embora o status do Agent mostre tudo saudável. O que está faltando no docker run do Agent?",
        "explanation": "DogStatsD escuta UDP na porta 8125 dentro do contêiner do Agent; sem publicar a porta no docker run, a aplicação do contêiner vizinho não alcança o listener. A 443 é a saída do próprio Agent para o Datadog e não se publica. Compartilhar o diretório de configuração não abre caminho de rede e --network none isola o contêiner por completo.",
        "topic": "Agent em Docker",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Publicar a porta 8125 em UDP com -p 8125:8125/udp",
                true
            ],
            [
                "Publicar a porta 443 em TCP com -p 443:443/tcp",
                false
            ],
            [
                "Compartilhar o volume /etc/datadog-agent com o app",
                false
            ],
            [
                "Rodar o contêiner do Agent com a flag --network none",
                false
            ]
        ]
    },
    {
        "statement": "O time implanta o Datadog Agent num cluster Kubernetes com o chart oficial do Helm e quer garantia de que todo node novo nasça coberto por um Agent, sem intervenção manual. Qual recurso do Kubernetes sustenta essa garantia?",
        "explanation": "No Kubernetes o Agent roda como DaemonSet: o scheduler mantém exatamente um pod de Agent por node e replica isso automaticamente quando um node entra no cluster. Um Deployment com N réplicas não garante espalhamento por node, e cronjob não é coleta contínua. StatefulSet por namespace não é o desenho do Agent, que pensa o node como unidade.",
        "topic": "Agent em Kubernetes",
        "domain": "Infrastructure Development",
        "options": [
            [
                "O DaemonSet, que mantém um pod de Agent por node",
                true
            ],
            [
                "Um Deployment com réplicas iguais ao número de nodes",
                false
            ],
            [
                "Um cronjob que instala o Agent em cada node por hora",
                false
            ],
            [
                "Um StatefulSet com um Agent por namespace do cluster",
                false
            ]
        ]
    },
    {
        "statement": "Um pipeline de CI chama a API do Datadog para criar dashboards usando apenas a API key da organização, que já foi confirmada como válida. Toda tentativa de escrita devolve 403. Qual é a causa do erro?",
        "explanation": "A API key autentica a organização na chamada, mas quem autoriza ler e escrever recursos é a application key do usuário; sem ela, a escrita falha com 403. A chave foi confirmada válida, então rotação não resolve. O endpoint aceita POST para criar dashboards e o site está correto, senão a validação da chave também teria falhado.",
        "topic": "API key e application key",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Falta a application key que autoriza a ação do usuário",
                true
            ],
            [
                "A API key expirou e precisa ser rotacionada na conta",
                false
            ],
            [
                "O endpoint de dashboards aceita somente requisições GET",
                false
            ],
            [
                "O site da conta difere do endpoint chamado pelo pipeline",
                false
            ]
        ]
    },
    {
        "statement": "A API key da organização foi commitada por acidente num repositório público e o time detectou o vazamento em menos de uma hora. Qual é o procedimento correto para conter o incidente?",
        "explanation": "Quem tem a API key consegue enviar dados à conta, então o caminho é rotacionar: gerar a nova chave, distribuir a todos os Agents e só então desativar a exposta. Apagar o commit do histórico não invalida o que já vazou. A chave não fica presa a uma origem de tráfego e revogar application keys não toca a credencial da organização.",
        "topic": "API key e application key",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Gerar uma nova chave, atualizar os Agents e revogar a antiga",
                true
            ],
            [
                "Revogar apenas as application keys dos scripts do repositório",
                false
            ],
            [
                "Apagar o commit do histórico e manter a chave em uso",
                false
            ],
            [
                "Restringir a chave antiga aos hosts do perímetro corporativo",
                false
            ]
        ]
    },
    {
        "statement": "O time revisou o modelo de credenciais do Datadog antes de automatizar tarefas pela API. Quais duas afirmações sobre API key e application key estão corretas? (Selecione DUAS opções.)",
        "explanation": "A API key pertence à organização e autentica o envio de dados, papel do Agent; a application key é criada por usuário, autoriza ações pela API e pode nascer com escopo de permissões limitado. O Agent não usa application key para enviar métricas, e a API key não concede permissão de escrita em recursos. Escopos nas application keys existem e são justamente o controle recomendado.",
        "topic": "API key e application key",
        "domain": "Infrastructure Development",
        "options": [
            [
                "A API key identifica a organização nos envios de dados",
                true
            ],
            [
                "A application key é do usuário e autoriza ações pela API",
                true
            ],
            [
                "O Agent precisa da application key para enviar as métricas",
                false
            ],
            [
                "A API key concede permissão de escrita em dashboards",
                false
            ],
            [
                "Não existem application keys com escopo de permissões",
                false
            ]
        ]
    },
    {
        "statement": "Um script de vigilância roda em milhares de hosts e só precisa saber se o Agent local está com todos os componentes saudáveis, com a menor saída possível para parsear. Qual comando do Agent atende esse requisito?",
        "explanation": "datadog-agent health devolve um veredito curto por subsistema, formato ideal para script e automação em escala. status abre o retrato completo com runner, checks e forwarder, feito para leitura humana. flare coleta diagnóstico para o suporte e hostname apenas imprime o nome reportado do host.",
        "topic": "datadog-agent health",
        "domain": "Infrastructure Development",
        "options": [
            [
                "datadog-agent health",
                true
            ],
            [
                "datadog-agent status",
                false
            ],
            [
                "datadog-agent flare",
                false
            ],
            [
                "datadog-agent hostname",
                false
            ]
        ]
    },
    {
        "statement": "Toda segunda-feira uma rotina recria o contêiner do Agent por uma política de imagem atualizada, e o dashboard mostra um host novo com histórico zerado a cada semana. Como eliminar esse efeito sem abandonar a política de atualização?",
        "explanation": "Contêiner recriado ganha id novo e o Agent reporta esse id como hostname, criando um host novo na plataforma a cada ciclo. Fixar DD_HOSTNAME com um nome estável mantém a identidade e o histórico contínuo entre recriações. DD_TAGS etiqueta dados sem nomear o host, e a fila do forwarder não muda a identidade reportada.",
        "topic": "Hostname do Agent",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Fixar o hostname com a variável DD_HOSTNAME no contêiner",
                true
            ],
            [
                "Fixar o hostname com a variável DD_TAGS do contêiner",
                false
            ],
            [
                "Publicar a porta 8125 em UDP na recriação do contêiner",
                false
            ],
            [
                "Aumentar a fila do forwarder para reter os dados da semana",
                false
            ]
        ]
    },
    {
        "statement": "Depois de instalar o pacote do Agent num host Linux, o time de plataforma audita o que a instalação deixou no sistema. Quais dois itens fazem parte do resultado padrão da instalação? (Selecione DUAS opções.)",
        "explanation": "O pacote habilita e inicia o serviço no systemd e escreve o datadog.yaml em /etc/datadog-agent com a chave e o site configurados, além de criar o usuário de serviço dd-agent sem shell. O Agent não roda em contêiner no host, não há agendamento no cron para a coleta e a GUI não vem aberta para a rede externa. Integrações de nuvem exigem configuração de conta à parte.",
        "topic": "Instalação do Agent",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Serviço habilitado e iniciado pelo systemd",
                true
            ],
            [
                "datadog.yaml em /etc/datadog-agent com a chave",
                true
            ],
            [
                "Contêiner Docker dedicado rodando o Agent no host",
                false
            ],
            [
                "Agendamento no cron para a coleta de métricas do host",
                false
            ],
            [
                "GUI do Agent aberta na porta 5002 para a rede externa",
                false
            ]
        ]
    },
    {
        "statement": "A conta da empresa foi criada no site datadoghq.eu. Um host novo recebeu o Agent pelo comando de instalação padrão, sem configuração adicional, e não aparece na lista de Infrastructure após uma hora. Qual correção resolve?",
        "explanation": "Sem configuração de site, o Agent envia ao padrão datadoghq.com e os dados não cruzam de um site para o outro: por isso o host nunca chega à conta europeia. Definir site: datadoghq.eu no datadog.yaml, ou DD_SITE em contêiner, e reiniciar o serviço resolve. A chave está correta e não há porta de entrada a abrir no host.",
        "topic": "datadog.yaml",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Definir site: datadoghq.eu no Agent e reiniciar o serviço",
                true
            ],
            [
                "Reinstalar o Agent com a application key no lugar da API key",
                false
            ],
            [
                "Abrir a porta 8125 de entrada no firewall do host novo",
                false
            ],
            [
                "Trocar o hostname do host pelo nome da instância de nuvem",
                false
            ]
        ]
    },
    {
        "statement": "O catálogo de integrações do host tem o check do Postgres disponível, mas nenhuma métrica do banco chega ao Datadog. O administrador já conferiu a conectividade com o banco. Qual etapa está faltando?",
        "explanation": "Integração disponível no catálogo não roda sozinha: cada check precisa do conf.yaml em conf.d/<check>.d, copiado do conf.yaml.example com a conexão ajustada, seguido de restart do Agent. A API key é da organização e não existe chave por banco. DogStatsD e monitores não têm papel na execução de checks de integração.",
        "topic": "conf.d",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Copiar o conf.yaml.example para conf.yaml e reiniciar o Agent",
                true
            ],
            [
                "Adicionar a chave do Postgres no bloco api_key do datadog.yaml",
                false
            ],
            [
                "Habilitar o DogStatsD não local no arquivo de configuração",
                false
            ],
            [
                "Criar um monitor de métrica para disparar a coleta do check",
                false
            ]
        ]
    },
    {
        "statement": "Com o APM habilitado, a aplicação envia traces para o Agent instalado no mesmo host por TCP. Qual porta local do Agent recebe esses traces por padrão?",
        "explanation": "O receiver de traces do APM escuta TCP na porta 8126 do host do Agent. A 8125 é o listener UDP do DogStatsD, a 5002 atende a GUI local e a 443 é a porta de saída para o Datadog, não de escuta local.",
        "topic": "Portas do Agent",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "8126/TCP, o receiver de traces",
                true
            ],
            [
                "8125/UDP, o listener do DogStatsD",
                false
            ],
            [
                "5002/TCP, a GUI do Agent",
                false
            ],
            [
                "443/TCP, a saída para a plataforma",
                false
            ]
        ]
    },
    {
        "statement": "Um operador quer usar a interface gráfica local do Agent para inspecionar os checks em execução direto no host, sem abrir a conta no navegador. Qual porta atende essa GUI?",
        "explanation": "A GUI do Agent atende em localhost na porta 5002, sem exposição para a rede externa; no Linux é preciso definir GUI_port no datadog.yaml, pois não vem ligada por padrão. A 8125 é UDP do DogStatsD, a 8126 é o receiver de traces e a 443 é a saída para o Datadog, nenhuma delas serve navegador.",
        "topic": "Portas do Agent",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "5002/TCP, acessível a partir de localhost",
                true
            ],
            [
                "8125/UDP, o listener do DogStatsD local",
                false
            ],
            [
                "8126/TCP, o receiver de traces do APM",
                false
            ],
            [
                "443/TCP, a saída para a plataforma Datadog",
                false
            ]
        ]
    },
    {
        "statement": "A política de rede da empresa controla toda a saída para internet do host do Agent. Quais duas práticas estão alinhadas com a documentação do Datadog para liberar esse tráfego? (Selecione DUAS opções.)",
        "explanation": "Os domínios do Datadog apontam para conjuntos de IPs que mudam com o tempo, então a liberação por domínio/DNS é a recomendada. Quando a política da empresa aceita só IP, o correto é usar a lista completa publicada em ip-ranges.<site>, mantida atualizada, nunca um punhado fixo de endereços. Não existe bloco de IP dedicado por organização e o Agent não usa porta de entrada no firewall.",
        "topic": "IP ranges do Datadog",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Liberar a saída por domínio/DNS dos endpoints do site",
                true
            ],
            [
                "Usar a lista completa de ip-ranges se a política exigir IP",
                true
            ],
            [
                "Fixar alguns IPs do endpoint api e revisar a cada ano",
                false
            ],
            [
                "Solicitar ao suporte um bloco de IPs dedicado à organização",
                false
            ],
            [
                "Abrir apenas a porta 443 de entrada no firewall do host",
                false
            ]
        ]
    },
    {
        "statement": "Em um cluster, toda a saída para internet passa por um proxy corporativo e o Agent roda como contêiner com a imagem oficial. Como configurar o proxy do Agent de forma declarativa, sem editar arquivo dentro da imagem?",
        "explanation": "Em contêiner, o proxy entra pelas variáveis DD_PROXY_HTTP e DD_PROXY_HTTPS com a URL do proxy, que a imagem oficial lê na partida e que têm precedência sobre arquivo montado. Montar volume com datadog.yaml funciona, mas troca uma declaração simples por gestão de arquivo por host. Labels de auto-discovery configuram checks, não rede, e --network host não ensina o proxy ao Agent.",
        "topic": "Proxy do Agent",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Variável DD_PROXY_HTTPS com a URL do proxy no contêiner",
                true
            ],
            [
                "Volume montado com o datadog.yaml contendo o bloco proxy",
                false
            ],
            [
                "Label com.datadoghq.ad.checks com a URL do proxy inline",
                false
            ],
            [
                "Flag --network host para o contêiner herdar o proxy do node",
                false
            ]
        ]
    },
    {
        "statement": "Depois da adoção do proxy, o Agent parou de alcançar os serviços internos do cluster, que não devem passar pelo proxy, enquanto o envio ao Datadog segue funcionando. Qual ajuste resolve o caso dos destinos internos?",
        "explanation": "A lista no_proxy isola os destinos que o Agent alcança direto, sem atravessar o proxy, aceitando domínio, domínio com ponto inicial, CIDR ou IP exato; endereços internos como .svc.cluster.local são o caso típico. Remover o bloco proxy quebraria o envio ao Datadog que hoje funciona. DD_TAGS apenas etiqueta dados e trocar o site não existe para endpoints internos.",
        "topic": "Proxy do Agent",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Incluir os domínios internos na lista no_proxy",
                true
            ],
            [
                "Remover o bloco proxy do datadog.yaml do Agent",
                false
            ],
            [
                "Adicionar os destinos internos na lista DD_TAGS",
                false
            ],
            [
                "Trocar o site do Datadog para o endpoint interno",
                false
            ]
        ]
    },
    {
        "statement": "O time roda Redis em contêineres Docker que escalam a qualquer momento e quer que cada réplica nova já nasça com o check do Redis coletando, sem nenhuma configuração manual no Agent. Onde declarar o template do check?",
        "explanation": "O auto-discovery lê o template em labels do próprio contêiner monitorado: com.datadoghq.ad.checks carrega o JSON do check no contêiner do Redis, e o Agent aplica o check quando a réplica sobe e remove quando ela morre. O label no contêiner do Agent nunca casa com o Redis. O datadog.yaml é configuração global e DD_TAGS apenas etiqueta dados.",
        "topic": "Auto-discovery",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "No label com.datadoghq.ad.checks do contêiner do Redis",
                true
            ],
            [
                "No label com.datadoghq.ad.checks do contêiner do Agent",
                false
            ],
            [
                "No arquivo datadog.yaml do host onde roda o Agent",
                false
            ],
            [
                "Na variável DD_TAGS definida em cada réplica criada",
                false
            ]
        ]
    },
    {
        "statement": "O time revisou o funcionamento do auto-discovery antes de adotá-lo nos checks de contêiner. Quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "O placeholder %%host%% é resolvido com o IP do contêiner descoberto, no lugar do host que seria configurado na mão, e no Kubernetes o template viaja como annotation do pod no formato ad.datadoghq.com/<contêiner>.checks. Um 127.0.0.1 no template aponta para o próprio Agent, senhas entram por %%env_%% sem texto plano, e nenhuma réplica nova exige restart do Agent.",
        "topic": "Auto-discovery",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "O placeholder %%host%% é resolvido com o IP do contêiner",
                true
            ],
            [
                "No Kubernetes o template entra como annotation do pod",
                true
            ],
            [
                "O template com host 127.0.0.1 aponta para o contêiner certo",
                false
            ],
            [
                "Senhas precisam ser escritas em texto plano no label",
                false
            ],
            [
                "Cada réplica nova exige reiniciar o Agent para valer",
                false
            ]
        ]
    },
    {
        "statement": "O time de rede audita o tráfego do Datadog Agent antes de aprovar a instalação em produção. Quais três afirmações descrevem corretamente esse tráfego e sua verificação? (Selecione TRÊS opções.)",
        "explanation": "A entrega ao Datadog é sempre tráfego de saída em 443/TCP iniciado pelo Agent, o DogStatsD escuta UDP na 8125 local por padrão, e a seção Forwarder do status mostra as transações com Success, Errors e RetryQueueSize, a primeira parada quando nada chega. O Datadog não abre sessão de volta no host e não existe porta de entrada a liberar no firewall, só saída.",
        "topic": "Tráfego de rede do Agent",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "O DogStatsD escuta UDP na porta 8125 do host por padrão",
                true
            ],
            [
                "O forwarder do status mostra Success, Errors e RetryQueueSize",
                true
            ],
            [
                "O Agent entrega todos os dados em 443/TCP de saída",
                true
            ],
            [
                "O Datadog abre sessão de volta no host do Agent na porta 5002",
                false
            ],
            [
                "O firewall precisa liberar a porta 443 de entrada no host",
                false
            ]
        ]
    },
    {
        "statement": "Um analista quer ativar a coleta do NGINX pelo Agent de um servidor Linux. Dentro de /etc/datadog-agent/conf.d/nginx.d/ existe apenas o arquivo conf.yaml.example que veio com o pacote. O que o analista precisa fazer para o check começar a rodar?",
        "explanation": "O código do check do NGINX já vem embutido no Agent; quem decide se ele roda é a configuração. O Agent espera um arquivo conf.yaml com pelo menos uma instância dentro do diretório da integração em conf.d, seguido de reinício do serviço. O conf.yaml.example é apenas um modelo que o Agent ignora, código em Python de check customizado vai em checks.d, e credencial de conta de nuvem pertence ao caminho do crawler.",
        "topic": "Integrações do Agent",
        "domain": "Data Collection",
        "options": [
            [
                "Renomear para conf.yaml com a instância e reiniciar o Agent",
                true
            ],
            [
                "Renomear o arquivo para nginx.py e publicar os dados com self.gauge",
                false
            ],
            [
                "Criar o arquivo conf.yaml dentro de /var/log/datadog e aguardar",
                false
            ],
            [
                "Cadastrar a conta de nuvem do servidor no formulário da integração",
                false
            ]
        ]
    },
    {
        "statement": "O time de plataforma precisa coletar um indicador de um sistema legado que não tem integração no catálogo. A opção escolhida foi escrever um check customizado em Python para rodar dentro do Agent. Onde mora o código desse check e como ele publica os valores coletados?",
        "explanation": "Checks customizados são arquivos Python em checks.d/<nome>.py, e a publicação de valores dentro do check é feita com self.gauge e métodos irmãos. O diretório conf.d guarda YAML de configuração, não código, e não existe método self.metric na API de checks. Anexar script a widget de dashboard não coleta dado nenhum do host.",
        "topic": "Checks customizados",
        "domain": "Data Collection",
        "options": [
            [
                "Em checks.d/<nome>.py, publicando os valores com self.gauge",
                true
            ],
            [
                "Em conf.d/<nome>.d/checks.py, publicando com curl na API do site",
                false
            ],
            [
                "Em checks.d/<nome>.yaml, publicando com self.metric",
                false
            ],
            [
                "No dashboard da UI, anexando o script ao widget de métrica",
                false
            ]
        ]
    },
    {
        "statement": "Depois de escrever um check customizado, a engenheira quer executá-lo uma única vez e ver as métricas sendo geradas antes de deixá-lo rodando em ciclo pelo Agent. Qual comando do Agent faz exatamente isso?",
        "explanation": "O comando datadog-agent check <nome> roda o check uma vez no terminal e imprime as métricas e service checks gerados, ideal para validar um check novo. O status mostra o estado dos checks no serviço em execução, o flare coleta diagnóstico para o suporte e o health só informa se o processo está saudável.",
        "topic": "Integrações do Agent",
        "domain": "Data Collection",
        "options": [
            [
                "datadog-agent check <nome>, que roda o check e imprime as métricas",
                true
            ],
            [
                "datadog-agent status <nome>, que mostra o estado de todos os checks",
                false
            ],
            [
                "datadog-agent flare <nome>, que coleta diagnóstico e envia ao suporte",
                false
            ],
            [
                "datadog-agent health, que valida a conexão do Agent com o site",
                false
            ]
        ]
    },
    {
        "statement": "Na integração clássica da AWS, a role IAM criada na conta do cliente confia na conta do Datadog e exige um external ID na hora do assume. Qual é o propósito desse external ID na configuração?",
        "explanation": "O external ID protege a delegação contra o problema do representante confuso: sem ele, qualquer organização que soubesse o account ID poderia tentar assumir a role. Com o external ID gerado para a sua integração, apenas a organização Datadog correta consegue assumi-la. Ele não criptografa tráfego, não define janela de horário nem limita quantidade de recursos, papéis das políticas de permissão.",
        "topic": "Crawlers de nuvem",
        "domain": "Data Collection",
        "options": [
            [
                "Impedir que outra organização assuma a role conhecendo apenas o account ID",
                true
            ],
            [
                "Criptografar as métricas trafegadas entre a conta AWS e a plataforma",
                false
            ],
            [
                "Definir a janela de horário em que o crawler pode consultar a API da nuvem",
                false
            ],
            [
                "Limitar quantos recursos de cada serviço o crawler pode ler na conta",
                false
            ]
        ]
    },
    {
        "statement": "Uma startup roda toda a plataforma em serviços gerenciados da AWS: funções Lambda, API Gateway e filas SQS. Não existe um único host para instalar o Agent, e o time precisa acompanhar invocações, erros e duração das funções. Qual caminho de coleta entrega esses dados?",
        "explanation": "A AWS já publica invocações, erros e durações das funções Lambda, então a integração de conta traz essas métricas pelo crawler sem Agent e sem código. Check customizado exigiria um host com o Agent, envio manual pela API é esforço que a integração já cobre, e um Agent numa EC2 não coleta telemetria de funções de outra natureza.",
        "topic": "Crawlers de nuvem",
        "domain": "Data Collection",
        "options": [
            [
                "A integração de conta AWS, pois a AWS já publica essas métricas",
                true
            ],
            [
                "Um check customizado de Lambda instalado junto com o pacote do Agent",
                false
            ],
            [
                "O envio manual das métricas pela API a cada minuto por um job externo",
                false
            ],
            [
                "O Agent instalado numa EC2 da mesma região para ler as funções",
                false
            ]
        ]
    },
    {
        "statement": "A empresa vai integrar a assinatura do Azure ao Datadog sem instalar Agent nenhum. Seguindo o modelo clássico de credencial delegada do Azure, o que o time de nuvem precisa providenciar para o formulário da integração?",
        "explanation": "No Azure o caminho clássico é registrar um aplicativo no Microsoft Entra ID e cadastrar tenant ID, client ID e client secret, com um papel de leitura na assinatura. Role IAM com external ID é o modelo da AWS, service account com chave JSON é do GCP, e usuário IAM com chave de acesso não existe nesse fluxo do Azure.",
        "topic": "Crawlers de nuvem",
        "domain": "Data Collection",
        "options": [
            [
                "Um app registration com tenant ID, client ID e client secret",
                true
            ],
            [
                "Uma role IAM com o external ID gerado pela integração do Datadog",
                false
            ],
            [
                "Uma service account com chave JSON exportada do projeto",
                false
            ],
            [
                "Um usuário IAM com chave de acesso da assinatura do Azure",
                false
            ]
        ]
    },
    {
        "statement": "O time de finanças quer que toda métrica coletada pelo crawler da AWS na conta de produção carregue a tag account:prod, para o rateio de custo entre as contas da organização. Onde definir essa tag uma única vez?",
        "explanation": "Tags de conta são definidas no arquivo da integração de nuvem e aplicadas pelo crawler a tudo que ele coleta naquela conta, sem repetição por host. O datadog.yaml só etiqueta o host onde o Agent roda, filtro de dashboard não altera o dado coletado e tags no envio pela aplicação exigiriam mexer em cada ponto enviado.",
        "topic": "Crawlers de nuvem",
        "domain": "Data Collection",
        "options": [
            [
                "Nas tags de conta do arquivo da integração, herdadas pelo crawler",
                true
            ],
            [
                "No bloco de tags do datadog.yaml de cada instância da conta de produção",
                false
            ],
            [
                "No filtro fixo de cada dashboard da organização que usa métricas da conta",
                false
            ],
            [
                "No envio de cada métrica customizada pela aplicação, junto dos pontos",
                false
            ]
        ]
    },
    {
        "statement": "Ao testar o DogStatsD, o desenvolvedor enviou um ponto e ficou recarregando o gráfico esperando a linha aparecer de imediato. O ponto apareceu cerca de dez segundos depois, sem nenhum erro no caminho. O que explica esse atraso?",
        "explanation": "O DogStatsD agrega os pontos recebidos no Agent e encaminha para a plataforma em flushes periódicos, na casa de dez segundos por padrão. Esse é o comportamento esperado do pipeline, não um defeito de rede nem do gráfico. O UDP não retém datagramas, o cliente não confirma nada com o Datadog e o dashboard não define esse intervalo.",
        "topic": "DogStatsD",
        "domain": "Data Collection",
        "options": [
            [
                "O Agent agrega os pontos recebidos e faz o flush a cada cerca de 10 segundos",
                true
            ],
            [
                "O protocolo UDP retém cada datagrama por dez segundos antes de fazer a entrega",
                false
            ],
            [
                "O gráfico do dashboard só é recalculado a cada dez segundos pelo site",
                false
            ],
            [
                "O cliente DogStatsD confirma cada ponto com o Datadog antes do gráfico",
                false
            ]
        ]
    },
    {
        "statement": "O produto quer acompanhar quantos usuários distintos navegaram na loja na última hora. A aplicação já conhece o identificador de cada visitante e pode enviá-lo pelo DogStatsD. Qual tipo de métrica entrega essa contagem de valores distintos?",
        "explanation": "O tipo set conta quantos valores únicos foram recebidos no período, exatamente o caso de usuários distintos. Count somaria eventos e contaria visitas repetidas do mesmo usuário, gauge mede um valor instantâneo e histogram descreve a distribuição dos valores, não a contagem de distintos.",
        "topic": "DogStatsD",
        "domain": "Data Collection",
        "options": [
            [
                "set, que conta os valores únicos recebidos no período",
                true
            ],
            [
                "count, que soma todos os eventos do intervalo de flush",
                false
            ],
            [
                "gauge, que mede o valor instantâneo enviado pela aplicação",
                false
            ],
            [
                "histogram, que divide os valores recebidos em percentis",
                false
            ]
        ]
    },
    {
        "statement": "Num cluster, a aplicação roda num pod e o Agent padrão roda no nó. As métricas de sistema do nó chegam normalmente, mas os pontos enviados pelo DogStatsD da aplicação nunca aparecem, e a rede entre o pod e o nó está liberada. O que habilitar no Agent?",
        "explanation": "Por padrão o servidor DogStatsD do Agent só aceita tráfego local; quando o cliente está em outro contêiner ou host, é preciso habilitar o recebimento de tráfego não local no Agent. A rede liberada elimina a hipótese de bloqueio de UDP, e a aplicação não precisa trocar de transporte nem de chave para isso funcionar.",
        "topic": "DogStatsD",
        "domain": "Data Collection",
        "options": [
            [
                "O recebimento de tráfego não local no DogStatsD do Agent",
                true
            ],
            [
                "A troca do transporte UDP por TCP na porta 8125 do Agent",
                false
            ],
            [
                "O flush manual do DogStatsD sempre que um novo pod sobe",
                false
            ],
            [
                "A application key no cliente para autenticar cada ponto",
                false
            ]
        ]
    },
    {
        "statement": "Antes de rodar um script de envio noturno, o time quer confirmar que a API key da organização está válida, sem postar dado nenhum. Qual chamada da API faz essa verificação de forma direta?",
        "explanation": "O endpoint GET /api/v1/validate existe exatamente para confirmar se a API key é válida, usando a chave no header da requisição. Postar série vazia para ler o retorno suja a organização com tentativa, e o endpoint de hosts pede as duas chaves e lista hosts, não valida nada.",
        "topic": "API do Datadog",
        "domain": "Data Collection",
        "options": [
            [
                "GET /api/v1/validate com a API key no header da requisição",
                true
            ],
            [
                "POST /api/v1/series com um ponto vazio e observar o retorno",
                false
            ],
            [
                "GET /api/v1/hosts com a application key e contar as linhas",
                false
            ],
            [
                "GET /api/v1/validate com o par de chaves no corpo em JSON",
                false
            ]
        ]
    },
    {
        "statement": "A organização foi criada no site datadoghq.eu, e um script interno estava apontando todas as chamadas para api.datadoghq.com. As requisições com a chave correta da organização não são aceitas. Qual ajuste resolve o problema?",
        "explanation": "A API mora em um endpoint por site, e a chave da organização só autentica no site onde ela foi criada. O ajuste é apontar o script para o endpoint da região da organização, no caso o site europeu. Replicação entre sites não existe para esse fim, e application key ou porta do Agent não mudam a região que aceita a chave.",
        "topic": "API do Datadog",
        "domain": "Data Collection",
        "options": [
            [
                "Apontar as chamadas para o endpoint do site da organização",
                true
            ],
            [
                "Gerar uma application key com escopo para o site dos EUA",
                false
            ],
            [
                "Habilitar a replicação entre sites no painel da organização",
                false
            ],
            [
                "Enviar as chamadas para a porta 8125 do Agent no host local",
                false
            ]
        ]
    },
    {
        "statement": "Um pipeline dispara centenas de POSTs pequenos por minuto no endpoint de séries e passou a receber respostas 429 nos horários de pico. Qual prática reduz o número de chamadas mantendo o mesmo volume de pontos enviado?",
        "explanation": "O 429 indica que o teto de chamadas da janela do rate limit foi atingido, e a resposta é reduzir a quantidade de requisições agrupando vários pontos e séries num mesmo POST. Reenviar cada POST rejeitado aumenta o consumo da janela, e trocar de endpoint ou de chave não reduz o número de chamadas feitas.",
        "topic": "API do Datadog",
        "domain": "Data Collection",
        "options": [
            [
                "Agrupar vários pontos e séries num único POST por janela",
                true
            ],
            [
                "Reenviar cada POST rejeitado até receber uma resposta de sucesso",
                false
            ],
            [
                "Trocar o endpoint de séries pelo endpoint de eventos da API",
                false
            ],
            [
                "Distribuir as chamadas entre duas API keys da organização",
                false
            ]
        ]
    },
    {
        "statement": "Depois de algumas respostas 429, o time quer saber em que momento a janela do rate limit renova, para retomar as chamadas sem derrubar o pipeline de novo. Onde essa informação está disponível?",
        "explanation": "Os headers X-RateLimit-Limit, X-RateLimit-Remaining e X-RateLimit-Reset vêm na resposta da própria chamada e informam o teto, o que sobra e quando a janela renova. Não existe endpoint de consulta do rate limit, a página de métricas mostra volume de custom metrics e o log do forwarder do Agent não carrega esse dado da API.",
        "topic": "API do Datadog",
        "domain": "Data Collection",
        "options": [
            [
                "No header X-RateLimit-Reset da resposta da própria chamada",
                true
            ],
            [
                "No endpoint /api/v1/hosts, que resume o uso corrente da org",
                false
            ],
            [
                "Na página Metrics Summary, junto do volume de custom metrics",
                false
            ],
            [
                "No log do Agent, junto das métricas do forwarder do host",
                false
            ]
        ]
    },
    {
        "statement": "O time está revisando as regras de firewall do host onde o Agent roda, para liberar o recebimento de telemetria da aplicação. Além do DogStatsD na porta 8125, qual porta o processo de APM do Agent escuta por padrão para receber os traces?",
        "explanation": "O trace Agent, processo de APM do Agent, escuta na porta 8126 TCP por padrão para receber os traces das aplicações instrumentadas. A 8125 UDP é do DogStatsD, a 5002 é a interface gráfica local do Agent e a 443 é a saída HTTPS do Agent para a plataforma, não uma porta de recebimento.",
        "topic": "ddtrace e APM",
        "domain": "Data Collection",
        "options": [
            [
                "TCP 8126, onde o trace Agent recebe os traces da aplicação",
                true
            ],
            [
                "UDP 5002, onde a interface gráfica do Agent atende no localhost",
                false
            ],
            [
                "TCP 443, usada para receber os traces direto da aplicação",
                false
            ],
            [
                "TCP 8125, compartilhada entre o DogStatsD e o trace Agent",
                false
            ]
        ]
    },
    {
        "statement": "Com o ddtrace-run ativo, a aplicação Flask já gera spans das requisições web e das queries do PostgreSQL sem nenhuma linha de código alterada. O time também quer cronometrar a função interna que calcula o score de crédito. Como instrumentar esse trecho específico?",
        "explanation": "A instrumentação automática cobre frameworks e bibliotecas comuns, mas código de negócio próprio precisa de span manual, criada com o decorator tracer.wrap na função. Check customizado lendo log é contorno frágil e fora do fluxo de tracing, e conf.d nem o endpoint de séries são caminho de spans.",
        "topic": "ddtrace e APM",
        "domain": "Data Collection",
        "options": [
            [
                "Marcar a função com o decorator tracer.wrap no código",
                true
            ],
            [
                "Criar um check customizado que leia a duração no arquivo de log",
                false
            ],
            [
                "Ativar um check adicional do Flask no conf.d do Agent do host",
                false
            ],
            [
                "Enviar a duração como histogram por POST no endpoint de séries",
                false
            ]
        ]
    },
    {
        "statement": "Duas réplicas do mesmo serviço de pagamentos subiram com valores diferentes no nome do serviço, e o APM passou a listar dois serviços onde existia um só, quebrando o service map. Como padronizar a identidade do serviço na stack de contêineres?",
        "explanation": "A identidade do serviço vem da tag reservada service, e em contêiner o caminho é definir a variável DD_SERVICE com o mesmo valor em todas as réplicas. Nome de imagem não vira serviço no APM, esconder serviços no mapa só mascara o problema e dividir dashboards não corrige a coleta.",
        "topic": "ddtrace e APM",
        "domain": "Data Collection",
        "options": [
            [
                "Definir DD_SERVICE com o mesmo valor nas réplicas do serviço",
                true
            ],
            [
                "Renomear as imagens dos contêineres com o mesmo prefixo nos dois nós",
                false
            ],
            [
                "Filtrar o service map por env e esconder um dos dois serviços",
                false
            ],
            [
                "Criar dois dashboards separados, um para cada nome de serviço",
                false
            ]
        ]
    },
    {
        "statement": "Numa revisão do runbook de tags, o time listou quatro candidatos para etiquetar o ambiente de produção. Qual opção está escrita na sintaxe que o Datadog aceita para tags?",
        "explanation": "A sintaxe de tag é chave:valor, com a chave começando por letra e o separador sendo o sinal de dois pontos. Chave iniciada por número não é aceita, o sinal de igual não separa chave de valor e pontuação livre no fim do valor não faz parte do conjunto permitido de caracteres.",
        "topic": "Estratégia de tags",
        "domain": "Data Collection",
        "options": [
            [
                "env:prod, com chave iniciando por letra e dois pontos separando",
                true
            ],
            [
                "1env:prod, pois a chave pode começar com número sem problema",
                false
            ],
            [
                "env=prod, usando o sinal de igual no lugar dos dois pontos da sintaxe",
                false
            ],
            [
                "env:prod!, com pontuação livre no fim do valor da tag",
                false
            ]
        ]
    },
    {
        "statement": "A operação adicionou a lista de tags do host no datadog.yaml com env:staging e team:dados. Sem nenhuma mudança na aplicação, quais dados coletados nesse host passam a carregar essas tags?",
        "explanation": "Tags definidas no host são herdadas por tudo que o Agent coleta naquele host: métricas de sistema, das integrações e o que chega pelo DogStatsD. Não é um recurso restrito ao namespace system, não depende de a aplicação enviar nada e muito menos serve apenas ao inventário de hosts.",
        "topic": "Estratégia de tags",
        "domain": "Data Collection",
        "options": [
            [
                "Todas as métricas coletadas pelo Agent naquele host",
                true
            ],
            [
                "Apenas as métricas do namespace system do próprio host",
                false
            ],
            [
                "Somente as métricas enviadas por DogStatsD da aplicação",
                false
            ],
            [
                "Nenhuma, pois tags de host servem apenas ao inventário",
                false
            ]
        ]
    },
    {
        "statement": "Numa stack de contêineres, o time adota o unified service tagging para amarrar métricas, traces e logs do mesmo deploy. Quais variáveis de ambiente aplicam o trio de tags reservadas nos contêineres da aplicação?",
        "explanation": "O padrão oficial usa as variáveis DD_ENV, DD_SERVICE e DD_VERSION no contêiner do serviço para aplicar env, service e version juntas nos três pilares. As demais combinações misturam nomes de variáveis que existem para outros fins, como endereço do Agent, ou não existem na stack do Datadog.",
        "topic": "Unified service tagging",
        "domain": "Data Collection",
        "options": [
            [
                "DD_ENV, DD_SERVICE e DD_VERSION no contêiner do serviço",
                true
            ],
            [
                "DD_TAGS, DD_HOST e DD_NAME no contêiner do serviço",
                false
            ],
            [
                "DD_AGENT_HOST, DD_TRACE_AGENT_PORT e DD_ENV no Agent do host",
                false
            ],
            [
                "DD_ORG, DD_SITE e DD_TEAM no contêiner do serviço",
                false
            ]
        ]
    },
    {
        "statement": "O dashboard do time mostra a query sum:loja.pedido.criado{env:prod} by {region}.rollup(sum, 3600). O que o primeiro sum, escrito antes dos dois pontos, agrega nessa query?",
        "explanation": "A função antes dos dois pontos é a agregação espacial: ela combina as séries que satisfazem o filtro no mesmo instante, aqui as séries de pedidos dentro de cada grupo de região. Pontos de uma hora dentro do bucket é o papel do rollup(sum, 3600), a agregação temporal, e métricas de nomes diferentes não se combinam nessa aritmética.",
        "topic": "Métricas e timeseries",
        "domain": "Data Collection",
        "options": [
            [
                "As séries de pedidos dentro de cada região, no mesmo instante",
                true
            ],
            [
                "Os pontos de uma hora de cada série dentro do mesmo bucket do gráfico",
                false
            ],
            [
                "As métricas de nomes diferentes do mesmo host no bucket",
                false
            ],
            [
                "As consultas de todos os dashboards que usam a mesma métrica",
                false
            ]
        ]
    },
    {
        "statement": "Um pico de CPU de trinta segundos apareceu claramente no gráfico da última hora, mas desaparece no gráfico das últimas 24 horas da mesma métrica, sem nenhum dado faltando. O que explica a diferença entre os dois gráficos?",
        "explanation": "Cada largura do gráfico cobre um bucket, e num período de 24 horas o bucket é muito mais largo; a agregação temporal combina os pontos do bucket e a média suaviza o pico curto. Não há pipeline distinto nem descarte de horário comercial, e a agregação espacial entre hosts não depende da janela escolhida.",
        "topic": "Métricas e timeseries",
        "domain": "Data Collection",
        "options": [
            [
                "No período maior o bucket é mais largo e a agregação suaviza o pico",
                true
            ],
            [
                "O gráfico de 24 horas consulta um pipeline mais lento da métrica",
                false
            ],
            [
                "Pontos fora do horário comercial são descartados pela plataforma",
                false
            ],
            [
                "A agregação espacial entre hosts domina em janelas acima de 12 horas",
                false
            ]
        ]
    },
    {
        "statement": "A métrica loja.venda.total já carrega env com 2 valores e loja com 50 valores, somando 100 séries ativas hoje. Um desenvolvedor propôs adicionar a tag region com 4 valores possíveis. Qual será o volume de custom metrics dessa métrica com a tag nova?",
        "explanation": "O número de séries de uma métrica é o produto das cardinalidades das tags que ela carrega: 2 x 50 x 4 = 400 combinações ativas. Somar as cardinalidades é o erro clássico, e a tag nova multiplica as combinações existentes em vez de mantê-las ou apenas dobrá-las.",
        "topic": "Métricas e timeseries",
        "domain": "Data Collection",
        "options": [
            [
                "400 séries, o produto das cardinalidades das três tags",
                true
            ],
            [
                "104 séries, somando a cardinalidade nova às já existentes",
                false
            ],
            [
                "100 séries, pois a tag nova não cria combinações adicionais",
                false
            ],
            [
                "200 séries, dobrando o total atual com o dobro de ambientes",
                false
            ]
        ]
    },
    {
        "statement": "A conta AWS foi integrada pelo caminho clássico de role IAM com external ID, e nenhum Agent está instalado na conta. Quais informações o time passa a ver por esse caminho de coleta? (Selecione DUAS opções.)",
        "explanation": "O crawler consulta a API da AWS com a credencial delegada e traz o que a própria nuvem expõe: métricas dos serviços gerenciados no CloudWatch e o inventário com tags dos recursos. Memória do sistema operacional, traces das aplicações e logs gravados no disco são dados de dentro da VM, que o crawler não alcança.",
        "topic": "Crawlers de nuvem",
        "domain": "Data Collection",
        "options": [
            [
                "Métricas dos serviços gerenciados que a AWS publica no CloudWatch",
                true
            ],
            [
                "Inventário e tags dos recursos existentes na conta integrada",
                true
            ],
            [
                "Memória livre do sistema operacional dentro de cada instância EC2",
                false
            ],
            [
                "Traces das requisições processadas pelas aplicações nas instâncias",
                false
            ],
            [
                "Logs gravados no disco de cada instância da conta integrada",
                false
            ]
        ]
    },
    {
        "statement": "O time do checkout vai instrumentar a aplicação com DogStatsD e precisa de dois indicadores: o tamanho atual do carrinho de compras e a contagem de visitantes únicos na última hora. Quais tipos de métrica usar para cada indicador? (Selecione DUAS opções.)",
        "explanation": "O tamanho do carrinho é um valor instantâneo que sobe e desce, caso de gauge; visitantes únicos é contagem de valores distintos, caso de set. Count somaria eventos repetidos do mesmo visitante, histogram descreve distribuição de valores e rate é derivado por segundo, nenhum deles entrega os indicadores pedidos.",
        "topic": "DogStatsD",
        "domain": "Data Collection",
        "options": [
            [
                "gauge para o tamanho atual do carrinho de compras",
                true
            ],
            [
                "set para a contagem de visitantes únicos da hora",
                true
            ],
            [
                "count para somar os eventos de carrinho criado",
                false
            ],
            [
                "histogram para a distribuição dos visitantes por hora",
                false
            ],
            [
                "rate para derivar os carrinhos criados por segundo",
                false
            ]
        ]
    },
    {
        "statement": "Um job interno vai usar a API do Datadog para postar métricas de um processo batch e também ler a lista de dashboards da organização. Quais afirmações sobre a autenticação dessas chamadas estão corretas? (Selecione DUAS opções.)",
        "explanation": "A escrita de dados é autenticada pela API key no header DD-API-KEY-HEADER, então o POST de métricas funciona só com ela. A leitura exige também a application key no header DD-APP-KEY-HEADER, sem a qual o GET devolve 403 mesmo com a API key válida. Application key sozinha não autoriza escrita, chave não é trocada a cada 24 horas e as chaves viajam em headers, não no corpo.",
        "topic": "API do Datadog",
        "domain": "Data Collection",
        "options": [
            [
                "O POST de métricas é autenticado pela API key no header",
                true
            ],
            [
                "O GET de dashboards exige API key e application key juntas",
                true
            ],
            [
                "A application key sozinha autoriza qualquer operação de escrita",
                false
            ],
            [
                "A API key de leitura é trocada a cada 24 horas por segurança",
                false
            ],
            [
                "O par de chaves viaja no corpo JSON de cada requisição feita",
                false
            ]
        ]
    },
    {
        "statement": "A organização cresceu e cada time passou a inventar as próprias tags, com chaves duplicadas e case variando entre os hosts. Quais práticas fazem parte da estratégia de tags recomendada pela documentação? (Selecione DUAS opções.)",
        "explanation": "As duas práticas centrais são padronizar um conjunto estrito de chaves em minúsculas, como env, service e region, e manter identificadores de alta cardinalidade fora das tags de métrica, pois cada valor vira uma série. Chave criada sem revisão multiplica sinônimos, case diferente cria tags distintas em vez de uma só, e tag de valor simples sem chave é aceita mas não é a prática que escala.",
        "topic": "Estratégia de tags",
        "domain": "Data Collection",
        "options": [
            [
                "Padronizar um conjunto estrito de chaves, tudo em minúsculas",
                true
            ],
            [
                "Manter identificadores de alta cardinalidade fora das tags de métrica",
                true
            ],
            [
                "Permitir que cada time crie chaves próprias sem passar por revisão central",
                false
            ],
            [
                "Aceitar o mesmo valor com case diferente como uma única tag",
                false
            ],
            [
                "Adotar tags de valor simples, sem a parte da chave, para escalar",
                false
            ]
        ]
    },
    {
        "statement": "O time está desenhando o fluxo de tracing da plataforma e listou afirmações sobre o papel de cada peça no caminho dos traces. Quais afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "A span é a unidade do trace, um trecho nomeado e cronometrado como uma chamada ao banco dentro da requisição, e o Agent recebe os traces que a aplicação instrumentada envia e os encaminha ao Datadog. O APM não gera spans a partir de métricas, quem visualiza é a plataforma e não a biblioteca, e trace não é uma métrica derivada, é a requisição inteira.",
        "topic": "ddtrace e APM",
        "domain": "Data Collection",
        "options": [
            [
                "A span é o trecho nomeado e cronometrado dentro do trace",
                true
            ],
            [
                "O Agent recebe os traces da aplicação e encaminha ao Datadog",
                true
            ],
            [
                "O APM gera as spans a partir das métricas de sistema do host",
                false
            ],
            [
                "A biblioteca de tracing renderiza o flame graph na interface",
                false
            ],
            [
                "O trace é uma métrica de latência média derivada por serviço",
                false
            ]
        ]
    },
    {
        "statement": "Para ativar a integração do PostgreSQL baseada em Agent num host Linux que já tem o Agent instalado e rodando, quais passos fazem parte do caminho correto? (Selecione DUAS opções.)",
        "explanation": "Integração baseada em Agent se ativa com o YAML de configuração em conf.d, contendo os dados da instância de conexão, seguido do reinício do serviço para o Agent recarregar os checks. Credencial de conta de nuvem, marketplace de parceiros e formulário de integração de conta pertencem a outros caminhos, não ao check local.",
        "topic": "Integrações do Agent",
        "domain": "Data Collection",
        "options": [
            [
                "Criar o conf.yaml da integração em conf.d com a instância",
                true
            ],
            [
                "Reiniciar o serviço do Agent depois de salvar a configuração",
                true
            ],
            [
                "Cadastrar a credencial da conta de nuvem no site do Datadog",
                false
            ],
            [
                "Instalar a integração a partir do marketplace de parceiros",
                false
            ],
            [
                "Marcar o serviço no formulário da integração de conta da AWS",
                false
            ]
        ]
    },
    {
        "statement": "A plataforma de uma varejista tem três origens de telemetria: instâncias EC2 rodando a aplicação, funções Lambda para processamento assíncrono e um indicador de negócio calculado pela própria aplicação. Quais combinações de origem e caminho de coleta estão corretas? (Selecione TRÊS opções.)",
        "explanation": "O indicador calculado pela aplicação nasce nela e vai por DogStatsD; as métricas das funções Lambda a AWS já publica e chegam pela integração de conta; a memória do sistema operacional das EC2 só é conhecida de dentro do guest, portanto pelo Agent instalado na instância. Traces e logs da aplicação não vêm de crawler nenhum, exigem biblioteca de tracing e Agent de logs.",
        "topic": "Coleta de dados",
        "domain": "Data Collection",
        "options": [
            [
                "Indicador de negócio enviado pela aplicação via DogStatsD",
                true
            ],
            [
                "Métricas das funções Lambda vindas da integração de conta AWS",
                true
            ],
            [
                "Memória do sistema operacional das EC2 coletada pelo Agent",
                true
            ],
            [
                "Traces das requisições da aplicação coletados pelo crawler da conta",
                false
            ],
            [
                "Logs gravados no disco das EC2 lidos pela integração de conta",
                false
            ]
        ]
    },
    {
        "statement": "A frota de 200 hosts de um e-commerce mistura servidores de API e workers em batch. O gerente de capacidade quer abrir o Host Map e identificar, num único olhar, as máquinas que estão ao mesmo tempo quentes de CPU e pesadas de memória, sem abrir gráfico por gráfico. Como configurar o mapa?",
        "explanation": "O Host Map permite preencher a cor dos hexágonos por uma métrica e dimensionar o tamanho por outra. Preencher por CPU e dimensionar por memória usada faz a máquina quente e pesada saltar na grade de uma vez. Agrupar por região organiza a grade sem revelar o duplo problema, e filtrar por disco ou região não responde à pergunta de capacidade.",
        "topic": "Host Map",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Preencher por CPU e dimensionar o tamanho pela memória usada",
                true
            ],
            [
                "Preencher por memória e agrupar os hexágonos por região da nuvem",
                false
            ],
            [
                "Dimensionar por CPU e colorir pela quantidade de contêineres ativos",
                false
            ],
            [
                "Preencher por região e filtrar a grade pelas máquinas com mais disco",
                false
            ]
        ]
    },
    {
        "statement": "Durante um incidente de latência, o time de SRE quer usar o Host Map com uma visão cirúrgica: ver apenas os hosts de produção e, na grade, os hexágonos organizados por região, para descobrir se o problema está concentrado numa região específica. Quais dois ajustes entregam essa visão? (Selecione DUAS opções.)",
        "explanation": "O campo de filtro restringe quais hosts aparecem no mapa, então filtrar pela tag env:prod esconde staging e dev. O agrupamento organiza os hexágonos em quadrantes por tag, então agrupar por region mostra de imediato a concentração regional do problema. Renomear hosts, duplicar dashboards ou trocar a paleta não restringem nem organizam a grade.",
        "topic": "Host Map",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Filtro pela tag env:prod no campo de filtro do mapa",
                true
            ],
            [
                "Agrupamento dos hexágonos na grade pela tag region",
                true
            ],
            [
                "Renomear os hosts com o prefixo da região no nome",
                false
            ],
            [
                "Criar um dashboard separado com um mapa por região",
                false
            ],
            [
                "Trocar a paleta de cores por uma escala binária de cor",
                false
            ]
        ]
    },
    {
        "statement": "O time vai montar um painel de acompanhamento de um serviço de checkout com duas perguntas fixas: como a latência se distribui entre as requisições processadas e quais são os cinco hosts com mais erros 500 na última hora. Quais dois widgets respondem a essas perguntas? (Selecione DUAS opções.)",
        "explanation": "O Heatmap é o widget de distribuição: cada requisição vira um ponto e a densidade mostra onde a latência se concentra. A Toplist é o widget de ranking: ela ordena os valores por grupo e entrega o top cinco de erros por host de uma vez. Query Value resume num número único e Timeseries desenha evolução no tempo, nenhum dos dois rankeia nem distribui.",
        "topic": "Dashboards e widgets",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Heatmap, que mostra a distribuição da latência das requisições",
                true
            ],
            [
                "Toplist, que rankeia os hosts pelos maiores valores",
                true
            ],
            [
                "Query Value, que resume tudo num número único e grande",
                false
            ],
            [
                "Timeseries, que desenha uma linha por host no tempo",
                false
            ],
            [
                "Log Stream, que mostra em tempo real os logs filtrados por busca",
                false
            ]
        ]
    },
    {
        "statement": "A parede da central de operações vai receber um televisor com o total de pedidos confirmados no dia, um número único que precisa ser lido a dez metros de distância por quem passa. Qual widget do dashboard entrega esse número?",
        "explanation": "O Query Value exibe um número único e grande, resultado de uma query como a soma dos pedidos do dia, ideal para leitura de longe. Timeseries desenharia a evolução no tempo, Heatmap mostraria distribuição por grupo e Toplist traria um ranking, todos com mais informação do que o painel pede.",
        "topic": "Dashboards e widgets",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Query Value com a soma dos pedidos do dia",
                true
            ],
            [
                "Timeseries com a linha dos pedidos por hora",
                false
            ],
            [
                "Heatmap com a distribuição dos pedidos por loja",
                false
            ],
            [
                "Toplist com os dez produtos mais vendidos do dia",
                false
            ]
        ]
    },
    {
        "statement": "A diretoria pediu que o painel operacional fique num televisor da sala de reuniões, sem computador com login no Datadog por perto, e que os números se atualizem sozinhos em intervalo curto, na ordem de um minuto. Como compartilhar o dashboard para esse uso?",
        "explanation": "O link público do dashboard serve exatamente esse caso: abre sem login e a versão pública se atualiza sozinha a cada cerca de 60 segundos, intervalo fixo sem customização. Prints, exportações em PDF e contas de leitor quebram a atualização automática ou criam gargalo de gestão de acesso.",
        "topic": "Dashboards",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "O link público do dashboard, que atualiza sozinho a cada minuto",
                true
            ],
            [
                "Um slideshow com prints semanais do dashboard na TV da recepção",
                false
            ],
            [
                "Contas de usuário somente leitura criadas para a TV da recepção",
                false
            ],
            [
                "Exportar o dashboard em PDF todas as manhãs por email ao time",
                false
            ]
        ]
    },
    {
        "statement": "Numa demonstração para o cliente, o time precisa alternar ao vivo entre env:prod e env:staging em um dashboard de 20 widgets, sem editar as queries uma a uma na frente da plateia. Qual recurso resolve a demonstração?",
        "explanation": "A template variable ligada à tag env adiciona um seletor no topo do dashboard e as queries que usam $env passam a obedecê-lo: trocar o valor refiltra os 20 widgets de uma vez. Duas cópias do dashboard multiplicam manutenção, e régua de tempo ou filtros salvos não trocam o ambiente das queries.",
        "topic": "Dashboards",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Uma template variable env referenciada como $env nas queries",
                true
            ],
            [
                "Duas cópias do dashboard, uma por ambiente, mantidas em paralelo",
                false
            ],
            [
                "Um filtro salvo no Dashboard List para cada ambiente",
                false
            ],
            [
                "Trocar a régua de tempo do dashboard entre os dois ambientes",
                false
            ]
        ]
    },
    {
        "statement": "Na query avg:system.cpu.user{env:prod}by{host} de um widget de timeseries, o time de engenheiros recém contratados está aprendendo a ler a barra de query do Datadog. Quais duas afirmações descrevem corretamente o que essa query faz? (Selecione DUAS opções.)",
        "explanation": "O trecho entre chaves é o filtro: só os pontos que carregam a tag env:prod entram na série. O by{host} é o agrupamento: cada host que reporta a métrica vira uma série própria no gráfico. O avg é agregação de espaço entre as fontes, não de tempo, e nenhum trecho renomeia séries na legenda.",
        "topic": "Queries de métrica",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "O trecho {env:prod} filtra: só entram pontos com a tag",
                true
            ],
            [
                "O by{host} cria uma série por cada host que reporta",
                true
            ],
            [
                "O trecho {env:prod} agrupa uma série por valor da tag env",
                false
            ],
            [
                "O avg combina os pontos no tempo dentro de buckets",
                false
            ],
            [
                "O by{host} renomeia a série na legenda com o nome do host",
                false
            ]
        ]
    },
    {
        "statement": "O gráfico de latência média por host de um serviço fica serrilhado demais: picos de poucos segundos fazem a leitura impossível na reunião diária. O time quer suavizar a série mantendo uma linha por host. O que fazer na query do widget?",
        "explanation": "O rollup agrega os pontos ao longo do tempo em buckets: com janelas de 5 minutos, cada linha por host continua existindo, porém desenhada com pontos mais suaves. Trocar avg por max ressaltaria os picos, remover o filtro não muda o serrilhado e ampliar a janela do dashboard muda o recorte, não a granularidade das linhas.",
        "topic": "Queries de métrica",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Aplicar rollup com buckets de 5 minutos na mesma query",
                true
            ],
            [
                "Trocar o agregador de espaço da query de avg para max",
                false
            ],
            [
                "Remover o filtro de tag env da query do gráfico",
                false
            ],
            [
                "Aumentar a janela de tempo do dashboard para trinta dias",
                false
            ]
        ]
    },
    {
        "statement": "Na black friday, o time quer sobrepor no mesmo gráfico o tráfego do momento e o tráfego da mesma sexta da semana passada, para comparar o comportamento hora a hora. Qual função de query entrega a segunda linha?",
        "explanation": "O timeshift desloca a série no tempo: uma segunda query com timeshift(-1w) desenha o tráfego de sete dias atrás alinhado ao horário atual. O rollup suaviza a própria série em buckets, per_second normaliza contagem em taxa e ampliar a janela do dashboard apenas mostra as duas sextas separadas no eixo.",
        "topic": "Queries de métrica",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "timeshift(-1w) numa segunda query da mesma métrica",
                true
            ],
            [
                "rollup(avg, 604800) na mesma query do gráfico",
                false
            ],
            [
                "per_second() aplicado nas duas queries do gráfico",
                false
            ],
            [
                "Aumentar a janela do dashboard para cobrir as duas sextas",
                false
            ]
        ]
    },
    {
        "statement": "Com 40 hosts reportando, o gráfico da query avg:system.cpu.user{env:prod} desenha uma única linha, e o time esperava enxergar o comportamento de cada máquina para achar a pior delas. O que explica o resultado e como ver uma linha por host?",
        "explanation": "Sem o by, a agregação de espaço combina todas as fontes da métrica, os 40 hosts, numa única série agregada; a linha única é o comportamento esperado, não um bug. Acrescentar by{host} abre uma série por máquina. O rollup agrega tempo, não fontes, e trocar avg por max continuaria desenhando uma linha só.",
        "topic": "Queries de métrica",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Acrescentar by{host} na query, abrindo uma série por host",
                true
            ],
            [
                "Aplicar rollup(avg, 300) na query para dividir em buckets",
                false
            ],
            [
                "Trocar o agregador de avg para max para separar as fontes",
                false
            ],
            [
                "Reenviar a métrica pela API com uma tag nova por host",
                false
            ]
        ]
    },
    {
        "statement": "O disco do banco de logs cresce 3% por dia e está em 87% numa sexta-feira. O time quer ser avisado quando a projeção indicar que o disco vai encher nos próximos quatro dias, sem fixar threshold de valor absoluto. Qual tipo de monitor usar?",
        "explanation": "O monitor de Forecast projeta a tendência da métrica no horizonte configurado e dispara quando a projeção cruza o limite, avisando antes do disco encher. O Anomaly detecta desvio do padrão atual e não projeta futuro, o Metric com threshold de valor dispararia agora mesmo com 87% e o Host só detecta máquina parada.",
        "topic": "Monitores",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Forecast, que projeta a tendência e alerta antes do cruzamento",
                true
            ],
            [
                "Anomaly, que aprende o padrão da série e alerta no desvio",
                false
            ],
            [
                "Metric com threshold fixo acima de 95 por cento de disco usado",
                false
            ],
            [
                "Host, que vigia se a máquina do banco segue reportando",
                false
            ]
        ]
    },
    {
        "statement": "O tráfego do portal de notícias varia ao longo do dia: madrugada com 80 requisições por minuto é normal e tarde com 10 mil também. Um threshold fixo dispara falso positivo toda madrugada e o time quer alertar apenas em quedas fora do padrão de cada horário. Qual tipo de monitor?",
        "explanation": "O monitor de Anomaly aprende o padrão e a sazonalidade da série e alerta quando o valor se desvia do comportamento esperado daquele horário. Threshold fixo abaixo da média ignora a sazonalidade, Forecast projeta tendência futura em vez de comparar com o padrão e Host vigia a existência da máquina.",
        "topic": "Monitores",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Anomaly, que aprende o padrão da série",
                true
            ],
            [
                "Metric com threshold abaixo da média diária",
                false
            ],
            [
                "Forecast com projeção de queda do tráfego",
                false
            ],
            [
                "Host monitorando o balanceador de entrada",
                false
            ]
        ]
    },
    {
        "statement": "A operação precisa criar dois monitores sobre a mesma frota: um que garanta que o processo worker.py esteja rodando em cada host de fila e outro que avise quando o check do redisdb reportar status CRITICAL no host do cache. Quais dois tipos de monitor escolher? (Selecione DUAS opções.)",
        "explanation": "O tipo Process vigia a existência e a saúde de um processo escolhido por nome, exatamente o caso do worker.py em cada host. O tipo Integration vigia o status de um check de integração, disparando quando o redisdb reporta CRITICAL. Host detecta máquina sem reportar, Anomaly olha desvio de métrica e Metric compara valores com threshold.",
        "topic": "Monitores",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Process, vigiando a existência do processo pelo nome",
                true
            ],
            [
                "Integration, vigiando o status do check do redisdb",
                true
            ],
            [
                "Host, vigiando se a máquina do worker segue reportando dados",
                false
            ],
            [
                "Anomaly, vigiando o desvio do padrão histórico do processo",
                false
            ],
            [
                "Metric, vigiando a CPU média do processo worker do host",
                false
            ]
        ]
    },
    {
        "statement": "Um monitor de taxa de sucesso alerta quando a métrica cai abaixo de 97% e entra em warning abaixo de 99%. Durante uma degradação, a taxa ficou em 98,4% por vinte minutos seguidos. Qual é o estado do monitor nesse período?",
        "explanation": "Com warning em 99 e alert em 97, o valor 98,4% viola apenas o limite de aviso, então o estado é Warning durante todo o período. O estado Alert exigiria cruzar o crítico de 97, No Data exige ausência de pontos e OK exigiria nenhuma violação.",
        "topic": "Monitores",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Warning: cruzou o limite de aviso, não o crítico",
                true
            ],
            [
                "Alert: qualquer cruzamento de limite já dispara agora",
                false
            ],
            [
                "OK: só o limite crítico conta para o estado",
                false
            ],
            [
                "No Data: valor entre dois limites não é avaliado",
                false
            ]
        ]
    },
    {
        "statement": "Um monitor de CPU com alerta em 90% fica oscilando entre 89 e 92 a tarde inteira: a cada poucos minutos o estado entra e sai de Alert, gerando uma enxurrada de notificações de ida e volta. Qual configuração segura o estado na borda do limite?",
        "explanation": "O threshold de recuperação define um valor diferente e mais folgado para o monitor voltar a OK, criando a histerese que impede a oscilação na borda. Com alerta em 90 e recuperação em 85, a CPU precisa cair de fato para sair do estado. Ampliar a janela mascara o problema, e desligar renotificação ou trocar agregador não seguram a transição.",
        "topic": "Monitores",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Recovery threshold abaixo do threshold de alerta",
                true
            ],
            [
                "Ampliar a janela de avaliação do monitor para várias horas",
                false
            ],
            [
                "Desligar a renotificação do monitor até o problema parar",
                false
            ],
            [
                "Trocar o agregador da janela de avaliação para max",
                false
            ]
        ]
    },
    {
        "statement": "A política de plantão da empresa diz: incidente de faturamento precisa acordar o plantonista de madrugada, enquanto o relatório de capacidade pode esperar o início do expediente. Os dois viraram monitores. Como atribuir prioridade a cada um?",
        "explanation": "A prioridade vai de P1 a P5 e sinaliza severidade para pessoas e ferramentas de paginação: P1 é o que acorda gente de madrugada, P5 é o que espera o expediente. Inverter os valores deixa o relatório pagando madrugada e o faturamento esperando a manhã, e igualar os dois perde a distinção que a política pede.",
        "topic": "Monitores",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "P1 no faturamento e P5 no relatório de capacidade",
                true
            ],
            [
                "P5 no faturamento e P1 no relatório de capacidade",
                false
            ],
            [
                "P1 nos dois, pois severidade é sempre máxima em plantão",
                false
            ],
            [
                "P3 nos dois, pois a severidade dos dois é equivalente",
                false
            ]
        ]
    },
    {
        "statement": "A mensagem de um monitor de pagamentos carrega o handle @pipeline-incidents, mas nada chega ao canal do Slack e o histórico mostra o monitor disparando normalmente. A administração da organização confirma que a integração do Slack nunca foi instalada. Como fazer a notificação chegar?",
        "explanation": "Handles de @menção só entregam quando a integração correspondente está instalada na organização, então instalar a integração do Slack faz o handle existente passar a funcionar. Email de canal não é roteamento de Slack, importar JSON do monitor não existe e duplicar o monitor por email abandona o canal do time.",
        "topic": "Notificações",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Instalar a integração do Slack na organização da conta",
                true
            ],
            [
                "Trocar o handle @pipeline-incidents pelo email do canal do time",
                false
            ],
            [
                "Exportar o monitor como JSON e importar no workspace do Slack",
                false
            ],
            [
                "Duplicar o monitor com a notificação caindo só por email",
                false
            ]
        ]
    },
    {
        "statement": "Um monitor de CPU roda em modo multi alert agrupado por host e o título da notificação precisa ser dinâmico: cada disparo deve citar o host do grupo que entrou em alerta e o valor medido naquele momento, sem ninguém editar mensagem. Quais duas template variables preenchem isso? (Selecione DUAS opções.)",
        "explanation": "A variável {{host.name}} é preenchida no disparo com o host do grupo que alertou e a {{value}} com o número medido na avaliação. A {{threshold}} traz o limite configurado, {{last_triggered_at}} a hora do disparo e {{host}} não existe como variável de monitor; nenhuma delas entrega host e valor medido juntos.",
        "topic": "Notificações",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "{{host.name}}, com o host do grupo que disparou o alerta",
                true
            ],
            [
                "{{value}}, com o valor medido na avaliação do monitor",
                true
            ],
            [
                "{{threshold}}, preenchida com o limite crítico configurado",
                false
            ],
            [
                "{{last_triggered_at}}, preenchida com a hora do disparo",
                false
            ],
            [
                "{{host}}, preenchida com o nome do host afetado",
                false
            ]
        ]
    },
    {
        "statement": "Um único monitor de erros roda agrupado por serviço sobre 15 serviços, e cada serviço tem um time dono diferente que só deve ser acionado quando o alerta for do próprio serviço. Como construir a mensagem para rotear cada disparo ao dono certo?",
        "explanation": "O bloco condicional {{#is_match}} sobre a tag do grupo renderiza o trecho de texto com o @ do time apenas quando o serviço que disparou bate com o valor testado. Encadeando blocos por serviço, um único monitor cobre os 15 com roteamento correto. Webhook que replica para todos notifica quem não é dono, e monitor por serviço multiplica configuração.",
        "topic": "Notificações",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Bloco {{#is_match}} em service.name com o @ do dono",
                true
            ],
            [
                "Webhook único que replica o alerta para todos os times",
                false
            ],
            [
                "Mensagem fixa com o email do plantão geral da empresa",
                false
            ],
            [
                "Um monitor separado por serviço, cada um com seu @ fixo",
                false
            ]
        ]
    },
    {
        "statement": "No sábado das 6h às 10h, a migração do serviço de pagamentos derruba temporariamente vários monitores ao mesmo tempo, de CPU, de erro e de latência, todos eles filtrados pela tag service:pagamentos nas queries. Como silenciar exatamente essa janela sem perder a avaliação dos monitores?",
        "explanation": "O downtime com escopo pela tag silencia as notificações de todos os monitores cujas queries tocam service:pagamentos durante a janela agendada, mantendo avaliação e histórico. Downtime monitor por monitor vira lista manual e esquecível, desligar monitores remove a cobertura caso a migração vaze incidente real e subir thresholds mascara o problema.",
        "topic": "Notificações",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Agendar downtime com escopo na tag service:pagamentos",
                true
            ],
            [
                "Downtime monitor por monitor, um agendamento para cada",
                false
            ],
            [
                "Desligar os monitores e religar ao fim da manutenção",
                false
            ],
            [
                "Mudar os thresholds para cima durante a manutenção",
                false
            ]
        ]
    },
    {
        "statement": "Depois de ajustar a conexão do Redis no conf.yaml, o operador quer confirmar na hora se a integração está rodando no ciclo do Agent e ler os erros e warnings que ela própria reporta. Qual comando entrega esse retrato?",
        "explanation": "O datadog-agent status devolve o panorama completo, incluindo a seção Running Checks com cada integração, quantas vezes rodou e seus erros e warnings. O health devolve só um veredito curto, o flare empacota diagnóstico para o suporte e o redisdb não tem seção no datadog.yaml.",
        "topic": "Comandos do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "datadog-agent status, na seção Running Checks",
                true
            ],
            [
                "datadog-agent health, que dá o veredito do Agent",
                false
            ],
            [
                "datadog-agent flare, que envia os logs ao suporte",
                false
            ],
            [
                "cat do datadog.yaml para achar a seção do redisdb",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança aprovou o envio de diagnóstico ao suporte do Datadog com uma condição: a API key e demais credenciais não podem viajar no pacote. Qual forma de enviar o pacote atende à condição?",
        "explanation": "O datadog-agent flare coleta configuração e logs, mascara segredos como chaves e senhas antes do envio e entrega o pacote ao suporte. Compactar o diretório à mão ou colar o datadog.yaml no ticket viajam com as credenciais em claro, e o diagnose testa conectividade, não envia pacote de suporte.",
        "topic": "Comandos do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "datadog-agent flare, que mascara segredos antes do envio",
                true
            ],
            [
                "Compactar /etc/datadog-agent num zip e anexar no ticket",
                false
            ],
            [
                "Colar o conteúdo integral do datadog.yaml no corpo do ticket",
                false
            ],
            [
                "datadog-agent diagnose, que exporta a configuração resolvida",
                false
            ]
        ]
    },
    {
        "statement": "Depois de uma mudança no firewall corporativo, um host passou a entregar dados ao Datadog de forma intermitente, sem nenhum erro de configuração. O time quer testar o caminho de rede entre o Agent e os serviços do Datadog. Qual comando faz essa bateria?",
        "explanation": "O datadog-agent diagnose executa testes de conectividade do sistema, checando o caminho até o Datadog, o exame certo para suspeita de firewall. O check system roda a coleta uma vez, o hostname imprime o nome reportado e o config gerencia chaves em runtime: nenhum testa rede.",
        "topic": "Comandos do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "datadog-agent diagnose, com testes de conectividade",
                true
            ],
            [
                "datadog-agent check system, que executa a coleta uma vez",
                false
            ],
            [
                "datadog-agent hostname, que imprime o nome reportado",
                false
            ],
            [
                "datadog-agent config, que gerencia a config em runtime",
                false
            ]
        ]
    },
    {
        "statement": "O Datadog Agent roda como contêiner no Docker de um host de preparação e o operador, acostumado com hosts Linux, quer ver o panorama completo dos checks, do forwarder e do DogStatsD dentro do contêiner. Qual comando usar?",
        "explanation": "Em contêiner o binário é agent e o panorama completo entra com docker exec seguido de agent status, o equivalente do datadog-agent status do host. O comando datadog-agent info não existe no Agent 7, docker logs mostra a saída do contêiner sem o retrato estruturado e rodar o comando no host do daemon não alcança o contêiner.",
        "topic": "Comandos do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "docker exec -it <container> agent status",
                true
            ],
            [
                "docker logs <container> seguido de grep de error",
                false
            ],
            [
                "sudo datadog-agent status direto no host do daemon",
                false
            ],
            [
                "docker exec -it <container> datadog-agent info",
                false
            ]
        ]
    },
    {
        "statement": "As traces do APM de um serviço sumiram da interface, mas as métricas de sistema do mesmo host continuam chegando normalmente. No host, o time quer abrir o log do componente do Agent responsável pela coleta de traces. Qual arquivo?",
        "explanation": "Cada componente do Agent escreve seu próprio arquivo em /var/log/datadog: o trace-agent.log é do coletor de traces do APM, o candidato certo. O agent.log é do núcleo, o process-agent.log da coleta de processos e o dogstatsd.log do servidor DogStatsD.",
        "topic": "Logs do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "trace-agent.log",
                true
            ],
            [
                "agent.log",
                false
            ],
            [
                "process-agent.log",
                false
            ],
            [
                "dogstatsd.log",
                false
            ]
        ]
    },
    {
        "statement": "Na segunda-feira, o time foi investigar um erro que aconteceu no domingo à noite, mas o agent.log do host só contém linhas de segunda. Onde estão as linhas de domingo e o que rege esse comportamento?",
        "explanation": "O Agent rotaciona o log sozinho quando atinge cerca de 10 MB: as linhas antigas vão para agent.log.1 e um arquivo novo começa, sem interferência do logrotate do sistema. O journal guarda o serviço, não substitui o arquivo, e nenhum componente herda o log de outro.",
        "topic": "Logs do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Em agent.log.1, pois o log rotaciona a cada 10 MB",
                true
            ],
            [
                "Em agent.log.old, rotacionado diariamente pelo logrotate",
                false
            ],
            [
                "No journalctl do systemd, que guarda todo o histórico",
                false
            ],
            [
                "Em jmxfetch.log, que herda o log do componente anterior",
                false
            ]
        ]
    },
    {
        "statement": "Um erro intermitente do Agent só aparece de madrugada e o time vai reproduzi-lo durante algumas horas com o máximo de detalhe registrado nos logs. Quais duas ações fazem parte dessa preparação? (Selecione DUAS opções.)",
        "explanation": "O nível de detalhe vem do log_level no datadog.yaml: subir para DEBUG e reiniciar o serviço faz a mudança valer e o Agent passar a registrar cada decisão interna. Rodar flare em loop não cria log novo, deixar DEBUG permanente pesa disco e I/O, e apagar o backup agent.log.1 destrói justamente o histórico que a investigação precisa.",
        "topic": "Logs do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Definir log_level: DEBUG no datadog.yaml e salvar",
                true
            ],
            [
                "Reiniciar o serviço do Agent depois da edição feita",
                true
            ],
            [
                "Rodar datadog-agent flare em loop durante a madrugada",
                false
            ],
            [
                "Deixar log_level: DEBUG como configuração permanente",
                false
            ],
            [
                "Apagar o agent.log.1 para liberar espaço em disco",
                false
            ]
        ]
    },
    {
        "statement": "O check do redisdb não aparece na seção Running Checks do datadog-agent status. Na inspeção do host, o arquivo de configuração está em /etc/datadog-agent/conf.d/conf.yaml, solto na raiz do diretório, com conteúdo correto. Qual é a correção?",
        "explanation": "O Agent só carrega integrações no formato conf.d/<nome>.d/conf.yaml: o arquivo solto na raiz do conf.d é ignorado por estar fora do lugar esperado. Mover para conf.d/redisdb.d/conf.yaml e reiniciar resolve. Rodar check sem mover o arquivo não encontra a configuração, renomear na raiz mantém o problema e o datadog.yaml não abriga integrações.",
        "topic": "Arquivos de configuração",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Mover para conf.d/redisdb.d/conf.yaml e reiniciar o Agent",
                true
            ],
            [
                "Renomear para redisdb.yaml na raiz do conf.d e aguardar",
                false
            ],
            [
                "Rodar datadog-agent check redisdb sem mudar o lugar do arquivo",
                false
            ],
            [
                "Colar o conteúdo dentro do datadog.yaml e reiniciar",
                false
            ]
        ]
    },
    {
        "statement": "Depois de editar o datadog.yaml, o serviço do Agent não sobe mais: o systemctl start falha e o operador suspeita de erro fatal na inicialização. Onde ler a mensagem de erro que derrubou o Agent na partida?",
        "explanation": "Quando o Agent nem inicia, o erro fatal de partida, como YAML quebrado, aparece no journal do serviço, lido com journalctl -u datadog-agent. O agent.log do disco só recebe linhas de um Agent que chegou a rodar, o status exige o serviço de pé e o flare depende de um Agent capaz de coletar o pacote.",
        "topic": "Logs do Agent",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "No journal do serviço, com journalctl -u datadog-agent",
                true
            ],
            [
                "No agent.log do disco, mas só depois que o serviço subir",
                false
            ],
            [
                "No flare, que o suporte devolve com o erro destacado",
                false
            ],
            [
                "No datadog-agent status, que roda mesmo com Agent parado",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um incidente em que a métrica de uma integração nova nunca chegou ao dashboard, o time adotou um checklist de diagnóstico de coleta para aplicar em todo caso parecido. Diante de um host cuja métrica de integração sumiu, quais três passos fazem parte desse checklist? (Selecione TRÊS opções.)",
        "explanation": "O checklist de coleta percorre a configuração antes do produto: conferir se o YAML da integração é válido, se o serviço foi reiniciado após a última edição e se api_key e site no datadog.yaml estão corretos. Recriar o dashboard age no consumo de um dado que nem chegou, e trocar a API key não é passo de diagnóstico.",
        "topic": "Arquivos de configuração",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Conferir se o YAML da integração é válido",
                true
            ],
            [
                "Reiniciar o serviço do Agent após a última edição",
                true
            ],
            [
                "Conferir a api_key e o site no datadog.yaml",
                true
            ],
            [
                "Recriar o dashboard onde a métrica deveria sair",
                false
            ],
            [
                "Trocar a API key por uma nova gerada na organização",
                false
            ]
        ]
    },
    {
        "statement": "Depois de uma rotação de chaves na organização, um host de produção parou de enviar dados. O serviço do Agent está de pé e o datadog-agent status mostra o forwarder registrando respostas 401 de autenticação; os outros hosts da mesma conta seguem normais. Qual é a correção?",
        "explanation": "Respostas 401 no forwarder significam autenticação rejeitada: a rotação invalidou a api_key que o Agent do host ainda carrega, e a correção é atualizar a chave no datadog.yaml e reiniciar o serviço para recarregá-la. Firewall bloqueado não gera 401, gera falha de conexão, e os outros hosts da conta seguem entregando. O flare é pacote de diagnóstico para o suporte, não corrige credencial, e reinstalar sem trocar a chave reproduz o mesmo erro.",
        "topic": "Forwarder e API key",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Atualizar a api_key no datadog.yaml do host e reiniciar o serviço do Agent",
                true
            ],
            [
                "Liberar a porta 443 de saída no firewall do host e aguardar a reconexão",
                false
            ],
            [
                "Rodar datadog-agent flare e encaminhar o pacote coletado ao suporte do Datadog",
                false
            ],
            [
                "Reinstalar o Agent do zero no host baixando a versão mais recente do pacote",
                false
            ]
        ]
    },
    {
        "statement": "Uma política nova passou a obrigar todo tráfego de saída do datacenter a passar pelo proxy corporativo. O Agent segue de pé e coleta normalmente, mas o forwarder não consegue entregar nada: um curl direto ao endpoint do Datadog falha por timeout e o mesmo curl configurado com o proxy funciona. O que fazer?",
        "explanation": "O sintoma é do caminho de saída, não de credencial: o host só alcança o Datadog pelo proxy, e o proxy do Agent se configura no datadog.yaml, ou nas variáveis DD_PROXY_HTTPS no caso de contêiner, seguido de reinício do serviço. Como o curl pelo proxy funciona, destino e chave estão bons. Trocar site, regenerar chave ou abrir a 8125 atacam destino, autenticação e caminho local, nenhuma das frentes que aparece como falha aqui.",
        "topic": "Proxy de saída",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Configurar o proxy no datadog.yaml do Agent e reiniciar o serviço",
                true
            ],
            [
                "Trocar o campo site para a região atendida pelo proxy na mesma reinicialização",
                false
            ],
            [
                "Regenerar a api_key da organização e atualizar o host com a nova chave",
                false
            ],
            [
                "Abrir a porta UDP 8125 no firewall entre a aplicação e o Agent do host",
                false
            ]
        ]
    },
    {
        "statement": "O time criou um monitor de No Data para a métrica de uma integração nova e ele disparou de madrugada. No host, o datadog-agent status não lista a integração em Running Checks e o ls da pasta mostra apenas o arquivo conf.yaml.example original da instalação. Como resolver?",
        "explanation": "Arquivo .example não é carregado: a integração só nasce depois de um conf.yaml de verdade na pasta certa, seguido de reinício do serviço. O monitor de No Data disparou justamente porque a métrica nunca foi coletada, então o que se corrige é a coleta, não o alerta. Rodar o check à mão não carrega configuração inexistente, janela maior só atrasaria o aviso e a chave não é o problema porque os outros checks do host seguem subindo.",
        "topic": "conf.d e restart",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Copiar o arquivo sem o sufixo .example, preencher e reiniciar o Agent",
                true
            ],
            [
                "Rodar datadog-agent check na integração para forçar o carregamento dela",
                false
            ],
            [
                "Recriar o monitor com uma janela de avaliação maior para reduzir o ruído",
                false
            ],
            [
                "Trocar a api_key do host por uma chave recém gerada na organização",
                false
            ]
        ]
    },
    {
        "statement": "Um pod novo de cache recebeu o check do redisdb por annotation de auto-discovery e as métricas chegam: o Metric Explorer mostra a série com a tag do pod. No dashboard da equipe, com template variable filtrando por env:prod, o pod não aparece em nenhum widget. Qual é a causa mais provável?",
        "explanation": "Se a série existe no Metric Explorer e some no dashboard, a coleta está saudável e o recorte é quem exclui: a template variable só lista valores de env presentes nos dados, e o pod novo subiu sem a tag env:prod que os outros carregam. Régua de tempo não explica, porque o filtro valeria para qualquer período com dado. A correção é padronizar a tag no manifesto do pod, pela annotation de tags do auto-discovery, para o check herdar env:prod.",
        "topic": "Auto-discovery e template variables",
        "domain": "Data Collection",
        "options": [
            [
                "O pod novo não carrega a tag env que a template variable filtra",
                true
            ],
            [
                "A régua de tempo do dashboard cobre um período anterior ao deploy do pod",
                false
            ],
            [
                "O Agent do nó ainda não sincronizou o inventário de contêineres com o Datadog",
                false
            ],
            [
                "A query dos widgets usa uma agregação espacial que esconde séries novas",
                false
            ]
        ]
    },
    {
        "statement": "A fatura de custom metrics dobrou no mês. O time conferiu que o único evento do período foi a inclusão da tag request_id na métrica de checkout enviada por DogStatsD; cada requisição gera um valor novo de tag. O que resolve o crescimento sem perder o gráfico por ambiente?",
        "explanation": "Custom metrics são cobradas pela combinação única de nome e valores de tags: uma tag que muda a cada requisição multiplica as séries na velocidade do tráfego. Intervalo de flush e tipo da métrica não mudam a contagem de séries, e a integração de nuvem não gera essas custom metrics. Manter as tags de ambiente e região preserva a visão agregada com poucas combinações.",
        "topic": "Cardinalidade de tags",
        "domain": "Data Collection",
        "options": [
            [
                "Remover a tag request_id do envio e manter as tags de baixa cardinalidade",
                true
            ],
            [
                "Aumentar o intervalo de flush do DogStatsD para reduzir a frequência de envio",
                false
            ],
            [
                "Trocar o tipo da métrica de count para gauge antes do próximo fechamento",
                false
            ],
            [
                "Desativar a integração de nuvem da conta até o fim do período de cobrança",
                false
            ]
        ]
    },
    {
        "statement": "O monitor da taxa de erros ficou mudo durante um incidente real: a métrica saltou de 0.5 para 38 por cento e nenhum alerta saiu. A condição do monitor avalia a taxa abaixo de 0.1 e o evento confirma que a avaliação rodou em todo o período. O que está errado?",
        "explanation": "Com a condição abaixo de 0.1, a taxa em 38 é o estado mais tranquilo possível para o monitor: ele dispara quando o erro quase some, o oposto do desejado. O incidente manteve a métrica viva e avaliada, então No Data e janela longa não se aplicam, e o recovery depende da condição principal estar correta. A correção é reescrever a condição para acima do limite aceitável.",
        "topic": "Condição do monitor",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "A condição está invertida: deveria alertar quando a taxa está acima do limite",
                true
            ],
            [
                "A janela de avaliação está longa demais para o pico sustentado do incidente",
                false
            ],
            [
                "O monitor perdeu pontos por No Data no auge do incidente e travou o estado",
                false
            ],
            [
                "A notificação só sai na recuperação, porque o recovery threshold virou o gatilho",
                false
            ]
        ]
    },
    {
        "statement": "Toda segunda às 4h roda uma manutenção que dispara três monitores de CPU por meia hora. Para o barulho parar, o plantonista desligou os monitores na segunda passada e só religou na quarta, ficando duas madrugadas sem proteção. Qual recurso resolve a recorrência sem abrir buracos de monitoramento?",
        "explanation": "Downtime recorrente silencia as notificações exatamente na janela marcada e expira sozinho, mantendo os monitores avaliando e com histórico intacto o resto do tempo. Desligar o monitor suspende a avaliação e é fácil de esquecer, como as duas madrugadas descobriram. Subir limites esconde incidentes reais fora da manutenção e redirecionar notificações só muda o destino do ruído, sem separar alerta de caso real.",
        "topic": "Downtime",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Agendar downtime recorrente para a janela da manutenção nos três monitores",
                true
            ],
            [
                "Manter os monitores desligados por padrão e ligá-los só fora da manutenção",
                false
            ],
            [
                "Subir os limites de CPU dos monitores acima do pico conhecido da manutenção",
                false
            ],
            [
                "Redirecionar as notificações dos três monitores para uma caixa de email descartável",
                false
            ]
        ]
    },
    {
        "statement": "Um dashboard de produção com 40 widgets ficou lento: chega a levar dezenas de segundos para abrir em qualquer navegador. A template variable de filtro usa a tag user da métrica custom de tráfego, que carrega milhares de valores, e um timeseries desenha a consulta com escopo aberto por host. Quais DUAS ações atacam a causa? (Selecione DUAS opções.)",
        "explanation": "A lentidão nasce do custo das consultas: a template variable com milhares de valores precisa enumerar a cardinalidade toda a cada abertura, e o timeseries aberto por host puxa séries demais de uma vez. Trocar o filtro para tag de baixa cardinalidade e restringir a query cortam o volume na origem. Screenboard não muda o custo por widget, janela maior aumenta o volume consultado e auto-refresh mais rápido só agrava a fila de consultas.",
        "topic": "Template variables",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Refazer a template variable sobre uma tag de baixa cardinalidade, como env",
                true
            ],
            [
                "Restringir o escopo da query do timeseries pesado com tags e limite de séries",
                true
            ],
            [
                "Converter o dashboard de timeboard para screenboard para dividir o carregamento",
                false
            ],
            [
                "Aumentar a janela de tempo padrão do dashboard para diluir os picos de consulta",
                false
            ],
            [
                "Ativar o auto-refresh mais rápido para os widgets voltarem a responder antes",
                false
            ]
        ]
    },
    {
        "statement": "Uma aplicação que rodava direto no host enviava métricas DogStatsD para 127.0.0.1:8125 e funcionava. A app foi empacotada em contêiner, o Datadog Agent roda em outro contêiner no mesmo host, e as métricas custom pararam de chegar, enquanto as métricas de contêiner coletadas pelo Agent seguem normais. Qual é a causa provável?",
        "explanation": "Cada contêiner tem seu próprio namespace de rede: 127.0.0.1 dentro do contêiner da aplicação aponta para o próprio contêiner, onde não existe listener do DogStatsD. As métricas do Agent seguem normais porque o caminho delas até o Datadog não mudou. A correção é apontar o envio para o endereço do contêiner do Agent, como com a variável DD_AGENT_HOST, ou compartilhar a rede entre os contêineres.",
        "topic": "DogStatsD em contêineres",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "O localhost do contêiner da app não é o do contêiner do Agent",
                true
            ],
            [
                "O DogStatsD do Agent parou de escutar depois da mudança para contêiner",
                false
            ],
            [
                "A api_key do Agent não é válida para métricas enviadas por contêiner",
                false
            ],
            [
                "A porta 8125 precisa ser publicada em TCP no docker run da aplicação",
                false
            ]
        ]
    },
    {
        "statement": "Uma aplicação roda num servidor dedicado e o Datadog Agent em outro host da mesma rede. As métricas de sistema do host do Agent chegam, mas o APM segue vazio: a app está instrumentada com o tracer apontando para o IP do host do Agent na porta padrão. Quais DUAS ações habilitam a chegada dos traces? (Selecione DUAS opções.)",
        "explanation": "Por padrão o trace-agent só aceita conexões locais, e traces vindos de outro host precisam de duas coisas: o Agent autorizado a receber tráfego não local, via apm_config ou a variável DD_APM_NON_LOCAL_TRAFFIC, e o caminho TCP 8126 aberto entre os servidores. A 8125 é o caminho UDP do DogStatsD, outra frente, e a api_key do Agent não é configurada na aplicação tracer. Site errado esconderia o host inteiro, não só o APM.",
        "topic": "APM non-local traffic",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Habilitar DD_APM_NON_LOCAL_TRAFFIC no Agent para aceitar traces não locais",
                true
            ],
            [
                "Liberar a porta TCP 8126 entre o servidor da aplicação e o host do Agent",
                true
            ],
            [
                "Abrir a porta UDP 8125 no firewall entre os dois servidores para o tracer",
                false
            ],
            [
                "Regenerar a api_key usada pelo Agent e redistribuir a nova chave para a aplicação",
                false
            ],
            [
                "Trocar o campo site do datadog.yaml para a região onde o APM foi habilitado",
                false
            ]
        ]
    },
    {
        "statement": "Um script de pipelines postava métricas pela API com sucesso usando a API key da organização. Ele ganhou uma função nova que lista os monitores com GET, e a partir daí toda chamada de listagem devolve 403, enquanto o POST de métricas continua aceito. Como corrigir a listagem?",
        "explanation": "A API key autentica a organização e basta para enviar dados, mas operações de leitura e escrita de recursos da conta, como listar monitores, exigem também uma application key vinculada a um usuário com acesso. O 403 com API key válida é a assinatura clássica de application key ausente. Regenerar a API key não concede permissão de recurso, não existe elevação de API key para esse fim e trocar de endpoint não muda a exigência de credencial.",
        "topic": "Application key",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Criar uma application key e enviá-la junto com a API key na listagem",
                true
            ],
            [
                "Regenerar a API key da organização e atualizar o script com a nova chave",
                false
            ],
            [
                "Solicitar a elevação da API key para permissão de leitura no painel da org",
                false
            ],
            [
                "Trocar o endpoint de listagem para o domínio público da documentação",
                false
            ]
        ]
    },
    {
        "statement": "A empresa roda um banco gerenciado em RDS e um conjunto de instâncias EC2 com aplicações próprias. O time quer métricas do serviço de banco sem instalar nada nele e também CPU, memória e disco do sistema operacional das EC2. Quais DUAS escolhas cobrem os dois casos? (Selecione DUAS opções.)",
        "explanation": "Serviço gerenciado não recebe Agent: as métricas dele vêm do crawler da integração de nuvem, que lê a API da conta com as permissões delegadas. Métricas de sistema operacional, como CPU e disco de uma EC2, só existem com o Agent instalado no host, pois o crawler enxerga a camada da nuvem e não o sistema operacional. DogStatsD é para métricas da própria aplicação, não de infraestrutura gerenciada.",
        "topic": "Agent x crawlers",
        "domain": "Data Collection",
        "options": [
            [
                "Ativar a integração da conta AWS para o crawler coletar as métricas do RDS",
                true
            ],
            [
                "Instalar o Datadog Agent nas EC2 para as métricas do sistema operacional",
                true
            ],
            [
                "Instalar o Agent dentro da instância do RDS pelo usuário administrador do banco",
                false
            ],
            [
                "Usar apenas o crawler da conta também para CPU e disco das EC2",
                false
            ],
            [
                "Enviar as métricas do RDS por DogStatsD a partir de uma das aplicações",
                false
            ]
        ]
    },
    {
        "statement": "O time usa um dashboard só para dois momentos: durante incidentes, quando precisa de todos os gráficos na mesma janela de tempo para comparar causa e efeito, e no telão da área, onde cada indicador deve fixar a própria janela, alguns em tempo real. A briga por ajustar a régua a cada uso virou rotina. Como resolver?",
        "explanation": "Timeboard sincroniza todos os widgets numa única janela de tempo, feito para investigação de incidente, enquanto screenboard permite janelas independentes por widget, formato de painel de status. Os dois usos pedem naturezas diferentes de dashboard, e manter um de cada papel encerra a disputa da régua. Fixar 15 minutos quebra o telão ou a investigação, e duplicar sem mudar a natureza repete o mesmo conflito.",
        "topic": "Timeboard x screenboard",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Manter um timeboard para investigação e um screenboard para o telão",
                true
            ],
            [
                "Fixar a régua de tempo do dashboard atual em 15 minutos para os dois usos",
                false
            ],
            [
                "Duplicar o dashboard atual e proteger a cópia do telão com permissão de leitura",
                false
            ],
            [
                "Trocar todos os widgets do dashboard atual por query values com auto-refresh",
                false
            ]
        ]
    },
    {
        "statement": "Um serviço processa jobs e o time vai instrumentá-lo com DogStatsD. Precisa acompanhar o tamanho atual da fila interna, um valor que sobe e desce a cada leitura, e o total de jobs finalizados a cada intervalo de flush. Quais DUAS escolhas de tipo de métrica estão corretas? (Selecione DUAS opções.)",
        "explanation": "gauge descreve um valor de instante, como o tamanho da fila no momento da leitura; count descreve eventos acumulados desde o flush anterior, como os jobs finalizados. Trocar os papéis quebra a semântica: count de fila não acumula nada e gauge de eventos não soma intervalo. histogram serve para distribuições, como latências, não para acompanhar tamanho pontual nem total acumulado.",
        "topic": "Tipos de métrica DogStatsD",
        "domain": "Data Collection",
        "options": [
            [
                "gauge para o tamanho atual da fila interna em cada leitura",
                true
            ],
            [
                "count para os jobs finalizados a cada intervalo de flush",
                true
            ],
            [
                "count para o tamanho atual da fila interna em cada leitura",
                false
            ],
            [
                "gauge para somar os jobs finalizados a cada intervalo de flush",
                false
            ],
            [
                "histogram para o total acumulado de jobs finalizados no processo",
                false
            ]
        ]
    },
    {
        "statement": "A segurança liberou a saída do datacenter para o Datadog por uma lista de IPs fixos. Meses depois, um grupo de hosts parou de entregar de uma vez, sem mudança alguma do lado da conta: as chaves estavam válidas e o status mostrava falha de conexão no forwarder. Qual é a causa provável e a correção?",
        "explanation": "A recomendação do Datadog é liberar a saída por domínio justamente porque os IPs por trás dos endpoints podem mudar sem aviso prévio, e uma lista fixa envelhece silenciosamente até quebrar um grupo inteiro de hosts. Falha de conexão no forwarder com chave válida fecha o diagnóstico de rede. Rotação de chave, versão de Agent e site errado produzem outros sintomas, não conectividade interrompida em lote.",
        "topic": "Firewall de saída por DNS",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Os endpoints mudaram de IP e a regra envelheceu; liberar por domínio DNS",
                true
            ],
            [
                "A api_key do grupo expirou em lote; rotacionar as chaves dos hosts afetados",
                false
            ],
            [
                "O Agent ficou desatualizado e parou de resolver os IPs; atualizar o pacote",
                false
            ],
            [
                "O site da conta mudou de região; corrigir o campo site e reiniciar o Agent",
                false
            ]
        ]
    },
    {
        "statement": "Num incidente de latência, o time parte do gráfico da métrica no dashboard, quer abrir o trace da requisição lenta do mesmo serviço e do mesmo minuto e ainda chegar ao log de erro correspondente. O que permite esse caminho entre os três pilares no Datadog?",
        "explanation": "A ponte entre os pilares é a metadata compartilhada: quando métrica, trace e log carregam as mesmas tags, como service, env e host, a navegação de um dado para outro no mesmo recorte passa a funcionar. Dashboard é tela, não correlação, monitores com o mesmo limite não ligam nada entre si e o hostname sozinho não separa serviços diferentes rodando no mesmo host.",
        "topic": "Tags correlacionando pilares",
        "domain": "Essential Concepts",
        "options": [
            [
                "Tags consistentes, como service e env, aplicadas às métricas, traces e logs",
                true
            ],
            [
                "A exibição dos três tipos de dado no mesmo dashboard por widgets sincronizados",
                false
            ],
            [
                "A criação de monitores nos três pilares com o mesmo limite de alerta",
                false
            ],
            [
                "A correlação automática por hostname do host onde tudo foi coletado",
                false
            ]
        ]
    },
    {
        "statement": "Um host de aplicação com 64 GB de RAM mantém system.mem.used em 92 por cento há semanas, com page cache dominando a memória, e o monitor de memória dispara alarmes falsos toda semana. A aplicação não sofre e o time quer alertar apenas quando a memória disponível de verdade ficar apertada. Qual métrica usar no monitor?",
        "explanation": "A maior parte do usado pode ser page cache, que o kernel libera sob demanda; system.mem.usable representa a memória realmente disponível, incluindo o recuperável, e é a base certa para alertar aperto real. Manter o used com limite mais alto apenas posterga o mesmo alarme falso. Swap pode ficar ocupado por decisão do kernel sem aperto atual, e o total é constante no hardware.",
        "topic": "Métricas de memória",
        "domain": "Essential Concepts",
        "options": [
            [
                "system.mem.usable abaixo de um limite mínimo, pois desconta o que é recuperável",
                true
            ],
            [
                "system.mem.used acima de um limite alto, calibrado acima dos 92 por cento atuais",
                false
            ],
            [
                "system.swap.used acima de um limite, pois swap em uso é sempre sinônimo de aperto",
                false
            ],
            [
                "system.mem.total abaixo de um limite, pois o total cai quando a pressão aumenta",
                false
            ]
        ]
    },
    {
        "statement": "O suporte do Datadog pediu o flare de 40 hosts de uma frota gerenciada pelo Fleet Automation para investigar um caso. Os hosts ficam numa rede sem acesso SSH para o time de operações, e a solução precisa valer para a frota toda sem abrir acesso novo. Como disparar a coleta?",
        "explanation": "O flare pode ser disparado pela interface do Fleet Automation nos hosts gerenciados, sem linha de comando nem SSH, coletando o mesmo pacote de configuração e logs com os segredos mascarados. Abrir exceção de SSH contraria a restrição de acesso, agendar cron com flare exige o acesso que não existe e o diagnose testa conectividade sem empacotar diagnóstico para o suporte.",
        "topic": "Fleet Automation",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Pela UI do Fleet Automation, disparando o flare nos hosts gerenciados",
                true
            ],
            [
                "Abrindo exceção de SSH temporária nos 40 hosts e rodando o flare em cada um",
                false
            ],
            [
                "Agendando um cron com datadog-agent flare em todos os hosts pelo pipeline",
                false
            ],
            [
                "Enviando o diagnóstico do datadog-agent diagnose de cada host por email",
                false
            ]
        ]
    },
    {
        "statement": "Um host novo não aparece na organização criada no site datadoghq.eu. O datadog-agent status mostra o forwarder entregando transações com sucesso e nenhum erro, a api_key é válida e o host nasceu de uma imagem base usada em outra conta. Como confirmar o destino e corrigir?",
        "explanation": "Forwarder entregando com sucesso significa que os dados vão para uma conta que os aceita: a imagem base carregava um site antigo, e o destino se confirma no configcheck, que mostra a configuração resolvida após o merge de arquivo e variáveis. Corrigir o site para datadoghq.eu e reiniciar passa a entregar no lugar certo. Chave válida e rede aberta já estão descartadas pelos sintomas, e hostname não muda o destino.",
        "topic": "Site e configcheck",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Rodar datadog-agent configcheck, corrigir o site carregado e reiniciar",
                true
            ],
            [
                "Regenerar a api_key e reinstalar o Agent do zero com o comando oficial",
                false
            ],
            [
                "Fixar o hostname do host no datadog.yaml e aguardar a próxima entrega",
                false
            ],
            [
                "Rodar datadog-agent diagnose para reprovar o caminho de rede até a região",
                false
            ]
        ]
    },
    {
        "statement": "Um check customizado em Python rodava como fila_check e foi renomeado para jobs_check.py para seguir o padrão de nomes do time. Depois da mudança, o check sumiu do datadog-agent status e a métrica parou de chegar, sem nenhum outro ajuste no host. O que faltou?",
        "explanation": "Check customizado nasce do par checks.d/<nome>.py e conf.d/<nome>.d/conf.yaml com o mesmo nome: renomear só o código quebra o casamento e o Agent deixa de carregar o check, além de sempre precisar do reinício para reler os arquivos. O datadog.yaml não registra checks customizados, converter para shell foge do problema e o DEBUG apenas detalha o que já acontece, sem recarregar nada.",
        "topic": "Checks customizados",
        "domain": "Data Collection",
        "options": [
            [
                "Renomear a pasta e o conf.yaml em conf.d para o mesmo nome do .py e reiniciar",
                true
            ],
            [
                "Registrar o novo nome do check na seção checks do datadog.yaml antes de reiniciar",
                false
            ],
            [
                "Converter o check para um shell script em checks.d com o nome antigo",
                false
            ],
            [
                "Aumentar o log_level para DEBUG e aguardar o Agent recarregar os arquivos",
                false
            ]
        ]
    },
    {
        "statement": "Um monitor alerta quando a CPU passa de 90 por cento, avaliando a média da última hora. Um pico real de 5 minutos a 97 por cento não gerou notificação, e o time considera esse pico alarmável. O evento do monitor mostra a avaliação rodando e a métrica viva durante todo o episódio. O que ajustar?",
        "explanation": "Com janela de uma hora, um pico de 5 minutos é diluído na média e não cruza o limite, mesmo com a avaliação rodando corretamente; reduzir a janela faz o pico pesar na avaliação e disparar. Baixar o limite para compensar a diluição gera alarmes falsos no tráfego normal, soma não faz sentido nessa unidade e recovery trata a saída do estado, não a entrada nele.",
        "topic": "Janela de avaliação",
        "domain": "Data Visualization & Utilization",
        "options": [
            [
                "Reduzir a janela de avaliação para que o pico pese na média e dispare",
                true
            ],
            [
                "Reduzir o limite para 70 por cento, compensando a média diluída da hora",
                false
            ],
            [
                "Trocar a agregação da query de média para soma para amplificar o sinal",
                false
            ],
            [
                "Configurar o recovery threshold mais baixo para o estado sair mais rápido",
                false
            ]
        ]
    },
    {
        "statement": "Um host de produção parou de aparecer no Datadog depois de uma mudança de rede no datacenter. O serviço do Agent está de pé e o time precisa seguir o caminho padrão de diagnóstico antes de escalar o caso. Quais TRÊS passos compõem esse diagnóstico? (Selecione TRÊS opções.)",
        "explanation": "O caminho clássico do host mudo cobre as três frentes: estado e entrega no status, pela leitura do forwarder e das mensagens de chave; configuração carregada no configcheck, que revela site e api_key após o merge de arquivo e variáveis; e conectividade de saída na 443, pelo diagnose ou curl. Template variable é recorte de dashboard, consumidor do dado, e flare é pacote para o suporte, não ação corretiva em loop.",
        "topic": "Diagnóstico do host mudo",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "Rodar datadog-agent status e ler o forwarder e as mensagens de chave",
                true
            ],
            [
                "Confirmar com datadog-agent configcheck o site e a chave carregados",
                true
            ],
            [
                "Testar a saída até o Datadog na 443 com curl ou datadog-agent diagnose",
                true
            ],
            [
                "Refazer as template variables do dashboard usado para acompanhar o host",
                false
            ],
            [
                "Rodar datadog-agent flare em loop até o host reaparecer na lista",
                false
            ]
        ]
    },
    {
        "statement": "As métricas do redisdb chegam e aparecem em qualquer consulta sem filtro, mas a query do dashboard com {env:prod} não retorna nada, enquanto os demais widgets com env:prod funcionam. A integração roda num host dedicado à cache e o check está limpo no status. O que falta?",
        "explanation": "A série existe e o filtro é quem a exclui: a métrica da integração não carrega a tag env porque ninguém a marcou, e o lugar direto é a seção tags da instância no conf.d/redisdb.d/conf.yaml, seguido de reinício. Os outros widgets funcionam porque suas métricas já nascem com a tag. Sufixo no nome criaria outra métrica, trocar o filtro esconde o problema e reinstalar do .example apagaria a configuração válida.",
        "topic": "Tags de integração",
        "domain": "Data Collection",
        "options": [
            [
                "Adicionar a tag env:prod na instância do conf.yaml da integração",
                true
            ],
            [
                "Renomear a métrica para incluir o ambiente como sufixo do nome",
                false
            ],
            [
                "Trocar o filtro do widget de env:prod para o host dedicado da cache",
                false
            ],
            [
                "Reinstalar a integração a partir do conf.yaml.example da instalação",
                false
            ]
        ]
    },
    {
        "statement": "Um host roda o Agent e uma aplicação instrumentada com tracer, e a rede local tem firewall restritivo. O time precisa definir as regras que cobrem os três caminhos de dados: envio do Agent ao Datadog, métricas DogStatsD da aplicação e traces da aplicação. Qual conjunto está correto?",
        "explanation": "O Agent envia tudo ao Datadog pela 443 em TCP de saída, o DogStatsD escuta UDP na 8125 para as métricas custom e o trace-agent escuta TCP na 8126 para os traces, ambas portas locais de entrada no host do Agent. As alternativas erradas invertem protocolos ou sentidos: a 443 não é UDP nem entrada vinda do Datadog, e a 8125 é UDP local, não o caminho de envio ao Datadog.",
        "topic": "Portas do Agent",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Saída TCP 443 para o Datadog, UDP 8125 e TCP 8126 como escuta local",
                true
            ],
            [
                "Entrada TCP 443 vinda do Datadog, TCP 8125 e UDP 8126 como escuta local",
                false
            ],
            [
                "Saída UDP 443 para o Datadog, TCP 8125 e TCP 8126 como escuta local",
                false
            ],
            [
                "Saída TCP 8125 para o Datadog, UDP 443 e TCP 8126 como escuta local",
                false
            ]
        ]
    },
    {
        "statement": "A empresa criou uma imagem base com o Agent pré-instalado e o hostname fixado na imagem para facilitar o inventário. Todas as VMs clonadas dessa imagem subiram e reportam, mas o Datadog mostra um único host acumulando tudo, com métricas se sobrescrevendo. Como corrigir a imagem?",
        "explanation": "Hostname fixo na imagem faz todo clone reportar a mesma identidade, e o Datadog passa a tratar máquinas distintas como um host só; o correto é a imagem sem override, deixando o Agent resolver o hostname real de cada instância, ou injetar identidade única por instância no provisionamento. API key é autenticação da organização, não identidade de host. Sequencial no boot troca um problema por outro e desativar coleta só esconde o sintoma.",
        "topic": "Imagem base clonada",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Remover o hostname fixo da imagem e deixar o Agent resolver por instância",
                true
            ],
            [
                "Gerar uma api_key distinta por instância no primeiro boot de cada clone",
                false
            ],
            [
                "Fixar também um número sequencial no hostname a cada boot dentro da imagem",
                false
            ],
            [
                "Desativar a coleta de processos na imagem para reduzir a colisão de dados",
                false
            ]
        ]
    },
    {
        "statement": "O time quer acompanhar as falhas de login por hora nos últimos 30 dias num gráfico de evolução, revisando a cada reunião mensal. Hoje cada falha gera um log estruturado, e a busca no Log Explorer por esse período demora e custa caro a cada abertura. Qual abordagem serve melhor a essa pergunta de agregação?",
        "explanation": "Pergunta de agregação ao longo do tempo é território de métrica: um count incrementado a cada falha e agregado por hora responde no gráfico direto, com custo estável e independente do volume de log. Busca de log reprocessa o período a cada abertura e fica pior quanto maior o histórico. Monitor é para alertar em tempo real, não para grafar evolução mensal.",
        "topic": "Métrica x busca de log",
        "domain": "Essential Concepts",
        "options": [
            [
                "Uma métrica custom de count enviada pela aplicação e grafada por hora",
                true
            ],
            [
                "Uma busca salva no Log Explorer com facet de hora executada a cada reunião",
                false
            ],
            [
                "Um monitor de taxa sobre o volume de logs de falha com janela de 30 dias",
                false
            ],
            [
                "Um dashboard de logs com template variable de mês e refresh automático",
                false
            ]
        ]
    },
    {
        "statement": "Dos 300 hosts do Host Map, nove hexágonos amanheceram sem cor e sem métrica. Filtrando pela tag de sub-rede, os nove pertencem à mesma faixa 10.20.x.x, criada no fim de semana junto de um novo grupo de segurança; os hosts das demais sub-redes seguem verdes. Qual é a próxima investigação mais provável?",
        "explanation": "Padrão agregado por sub-rede aponta para causa comum de rede, e o grupo de segurança novo é o candidato natural: testar a saída 443 de um dos hosts fecha o diagnóstico. Chave inválida e site errado não se correlacionam com sub-rede, e a versão do Agent distribuída pela mesma ferramenta não mudaria só ali. O Host Map guiou o recorte visual, mas a causa é da frente de rede.",
        "topic": "Host Map",
        "domain": "Troubleshooting Datadog",
        "options": [
            [
                "A saída 443 da nova sub-rede, suspeitando do grupo de segurança criado",
                true
            ],
            [
                "A validade individual das api_keys dos nove hosts afetados pela mudança",
                false
            ],
            [
                "A versão do Agent nos nove hosts, comparando com a dos demais da frota",
                false
            ],
            [
                "O site configurado nos nove hosts, conferindo divergência de região",
                false
            ]
        ]
    },
    {
        "statement": "O time comparou o esforço de adoção dos três pilares. As métricas de sistema dos hosts e os logs do syslog chegaram com o Agent instalado, sem mexer em nenhuma aplicação. Para enxergar o caminho interno das requisições entre serviços, o que é indispensável?",
        "explanation": "Trace distribuído nasce dentro da aplicação: é preciso instrumentar o código com a biblioteca de tracing, direto ou por injeção, para cada requisição gerar spans que cruzam os serviços. O Agent coleta sistema e logs sem tocar na aplicação, mas não inventa o caminho interno das requisições. Integrações de runtime e monitores de latência descrevem vizinhança e sintomas, não a trajetória da requisição.",
        "topic": "Instrumentação de tracing",
        "domain": "Essential Concepts",
        "options": [
            [
                "Instrumentar as aplicações com um tracer, como o ddtrace, para gerar traces",
                true
            ],
            [
                "Ativar a coleta de processos do Agent nos hosts onde os serviços rodam",
                false
            ],
            [
                "Instalar a integração do runtime, como redisdb, nos hosts de cada serviço",
                false
            ],
            [
                "Criar monitores de latência sobre as métricas de rede já coletadas pelo Agent",
                false
            ]
        ]
    },
    {
        "statement": "Um grupo de auto scaling troca os hosts a cada deploy e o monitor de erro em grupo por host passou a disparar No Data para os hosts que saem e a criar grupos novos para os que entram, enchendo o histórico de ruído. O time quer histórico limpo e alerta fiel ao serviço. Quais DUAS ações resolvem? (Selecione DUAS opções.)",
        "explanation": "O ruído nasce da identidade: host novo a cada deploy vira grupo novo, e o host que sai deixa buraco de No Data. Hostname estável controla a identidade reportada pela frota e agrupar por tag de serviço troca a granularidade efêmera por uma que atravessa deploys. Downtime manual a cada janela não escala, monitor novo por deploy multiplica o problema e desligar a notificação de No Data apenas esconde o sintoma.",
        "topic": "Hostname efêmero",
        "domain": "Infrastructure Development",
        "options": [
            [
                "Fixar um hostname estável na frota, com padrão de role e número controlado",
                true
            ],
            [
                "Agrupar o monitor por uma tag estável de serviço em vez de por host",
                true
            ],
            [
                "Silenciar manualmente com downtime o monitor em cada janela de deploy da equipe",
                false
            ],
            [
                "Criar um monitor novo por deploy e arquivar o anterior ao final do dia",
                false
            ],
            [
                "Desligar a notificação de No Data do monitor para os grupos efêmeros",
                false
            ]
        ]
    },
    {
        "statement": "A aplicação do servidor B envia métricas DogStatsD para o IP do servidor A, onde roda o Agent, e nada chega: os gráficos custom estão vazios, enquanto as métricas de sistema do próprio A seguem normais. O DogStatsD usa a porta padrão. Quais DUAS verificações compõem o diagnóstico? (Selecione DUAS opções.)",
        "explanation": "O caminho do DogStatsD é local à rede entre a aplicação e o Agent, em UDP na 8125: o diagnóstico confirma o listener no servidor A e a liberação do protocolo entre os dois servidores. As métricas de sistema do A seguem normais porque o envio ao Datadog pela 443 é outro caminho, então api_key e 443 não são suspeitos, e a 8126 é a porta dos traces, não do DogStatsD.",
        "topic": "DogStatsD UDP",
        "domain": "Networking & Agent Configuration",
        "options": [
            [
                "Confirmar o listener UDP 8125 no servidor A, com ss -ulnp filtrando a porta",
                true
            ],
            [
                "Conferir a regra de firewall entre B e A para tráfego UDP na 8125",
                true
            ],
            [
                "Abrir a porta TCP 8126 de entrada no servidor B para o tracer da aplicação",
                false
            ],
            [
                "Regenerar a api_key do Agent no servidor A e atualizar no datadog.yaml",
                false
            ],
            [
                "Liberar a porta TCP 443 de entrada no servidor A para os endpoints do Datadog",
                false
            ]
        ]
    }
];
