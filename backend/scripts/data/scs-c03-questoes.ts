// Banco de questões do simulado AWS Certified Security Specialty (SCS-C03). Regras do banco: distratores da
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
        "statement": "Uma fintech roda o banco de vendas em Amazon RDS e as aplicações em instâncias EC2. O auditor externo pergunta de quem é o patcheamento do sistema operacional do banco e do sistema operacional guest das instâncias. Qual resposta está correta?",
        "explanation": "O modelo de responsabilidade compartilhada move a fronteira conforme a classe do serviço. No RDS, serviço gerenciado, a AWS aplica patch no sistema operacional e no engine dentro da janela de manutenção escolhida pelo cliente, que segue dono de acessos, dados e configuração lógica. No EC2, infraestrutura como serviço, o SO guest, o middleware e a aplicação são do cliente. A segunda opção inverte os dois lados, a terceira transfere ao cliente um dever da AWS no serviço gerenciado e a quarta troca justamente os donos, confundindo dado regulado com patcheamento.",
        "topic": "Responsabilidade compartilhada",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "O SO do RDS é patcheado pela AWS na janela de manutenção; o SO guest do EC2 é responsabilidade do cliente.",
                true
            ],
            [
                "O SO do RDS e o SO guest do EC2 são patcheados pela AWS, pois ambos rodam sobre a infraestrutura física dela.",
                false
            ],
            [
                "O SO do RDS é patcheado pelo cliente com o AWS Systems Manager Patch Manager na janela de manutenção escolhida.",
                false
            ],
            [
                "O SO guest do EC2 é patcheado pela AWS e o SO do RDS é do cliente, por se tratar de componente regulado.",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança encontrou vulnerabilidades em bibliotecas de terceiros empacotadas no código de funções Lambda de um app de pagamentos. O runtime das funções é mantido atualizado pela plataforma. O que cabe ao time fazer nessa correção?",
        "explanation": "Em Lambda a AWS mantém o sistema operacional e o runtime da função, e o cliente mantém o código, as dependências que empacota e o que expõe em variáveis de ambiente. A vulnerabilidade está nas bibliotecas empacotadas pelo próprio time, então a correção é dele. Abrir chamado erra o alvo porque dependências empacotadas não fazem parte do runtime gerenciado. Migrar para EC2 amplia o escopo de patcheamento do time, indo contra a economia operacional do desenho atual.",
        "topic": "Responsabilidade compartilhada",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Corrigir as dependências empacotadas e o código da função, pois runtime e SO são mantidos pela AWS.",
                true
            ],
            [
                "Abrir chamado para a AWS aplicar o patch no runtime, já que as dependências empacotadas fazem parte dele.",
                false
            ],
            [
                "Migrar as funções para instâncias EC2 para assumir o patcheamento do sistema operacional convidado.",
                false
            ],
            [
                "Solicitar à AWS o patcheamento das bibliotecas, pois o código roda em infraestrutura multi tenant da AWS.",
                false
            ]
        ]
    },
    {
        "statement": "A empresa assumiu uma conta AWS onde o usuário root tem access key ativa usada em scripts de faturamento e MFA apenas em app TOTP no celular de um ex funcionário. O novo responsável de segurança vai aplicar a higiene correta dessa identidade. O que ele deve fazer?",
        "explanation": "O root tem poder irrevogável e não recebe limites de políticas IAM comuns, então a higiene é remover as access keys, prender a conta a um MFA forte, de preferência resistente a phishing como passkey ou token de hardware, e tirá-la do dia a dia. Os scripts de faturamento devem passar a usar uma identidade dedicada com permissão mínima. Rotacionar a chave mantém viva a credencial de longa duração mais sensível da conta. A SCP não protege a management account e não elimina a chave. Trocar o celular do TOTP deixa o fator frágil e o ex funcionário como ponto único de falha.",
        "topic": "Usuário root da conta",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Remover as access keys da root, ativar MFA com passkey ou hardware e mover os scripts para uma identidade dedicada.",
                true
            ],
            [
                "Rotacionar as access keys da root a cada 90 dias, mantendo o uso nos scripts de faturamento e monitorando no CloudTrail.",
                false
            ],
            [
                "Aplicar uma SCP restritiva ao usuário root e manter a access key atual, já que a SCP limita a root em qualquer conta.",
                false
            ],
            [
                "Trocar apenas o app TOTP do ex funcionário por um token em outro celular e guardar a access key no cofre do time.",
                false
            ]
        ]
    },
    {
        "statement": "Um administrador com a política AdministratorAccess usa o dia a dia da conta para tarefas comuns. Qual dessas tarefas exige obrigatoriamente as credenciais do usuário root?",
        "explanation": "Alterar o plano de suporte é uma das poucas tarefas exclusivas do root, junto de encerrar a conta e recuperar permissões administrativas perdidas. As demais são operações administrativas corriqueiras que um usuário com AdministratorAccess executa normalmente: criar roles, ativar MFA em usuários e habilitar trilhas do CloudTrail. A prova cobra exatamente essa fronteira entre o que só o root faz e o que o dia a dia delega a administradores comuns.",
        "topic": "Usuário root da conta",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Alterar o plano de suporte da conta, tarefa exclusiva do usuário root.",
                true
            ],
            [
                "Criar uma role que permita ao serviço de faturamento ler os relatórios de custo.",
                false
            ],
            [
                "Ativar MFA de app autenticador em um usuário IAM do time de operações da conta.",
                false
            ],
            [
                "Habilitar uma trilha de dados do CloudTrail cobrindo todas as regiões da conta.",
                false
            ]
        ]
    },
    {
        "statement": "Cinco novos analistas de SOC entraram no time que já tem oito analistas com políticas inline idênticas coladas usuário a usuário. A auditoria reclamou de drift entre as permissões reais dos treze. Qual prática corrige a configuração e evita nova divergência?",
        "explanation": "O grupo IAM é a unidade de herança: a política anexada ao grupo vale para todos os membros, e uma customer managed policy tem nome, versionamento e um ponto único de correção. Copiar inline para os novos reproduz exatamente o drift apontado. PowerUserAccess é gerenciada e larga demais para analistas de SOC, violando least privilege. Role por analista não ataca o problema, que é a dispersão de cópias idênticas de política.",
        "topic": "IAM Groups",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Substituir as inline por uma customer managed policy anexada ao grupo do SOC.",
                true
            ],
            [
                "Copiar a política inline mais recente do time para cada um dos cinco novos analistas.",
                false
            ],
            [
                "Anexar a política gerenciada da AWS PowerUserAccess a todos os analistas do SOC.",
                false
            ],
            [
                "Criar uma role dedicada por analista com a mesma política inline usada pelo time.",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um incidente real, a diretoria pediu ao time de segurança um programa de prontidão: processos documentados de resposta, papéis definidos e exercícios periódicos que simulem falhas e invasões. Qual princípio de design do pilar de segurança do AWS Well-Architected Framework orienta esse programa?",
        "explanation": "O princípio Prepare for security events pede runbooks, papéis treinados e exercícios como game days, exatamente o programa pedido pela diretoria. As demais opções são princípios vizinhos do mesmo pilar: identidade forte com least privilege, controles aplicados em todas as camadas e rastreabilidade com logs e auditoria. Nenhuma delas trata de prontidão e resposta a incidentes, que é o foco da pergunta.",
        "topic": "AWS Well-Architected Framework",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Prepare for security events, com runbooks e exercícios periódicos de resposta.",
                true
            ],
            [
                "Implement a strong identity foundation, com least privilege para cada identidade.",
                false
            ],
            [
                "Apply security at all layers, com controles distintos em cada camada da aplicação.",
                false
            ],
            [
                "Enable traceability, com logs e auditoria correlacionados em todos os ambientes.",
                false
            ]
        ]
    },
    {
        "statement": "A empresa criou a organização em AWS Organizations e vai implantar a plataforma central de agregação de logs e as ferramentas de segurança que todos os times usarão. O arquiteto pergunta em qual conta esses componentes devem rodar. Qual é a orientação correta?",
        "explanation": "A management account concentra a governança e é a conta mais sensível da organização, então nenhum workload roda nela, nem as ferramentas de segurança. O padrão é contas membro dedicadas para segurança e para o arquivo de logs, com os serviços centrais operando nas demais contas por trusted access ou delegated administration. Rodar junto dos workloads multiplica pontos de configuração, e uma conta por região apenas fragmenta a solução sem tirar o peso da conta de gestão.",
        "topic": "AWS Organizations",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Em contas dedicadas de segurança e de logs, deixando a management account só com a governança.",
                true
            ],
            [
                "Na própria management account, que já concentra a confiança e facilita o acesso às ferramentas.",
                false
            ],
            [
                "Em contas de workload dos times, junto das aplicações que geram os eventos de segurança.",
                false
            ],
            [
                "Em uma conta membro nova por região, para reduzir a latência média de ingestão dos logs.",
                false
            ]
        ]
    },
    {
        "statement": "A organização recebe contas novas toda semana por um fluxo automatizado de criação. O time de governança exige que toda conta nova já nasça com as mesmas restrições de segurança, sem intervenção manual por conta. Como alcançar isso com SCPs?",
        "explanation": "As SCPs fluem da raiz para as OUs e destas para as contas, então anexar o baseline às OUs certas e criar a conta nova já posicionada nela entrega as restrições automaticamente, sem toque por conta. Anexar por conta no fim do fluxo é o esforço manual que a exigência veta. Copiar manualmente entre OUs deixa de cobrir as contas fora da OU de origem. Criar fora das OUs e auditar depois abre janelas sem guardrail.",
        "topic": "Service Control Policies",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Anexar as SCPs de baseline às OUs e criar as contas novas já dentro delas.",
                true
            ],
            [
                "Anexar as SCPs diretamente em cada conta nova no fim do fluxo automatizado de criação.",
                false
            ],
            [
                "Anexar as SCPs apenas na OU de produção e copiá-las manualmente para as demais OUs.",
                false
            ],
            [
                "Criar as contas fora das OUs e anexar as SCPs por conta conforme a auditoria liberar.",
                false
            ]
        ]
    },
    {
        "statement": "Para enquadrar uma OU, o engenheiro removeu a SCP FullAWSAccess e anexou uma SCP que permite apenas ações do Amazon EC2 e do Amazon S3. Administradores com a política AdministratorAccess das contas dessa OU pararam de acessar os demais serviços. Por quê?",
        "explanation": "A SCP não concede nada: ela define o teto de permissões disponíveis para usuários e roles da conta. Sem um Allow aplicável na SCP para a ação, o Allow da política de identidade não se efetiva e o resultado é o deny implícito. Nada foi substituído nem recriado, AdministratorAccess não depende de FullAWSAccess, que é apenas a SCP padrão inicial de toda organização, e não existe Deny explícito temporário durante a propagação para as contas.",
        "topic": "Service Control Policies",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "A SCP define o teto de permissões disponíveis: sem Allow na SCP, o Allow da identidade não se efetiva.",
                true
            ],
            [
                "A SCP substituiu as políticas de identidade das contas, que agora precisam ser recriadas uma a uma.",
                false
            ],
            [
                "A política AdministratorAccess depende da SCP FullAWSAccess, que passou a ser um pré-requisito nas contas.",
                false
            ],
            [
                "A troca gerou um Deny explícito temporário enquanto a SCP nova se propaga para as contas.",
                false
            ]
        ]
    },
    {
        "statement": "O CISO quer garantir que nenhum administrador de conta membro consiga desconectar a conta da organização e escapar dos guardrails centrais de governança. Qual medida atende diretamente a essa exigência?",
        "explanation": "A SCP com Deny para organizations:LeaveOrganization atinge todos os principals da conta membro, inclusive o usuário root dela, e age como prevenção na própria camada da organização. Uma política IAM negando a ação não cobre quem não a tem anexada, como a root da conta. A regra do AWS Config e o alarme do CloudTrail apenas detectam a saída depois de consumada, sem impedir o evento.",
        "topic": "Service Control Policies",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Uma SCP na raiz ou na OU com Deny para organizations:LeaveOrganization.",
                true
            ],
            [
                "Uma política IAM negando organizations:LeaveOrganization para os administradores.",
                false
            ],
            [
                "Uma regra do AWS Config que sinalize contas com vínculo alterado na organização.",
                false
            ],
            [
                "Um alarme do CloudTrail disparado por eventos de LeaveOrganization nas contas.",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um vazamento de credencial que atingiu produção e desenvolvimento ao mesmo tempo, a diretoria pediu mudanças estruturais para reduzir o raio de explosão de um futuro incidente. Quais duas práticas atendem a essa demanda? (Selecione DUAS opções.)",
        "explanation": "A conta é a fronteira de isolamento mais forte disponível: credenciais, cotas e políticas de uma conta não vazam para outra por engano. Separar produção de não produção isola o ambiente crítico do incidente, e contas dedicadas de segurança e de logs preservam a evidência mesmo que um workload caia. Prefixos de nome não criam fronteira de segurança nenhuma. Uma role única compartilhada dá a todos o pior acesso de todos. O repositório de access keys concentra risco e perpetua credencial de longa duração.",
        "topic": "AWS Organizations",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Separar os workloads de produção e de não produção em contas distintas da organização.",
                true
            ],
            [
                "Criar contas dedicadas para os serviços centrais de segurança e para o arquivo de logs.",
                true
            ],
            [
                "Manter todos os ambientes na mesma conta, separando produção e teste por prefixos de nome.",
                false
            ],
            [
                "Padronizar uma única role de administrador compartilhada entre os times para simplificar auditorias.",
                false
            ],
            [
                "Centralizar as access keys dos times em um repositório privado versionado do time de segurança.",
                false
            ]
        ]
    },
    {
        "statement": "A empresa contratou um SaaS de varredura de contêineres que assume uma role na conta dela para ler imagens do Amazon ECR. A trust policy atual confia apenas no account ID do fornecedor, que atende dezenas de clientes com o mesmo fluxo. Como fechar a porta para que outro cliente do fornecedor induza o acesso à sua conta?",
        "explanation": "O cenário é o confused deputy: o fornecedor usa o mesmo fluxo legítimo para todos os clientes, e confiar só no account ID deixa sua conta exposta a um cliente malicioso. O sts:ExternalId é um valor secreto acordado entre as partes e exigido como Condition na trust policy, então a chamada só passa com o valor exato. Restringir por IP não distingue clientes e quebra com mudanças na infraestrutura do fornecedor. A permission boundary limita o que a sessão faz, mas o invasor continuaria entrando. Rotacionar a role toda semana não autentica quem chamou.",
        "topic": "AWS STS",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Exigir sts:ExternalId como Condition na trust policy e combinar o valor com o fornecedor no AssumeRole.",
                true
            ],
            [
                "Restringir a trust policy aos ranges de IP público da infraestrutura do fornecedor com aws:SourceIp.",
                false
            ],
            [
                "Anexar uma permission boundary à role para limitar o que a sessão assumida pelo fornecedor pode executar.",
                false
            ],
            [
                "Rotacionar a role toda semana e enviar o ARN novo ao fornecedor por canal seguro de entrega.",
                false
            ]
        ]
    },
    {
        "statement": "O time de plataforma quer garantir que nenhuma sessão de trabalho, por mais generosa que seja a política de identidade, ultrapasse os tetes definidos pela governança. Quais três mecanismos funcionam como teto que limita a sessão sem conceder permissão por si mesmos? (Selecione TRÊS opções.)",
        "explanation": "SCP, permission boundary e session policy são tetos: cada uma recorta o máximo que a sessão pode alcançar e nenhuma concede permissão sozinha. O Allow com aws:SourceIp ainda é a concessão da própria política de identidade, apenas restringe quando ela vale. A política baseada em recurso com Allow concede acesso ao principal citado em vez de limitá-lo. A permissão efetiva é a interseção de todas as camadas aplicáveis.",
        "topic": "Permission boundaries",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Uma Service Control Policy anexada à OU da conta na organização.",
                true
            ],
            [
                "Uma permission boundary anexada à role ou ao usuário IAM da conta.",
                true
            ],
            [
                "Uma session policy fornecida na criação da sessão temporária do STS.",
                true
            ],
            [
                "Um Allow com Condition de aws:SourceIp dentro da política de identidade da role.",
                false
            ],
            [
                "Uma política baseada em recurso com Allow para a role no bucket de dados.",
                false
            ]
        ]
    },
    {
        "statement": "Um pipeline de deploy faz assumes encadeados até a role que publica no ambiente: a role do operador assume a role de pipeline, que assume a role de publicação. A role de publicação tem MaxSessionDuration de 4 horas, mas a sessão cai sempre ao fim de 1 hora. O que explica o comportamento e resolve?",
        "explanation": "O AssumeRole chamado com credencial temporária, ou seja, em encadeamento, tem sessão limitada a 1 hora, independentemente da MaxSessionDuration da role destino, e durações não somam. Para janelas maiores, a role final precisa ser assumida com credencial de longa duração ou o fluxo precisa renovar a sessão antes de expirar. Ampliar a MaxSessionDuration da role do pipeline ou recriar a role de publicação não muda o teto do encadeamento, porque o limite vem da natureza da credencial usada na chamada.",
        "topic": "AWS STS",
        "domain": "Identity and Access Management",
        "options": [
            [
                "O teto de 1 hora vale para assumes encadeados; a role final deve ser assumida com credencial de longa duração ou renovada a tempo.",
                true
            ],
            [
                "A MaxSessionDuration configurada na role do pipeline é quem corta a sessão final; basta ampliá-la para cobrir as 4 horas do job de publicação.",
                false
            ],
            [
                "As durações das sessões se somam na cadeia e o total estourou; é preciso encurtar as duas etapas anteriores do fluxo.",
                false
            ],
            [
                "O limite vem da configuração da própria role de publicação no STS; basta recriá-la com MaxSessionDuration de 4 horas.",
                false
            ]
        ]
    },
    {
        "statement": "O CI passou a enviar Tags.sessionTags com projeto=pagamentos ao assumir a role de deploy, e o AssumeRole passou a falhar com access denied, embora a permissão sts:AssumeRole exista. A role usa tags de sessão em policies com aws:PrincipalTag. Qual é a causa?",
        "explanation": "Passar tags no AssumeRole exige que a trust policy permita a ação sts:TagSession ao principal que chama; sem essa ação, o assume com tags falha mesmo com sts:AssumeRole liberado. A política de permissões não valida tags de sessão. TransitiveTagKeys só controla a propagação das tags no próximo salto de uma cadeia, não autoriza o envio. Etiquetar a role com iam:TagRole cria resource tags, que são atributo do recurso, não tags da sessão.",
        "topic": "AWS STS",
        "domain": "Identity and Access Management",
        "options": [
            [
                "A trust policy da role não permite a ação sts:TagSession para o principal do CI.",
                true
            ],
            [
                "As tags de sessão precisam estar declaradas também na política de permissões da role.",
                false
            ],
            [
                "As tags enviadas não foram incluídas em TransitiveTagKeys na chamada do CI.",
                false
            ],
            [
                "A role destino precisa estar etiquetada com projeto=pagamentos via iam:TagRole.",
                false
            ]
        ]
    },
    {
        "statement": "A role de auditoria na conta de segurança precisa ler objetos de um bucket do time de dados em outra conta. O time adicionou na bucket policy um Allow de s3:GetObject para o ARN da role, mas a leitura continua negada. O que falta?",
        "explanation": "Entre contas o acesso exige Allow nos dois lados: a bucket policy concede ao ARN da role, mas a política de identidade da role também precisa permitir s3:GetObject no bucket da outra conta, sem nenhum Deny no caminho. Abrir o Allow para o account ID inteiro amplia demais o acesso e nem resolve o lado da identidade. Desligar a criptografia agrava a segurança e não é a causa da negação. A política de VPC endpoint é camada extra de restrição, não de concessão.",
        "topic": "Amazon S3",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Um Allow de s3:GetObject na política de identidade da role para o ARN do bucket da outra conta.",
                true
            ],
            [
                "Um Allow de s3:GetObject na bucket policy para o account ID inteiro da conta de segurança.",
                false
            ],
            [
                "Desabilitar a criptografia do bucket para a leitura entre contas não depender de permissão no KMS.",
                false
            ],
            [
                "Um VPC endpoint do S3 na conta de segurança com política liberando o bucket do time.",
                false
            ]
        ]
    },
    {
        "statement": "O app lista arquivos esperados e faz GET direto. Após trocar a política do app para conceder apenas s3:GetObject no bucket, requisições de arquivos inexistentes passaram a receber 403 AccessDenied em vez de 404, disparando alertas falsos de ataque. Como normalizar o comportamento?",
        "explanation": "Sem s3:ListBucket, o S3 responde 403 AccessDenied para objeto inexistente para não revelar sua existência; com a permissão concedida, o mesmo GET devolve 404 NoSuchKey. É comportamento documentado do serviço, não um ataque. Não existe Condition por existência de chave para montar o Deny sugerido. URL pré-assinada não muda a semântica para chave inexistente. Versionamento trata de objetos removidos, que é outro problema.",
        "topic": "Amazon S3",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Conceder s3:ListBucket no bucket para que chaves inexistentes retornem 404 NoSuchKey.",
                true
            ],
            [
                "Adicionar um Deny explícito de s3:GetObject para quando a chave não existir no bucket.",
                false
            ],
            [
                "Trocar o GET por URLs pré-assinadas de longo prazo para todos os arquivos do bucket.",
                false
            ],
            [
                "Ativar o versionamento do bucket para que objetos removidos continuem acessíveis ao app.",
                false
            ]
        ]
    },
    {
        "statement": "O job de CI falhou e o log trouxe apenas uma sequência ilegível precedida de encoded authorization failure message. O time precisa saber qual ação e quais conditions derrubaram a chamada. Qual é o próximo passo correto?",
        "explanation": "A mensagem cifrada do STS deve ser decodificada pela API decode-authorization-message, que devolve qual serviço, ação e conditions negaram a chamada. Converter com base64 não resolve porque a mensagem é cifrada, não apenas codificada. O simulador testa políticas em cenários hipotéticos, não a chamada real registrada no log. Abrir caso no suporte é desnecessário quando a decodificação está a um comando de distância.",
        "topic": "AWS STS",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Decodificar a mensagem com aws sts decode-authorization-message usando as credenciais do job.",
                true
            ],
            [
                "Abrir um caso no suporte da AWS pedindo a decodificação da mensagem de erro registrada no log do job.",
                false
            ],
            [
                "Converter a sequência com base64 no próprio pipeline, pois a mensagem só está codificada.",
                false
            ],
            [
                "Consultar o IAM Policy Simulator com a política do job para reproduzir a negação do CI.",
                false
            ]
        ]
    },
    {
        "statement": "Antes do lançamento, o engenheiro validou com o IAM Policy Simulator que a role podia chamar kms:Decrypt na chave do ambiente e a simulação retornou allowed. Em produção a chamada foi negada e não houve mudança de política desde o teste; a conta pertence a uma organização com SCPs rígidas. O que aconteceu?",
        "explanation": "O simulador avalia apenas as políticas do principal no IAM e não considera SCPs, políticas de VPC endpoint nem algumas políticas baseadas em recurso, então allowed na simulação não garante chamada liberada. Aqui a SCP da organização recorta a ação fora do teto, camada invisível ao teste. O simulador nunca executa a operação de verdade. Ele enxerga users, groups e roles normalmente. O deny implícito faz parte da avaliação dele.",
        "topic": "IAM Policy Simulator",
        "domain": "Identity and Access Management",
        "options": [
            [
                "O simulador avalia apenas as políticas do IAM e ignora SCPs, então pode divergir da chamada real.",
                true
            ],
            [
                "O simulador executa a chamada de verdade em produção e a chave ficou bloqueada depois do teste anterior.",
                false
            ],
            [
                "A simulação usou a política da sessão errada, pois o simulador não enxerga roles, só usuários.",
                false
            ],
            [
                "O resultado allowed considera só o Deny explícito e ignora o deny implícito do IAM.",
                false
            ]
        ]
    },
    {
        "statement": "A organização cresce com contas novas todo mês e o time de segurança quer descobrir continuamente buckets e chaves KMS compartilhados com principals fora da zona de confiança, cobrindo contas futuras sem configurar nada por conta. Qual abordagem atende?",
        "explanation": "O analyzer de organização define a zona de confiança como toda a organização, herda contas novas automaticamente e gera findings de acesso externo, cobrindo o requisito sem configuração por conta. Um analyzer por conta esquece as contas futuras e multiplica trabalho. Regras do AWS Config validam conformidade de configuração, não fazem análise de acesso externo. O credential report lista credenciais de usuários IAM, não compartilhamento de recursos.",
        "topic": "IAM Access Analyzer",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Um analyzer de organização habilitado a partir da management account em cada região em uso.",
                true
            ],
            [
                "Um analyzer por conta, criado automaticamente no processo de criação de cada conta nova.",
                false
            ],
            [
                "Um job do AWS Config que varra as bucket policies de todas as contas da organização.",
                false
            ],
            [
                "O credential report da organização exportado ao SIEM para correlacionar principals externos.",
                false
            ]
        ]
    },
    {
        "statement": "Numa conta sem Organizations, o time de plataforma permite que desenvolvedores criem roles para as próprias aplicações, mas quer garantir que nenhuma role nova ultrapasse o teto de permissões definido, mesmo que a política anexada erre generosa. Qual controle atende?",
        "explanation": "A permission boundary define o teto do que a role pode ganhar: a permissão efetiva é a interseção entre a política da role e a boundary, e a boundary sozinha não concede nada. Assim o desenvolvedor continua criando roles, mas nenhuma ultrapassa o limite da plataforma. Anexar ReadOnlyAccess aos desenvolvedores bloquearia a própria criação das roles. Aprovação manual não é um teto técnico e vira gargalo. Políticas inline não mudam o alcance em nada.",
        "topic": "Permission boundaries",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Exigir uma permission boundary em toda role criada, com o teto de permissões da plataforma.",
                true
            ],
            [
                "Anexar a política gerenciada ReadOnlyAccess a todos os desenvolvedores da conta.",
                false
            ],
            [
                "Exigir aprovação manual de cada política antes de anexar à role criada pelo desenvolvedor responsável.",
                false
            ],
            [
                "Criar as roles sempre com políticas inline e sem nenhuma política gerenciada anexada.",
                false
            ]
        ]
    },
    {
        "statement": "São mais de trinta times, cada um com um prefixo próprio em um bucket de dados, e hoje cada time novo exige uma política IAM própria aprovada em processo lento. O time de identidade quer que o onboarding de permissão caia a quase zero, mantendo o isolamento entre times. Qual desenho atende?",
        "explanation": "ABAC casa a tag do principal com o atributo do recurso na própria política, usando aws:PrincipalTag e variáveis no Resource: time novo é tag nova, política parada, onboarding de permissão a quase zero. Basta controlar quem pode criar e alterar tags para que ninguém se auto promova a outro time. Grupo por time e versões de política por time são RBAC, exatamente o processo lento atual. Role por time também multiplica peças de gerência.",
        "topic": "Condições IAM e ABAC",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Uma política única de ABAC casando a tag do principal com o prefixo do recurso via aws:PrincipalTag.",
                true
            ],
            [
                "Um grupo IAM por time com política inline dedicada ao prefixo correspondente do bucket.",
                false
            ],
            [
                "Uma política por time mantida em versões gerenciadas pelo time de identidade no repositório central.",
                false
            ],
            [
                "Uma role dedicada por time assumida apenas de dentro da VPC do respectivo ambiente.",
                false
            ]
        ]
    },
    {
        "statement": "O administrador do IAM Identity Center atualizou um permission set usado pelo time de operações em uma conta, trocando a política inline por uma mais restrita. Horas depois, os usuários ainda enxergam as permissões antigas nessa conta. O que falta fazer?",
        "explanation": "A mudança em um permission set só chega à conta depois do reprovisionamento do account assignment, que reescreve a role AWSReservedSSO_ provisionada na conta destino. Sem isso, a role continua com a política antiga e um novo login não muda o resultado. Recriar usuários no Identity Center é desnecessário. Reduzir a session duration altera apenas a duração das sessões, não o conteúdo das permissões.",
        "topic": "IAM Identity Center",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Reprovisionar o permission set na conta para que a role AWSReservedSSO_ reflita a nova política.",
                true
            ],
            [
                "Pedir que os usuários façam logout e entrem novamente no portal do Identity Center.",
                false
            ],
            [
                "Recriar os usuários no Identity Center para que a política nova seja aplicada em todas as contas.",
                false
            ],
            [
                "Reduzir a session duration do permission set para forçar a expiração mais rápida das sessões antigas.",
                false
            ]
        ]
    },
    {
        "statement": "O aplicativo mobile precisa de cadastro e login com verificação de e-mail e MFA, e depois deve enviar arquivos para um prefixo próprio do usuário em um bucket S3, sem credenciais da AWS embutidas no app. Qual arquitetura atende?",
        "explanation": "O user pool cobre o ciclo de autenticação com cadastro, verificação de e-mail e MFA, emitindo tokens JWT. O identity pool troca esses tokens por credenciais temporárias do STS, e a role associada restringe a escrita ao prefixo do próprio usuário. Um IAM user por dispositivo embute chave de longa duração no app. A role não autenticada do identity pool é para visitantes e com escrita ampla viola o isolamento. URLs pré-assinadas geradas pelo backend põem outra peça no caminho e não resolvem a autenticação.",
        "topic": "Amazon Cognito",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Um user pool para autenticação e um identity pool trocando os tokens por credenciais temporárias.",
                true
            ],
            [
                "Um IAM user por dispositivo do aplicativo com access key entregue no momento do primeiro login.",
                false
            ],
            [
                "Um identity pool no modo não autenticado com permissão de escrita em todo o bucket de dados.",
                false
            ],
            [
                "Um user pool com hosted UI e URLs pré-assinadas geradas pelo backend para cada upload do aplicativo.",
                false
            ]
        ]
    },
    {
        "statement": "O frontend do app autentica no user pool e envia o token recebido no header Authorization de uma API do API Gateway protegida por um Cognito authorizer, mas recebe 401 mesmo com login válido. O desenvolvedor conferiu e o token está dentro da validade. Qual é a causa mais provável?",
        "explanation": "O Cognito authorizer do API Gateway valida o access token, que carrega escopos e grupos. O app está enviando o ID token, emitido para perfil e claims, então o authorizer recusa com 401. O refresh token serve para renovar o par sem novo login e nunca vai no header das chamadas. A ausência de domínio próprio não invalida tokens emitidos pela hosted UI. Codificar o JWT em base64 não é exigência do header Authorization.",
        "topic": "Amazon Cognito",
        "domain": "Identity and Access Management",
        "options": [
            [
                "O app está enviando o ID token, e o Cognito authorizer espera o access token.",
                true
            ],
            [
                "O authorizer exige o refresh token no header para renovar a sessão a cada chamada.",
                false
            ],
            [
                "O user pool foi criado sem domínio próprio, o que invalida os tokens da hosted UI.",
                false
            ],
            [
                "O token precisa ser codificado em base64 antes de ir no header Authorization.",
                false
            ]
        ]
    },
    {
        "statement": "A auditoria encontrou access keys de longa duração em dois pontos: gravadas no arquivo de configuração de uma aplicação que roda em instâncias EC2 e uma por desenvolvedor para uso da CLI. Quais duas mudanças eliminam essas chaves mantendo o acesso? (Selecione DUAS opções.)",
        "explanation": "A role no instance profile entrega credenciais temporárias pelo metadata service da instância, e o SDK busca sozinho, eliminando a chave gravada na configuração. Para pessoas, o IAM Identity Center fornece perfis de CLI que só manipulam credenciais temporárias do STS. Rotacionar a cada 30 dias mantém o modelo frágil que a auditoria reprovou. Guardar no Secrets Manager apenas muda o lugar onde a chave longa dorme. O usuário compartilhado piora a rastreabilidade.",
        "topic": "AWS STS",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Anexar uma instance profile com role à instância EC2 onde a aplicação roda hoje.",
                true
            ],
            [
                "Adotar o IAM Identity Center com sessões temporárias para os desenvolvedores.",
                true
            ],
            [
                "Rotacionar as access keys a cada 30 dias com um job automatizado de troca de credenciais.",
                false
            ],
            [
                "Guardar as chaves no Secrets Manager e buscar em runtime na inicialização da aplicação.",
                false
            ],
            [
                "Criar um único IAM user compartilhado pela equipe com uma chave de uso geral.",
                false
            ]
        ]
    },
    {
        "statement": "O offboarding demora dias porque o acesso é removido conta a conta, e a atribuição de permissões a cada pessoa nova é manual no portal. A empresa já tem um IdP corporativo com todos os grupos do diretório. Quais duas mudanças resolvem? (Selecione DUAS opções.)",
        "explanation": "O provisionamento SCIM sincroniza o ciclo de vida: a contratação nasce no Identity Center e o desligamento corta todos os acessos de uma vez. Atribuir os permission sets aos grupos sincronizados espelha a estrutura do diretório e elimina a atribuição pessoa a pessoa. Um IAM user por conta recria o mesmo problema de hoje. Aumentar a session duration é conforto, não offboarding. Federar com SAML direto por conta dissolveria o portal central e a gestão única de acesso.",
        "topic": "IAM Identity Center",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Habilitar o provisionamento SCIM do IdP no Identity Center para criar e desativar usuários.",
                true
            ],
            [
                "Atribuir os permission sets aos grupos sincronizados do IdP em vez de a usuários individuais.",
                true
            ],
            [
                "Criar um IAM user por pessoa em cada conta e sincronizar as senhas com o IdP por script.",
                false
            ],
            [
                "Aumentar a session duration dos permission sets para reduzir os logins manuais do dia a dia.",
                false
            ],
            [
                "Federar o acesso com SAML 2.0 direto em cada conta, sem passar pelo portal do Identity Center.",
                false
            ]
        ]
    },
    {
        "statement": "O produto decidiu aceitar login corporativo com Google no app mobile e, depois de autenticado, o usuário precisa de credenciais temporárias da AWS para gravar em um bucket com prefixo individual. Quais duas ações compõem a solução? (Selecione DUAS opções.)",
        "explanation": "O user pool aceita o login social do Google de forma nativa, unificando esses usuários no mesmo diretório, grupos e tokens. O identity pool troca os tokens por credenciais temporárias, com a role authenticated restringida ao prefixo do usuário. Um IAM user por pessoa perpetua chave de longa duração. A hosted UI não emite access keys de forma alguma. O Lambda authorizer autoriza rotas de API, não emite credenciais da AWS.",
        "topic": "Amazon Cognito",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Adicionar o login social do Google como provedor externo do user pool do aplicativo.",
                true
            ],
            [
                "Configurar um identity pool para trocar os tokens do user pool por credenciais temporárias.",
                true
            ],
            [
                "Criar um IAM user por usuário do Google com política restrita ao prefixo do bucket.",
                false
            ],
            [
                "Habilitar a hosted UI do user pool para emitir access keys por usuário autenticado.",
                false
            ],
            [
                "Usar um Lambda authorizer no API Gateway para devolver credenciais da AWS no payload da resposta.",
                false
            ]
        ]
    },
    {
        "statement": "Antes de publicar uma mudança de permissões, o time quer testar o efeito do rascunho sem executar nenhuma operação real e, em paralelo, descobrir quais recursos da conta estão compartilhados com principals fora da zona de confiança. Quais duas ferramentas atendem? (Selecione DUAS opções.)",
        "explanation": "O IAM Policy Simulator com simulate-custom-policy testa o rascunho de política sem executar operação nenhuma, devolvendo a decisão por statement. O IAM Access Analyzer aponta recursos cuja política compartilha acesso com principals fora da zona de confiança. O credential report lista senha e chaves de usuários, outro assunto. O event history do CloudTrail mostra o passado, não rascunhos. O access advisor mostra o último uso por serviço, que é a pergunta do least privilege por evidência, não essas duas.",
        "topic": "IAM Access Analyzer",
        "domain": "Identity and Access Management",
        "options": [
            [
                "O IAM Policy Simulator com simulate-custom-policy para o rascunho.",
                true
            ],
            [
                "O IAM Access Analyzer com findings de acesso externo aos recursos.",
                true
            ],
            [
                "O credential report da conta listando credenciais ativas dos usuários IAM.",
                false
            ],
            [
                "O event history do CloudTrail reproduzindo chamadas negadas do passado.",
                false
            ],
            [
                "O access advisor das políticas mostrando o último uso de cada serviço.",
                false
            ]
        ]
    },
    {
        "statement": "A política de acesso ao bucket de dados deve permitir uploads apenas quando a chamada vem do range de IP público corporativo e somente por conexões HTTPS. Quais duas chaves de condition compõem o bloqueio no mesmo statement? (Selecione DUAS opções.)",
        "explanation": "aws:SourceIp com o operador IpAddress restringe a origem pública da chamada ao range corporativo, e aws:SecureTransport com Bool exige a conexão cifrada; chaves distintas no mesmo Condition combinam com AND, exatamente o que o cenário pede. aws:VpcSourceIp avalia endereço privado dentro da VPC, não a origem pública do cliente. aws:RequestedRegion limita a região da chamada, outra dimensão. aws:PrincipalTag é atributo do principal, tema de ABAC, sem relação com origem ou transporte.",
        "topic": "Condições IAM e ABAC",
        "domain": "Identity and Access Management",
        "options": [
            [
                "aws:SourceIp com o operador IpAddress para o range público corporativo.",
                true
            ],
            [
                "aws:SecureTransport com o operador Bool para exigir a conexão cifrada.",
                true
            ],
            [
                "aws:VpcSourceIp com o range privado da sub-rede da VPC onde está o NAT Gateway.",
                false
            ],
            [
                "aws:RequestedRegion limitando as regiões da AWS onde o upload pode ocorrer.",
                false
            ],
            [
                "aws:PrincipalTag com a comparação da tag do time que faz o upload no bucket.",
                false
            ]
        ]
    },
    {
        "statement": "Uma consultoria foi incumbida de apurar quais identidades invocaram uma função específica do Lambda nas últimas duas semanas, mas os eventos de Invoke não aparecem em nenhum arquivo da trail, que já existe, é multi-região e grava eventos de gestão. Qual ajuste registra essas invocações?",
        "explanation": "Invoke é operação do plano de dados, registrada apenas como evento de dados, desligada por padrão e cobrada por evento; habilitar eventos de dados do Lambda na trail cobre a apuração. Recriar a trail como organization trail centraliza contas, mas não muda o tipo de evento capturado. Eventos de insight detectam anomalias de volume de API, não operações individuais omitidas. O metric filter conta ocorrências sem registrar a identidade nem a origem da chamada.",
        "topic": "AWS CloudTrail",
        "domain": "Detection",
        "options": [
            [
                "Habilitar eventos de dados do Lambda na configuração da trail",
                true
            ],
            [
                "Recriar a trail como organization trail na conta de gerenciamento",
                false
            ],
            [
                "Ativar eventos de insight voltados a operações write-only",
                false
            ],
            [
                "Criar um metric filter no CloudWatch contando as invocações",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança precisa ser alertado em minutos se qualquer pessoa executar StopLogging contra a trail de auditoria, sem esperar a entrega dos arquivos agregados no S3. Qual mecanismo entrega o evento nesse tempo?",
        "explanation": "Cada evento gravado pelo CloudTrail chega ao EventBridge em poucos minutos, e uma regra com pattern de detalhe para StopLogging dispara SNS ou Lambda antes do arquivo chegar ao bucket. A consulta no Athena só enxerga o que já foi entregue como arquivo, com a latência de agregação. A métrica de bytes entregues não carrega o nome da API nem detecta a parada da entrega. O validate-logs prova integridade dos arquivos existentes, não alerta sobre eventos em andamento.",
        "topic": "AWS CloudTrail",
        "domain": "Detection",
        "options": [
            [
                "Regra do EventBridge filtrando o evento do CloudTrail por StopLogging",
                true
            ],
            [
                "Consulta agendada no Athena sobre os arquivos da trail a cada 15 minutos",
                false
            ],
            [
                "Alarme do CloudWatch sobre a métrica de bytes entregues pela trail",
                false
            ],
            [
                "Execução diária de validate-logs sobre a janela do dia anterior",
                false
            ]
        ]
    },
    {
        "statement": "A política de segurança exige duas garantias sobre os arquivos da trail: o auditor precisa provar que nenhum arquivo foi modificado desde a entrega, e administradores de aplicação não podem conseguir apagar objetos do bucket de destino. Quais ações atendem? (Selecione DUAS opções.)",
        "explanation": "O log file validation gera digests a cada hora e permite provar com validate-logs que nada foi alterado, movido ou apagado, enquanto a bucket policy negando DeleteObject impede a exclusão no destino; juntas cobrem as duas garantias. SSE-KMS protege confidencialidade em repouso, não integridade nem permissão de exclusão. Eventos de dados ampliam a captura de API e a fatura, sem tocar nos arquivos entregues. A replicação para outra região copia objetos que já podem ter sido apagados na origem.",
        "topic": "AWS CloudTrail",
        "domain": "Detection",
        "options": [
            [
                "Habilitar log file validation na trail de auditoria",
                true
            ],
            [
                "Cifrar o bucket de destino com SSE-KMS e rotação automática de chave",
                false
            ],
            [
                "Aplicar bucket policy negando s3:DeleteObject no bucket da trail",
                true
            ],
            [
                "Habilitar eventos de dados para todos os buckets da conta",
                false
            ],
            [
                "Replicar o bucket de logs para uma segunda região",
                false
            ]
        ]
    },
    {
        "statement": "Ao habilitar o GuardDuty pela primeira vez em uma conta, o time quer confirmar quais fontes de telemetria o serviço já analisa sem nenhuma configuração adicional de entrega de logs. Quais são essas fontes? (Selecione DUAS opções.)",
        "explanation": "O GuardDuty acessa diretamente os VPC flow logs e os logs de DNS, além dos eventos de gestão do CloudTrail, sem que o time configure entrega alguma. Os eventos de dados do S3 só entram na análise com a proteção de S3 habilitada à parte. Access logs do ALB e grupos de logs do CloudWatch não são fonte nativa do serviço.",
        "topic": "Amazon GuardDuty",
        "domain": "Detection",
        "options": [
            [
                "VPC flow logs das interfaces da conta",
                true
            ],
            [
                "Access logs do Application Load Balancer",
                false
            ],
            [
                "Logs de resolução de DNS do tráfego da VPC",
                true
            ],
            [
                "Eventos de dados dos buckets do S3",
                false
            ],
            [
                "Grupos de logs do CloudWatch Logs da aplicação",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um vazamento de senhas testado em massa, o time identificou milhares de tentativas de login falhas contra os bancos Aurora da conta e quer que esse padrão gere findings, sem instalar nada nas instâncias. Qual proteção do GuardDuty atende?",
        "explanation": "A RDS Protection analisa as tentativas de autenticação dos bancos gerenciados e identifica força bruta e acesso anômalo como findings, sem agentes. A malware protection varre volumes EBS anexados a instâncias EC2 com comportamento suspeito, não bancos gerenciados. A EKS Protection olha audit logs e runtime de contêineres. A S3 Protection analisa acesso anômalo a objetos, não autenticação de banco.",
        "topic": "Amazon GuardDuty",
        "domain": "Detection",
        "options": [
            [
                "RDS Protection analisando as tentativas de login",
                true
            ],
            [
                "Malware protection para os volumes EBS do banco",
                false
            ],
            [
                "EKS Protection sobre os audit logs do cluster",
                false
            ],
            [
                "S3 Protection sobre os eventos de dados dos buckets",
                false
            ]
        ]
    },
    {
        "statement": "Um cluster EKS teve um pod executando processo fora do padrão e o time quer detecção contínua desse comportamento no runtime dos pods somada à análise dos audit logs do cluster, com serviço gerenciado e sem agentes. Qual proteção habilitar?",
        "explanation": "A EKS Protection agrega a análise dos audit logs do EKS e do runtime dos pods, emitindo findings de execução anômala sem instalar nada. A varredura do Inspector no ECR cobre CVEs das camadas da imagem, não o processo em execução. A domain list do Network Firewall filtra tráfego por nome de domínio, não comportamento de processo. O Container Insights entrega métricas de consumo dos workloads, não detecção de ameaça.",
        "topic": "Amazon GuardDuty",
        "domain": "Detection",
        "options": [
            [
                "EKS Protection, combinando audit logs e runtime monitoring",
                true
            ],
            [
                "Varredura de imagem do repositório ECR pelo Inspector",
                false
            ],
            [
                "Domain list stateful no Network Firewall da VPC do cluster",
                false
            ],
            [
                "Métricas de runtime do CloudWatch Container Insights",
                false
            ]
        ]
    },
    {
        "statement": "O scanner interno de vulnerabilidade varre a VPC toda madrugada e dispara findings de reconhecimento e port scan no GuardDuty, entupindo a fila do plantão. Como eliminar apenas esse ruído mantendo as demais detecções ativas?",
        "explanation": "A trusted IP list marca as origens do scanner como confiáveis e o GuardDuty deixa de gerar findings vindos delas, preservando o restante da detecção. A threat IP list faz o oposto, gerando findings dessas origens. Suspender o detector cega a conta durante a janela inteira da varredura. Arquivar por severidade no Security Hub descarta sinais reais de outros ataques.",
        "topic": "Amazon GuardDuty",
        "domain": "Detection",
        "options": [
            [
                "Subir uma trusted IP list com os blocos de IP do scanner",
                true
            ],
            [
                "Subir uma threat IP list com os blocos de origem do scanner",
                false
            ],
            [
                "Suspender o detector durante a janela da varredura noturna",
                false
            ],
            [
                "Arquivar no Security Hub todo finding de severidade baixa",
                false
            ]
        ]
    },
    {
        "statement": "Uma adquirente processa cartões e o QSA exige evidência contínua dos controles do PCI DSS nos recursos AWS, com resultado por control acompanhado a cada mês. O que configurar para produzir essa evidência?",
        "explanation": "O Security Hub mantém o PCI DSS como standard pronto, com controls que geram findings de pass e fail e score acompanhável mês a mês, centralizado pelo administrador delegado. As varreduras do Inspector cobrem CVEs de software, que é só uma fatia do PCI. Escrever Config rules uma a uma não reproduz o framework nem gera score por control. O Core Rule Set do WAF protege a aplicação web contra ataques, não audita conformidade.",
        "topic": "AWS Security Hub",
        "domain": "Detection",
        "options": [
            [
                "Habilitar o standard PCI DSS no Security Hub",
                true
            ],
            [
                "Habilitar as varreduras contínuas do Inspector em todas as contas",
                false
            ],
            [
                "Escrever regras do AWS Config uma a uma para cada requisito",
                false
            ],
            [
                "Aplicar o Core Rule Set do WAF nos endpoints",
                false
            ]
        ]
    },
    {
        "statement": "O time quer que os findings do GuardDuty e do Inspector apareçam no Security Hub sem escrever nenhuma integração, e sabe que ferramentas externas precisam chamar a API BatchImportFindings. Quais fontes publicam nativamente no formato ASFF? (Selecione DUAS opções.)",
        "explanation": "GuardDuty e Inspector publicam findings nativamente no Security Hub já no ASFF, sem código de integração. O SIEM on-premises e o antivírus de endpoint precisam da API de integração do serviço para aparecer no painel. Grupos de logs do CloudWatch não são fonte de findings, apenas repositório de logs de aplicação.",
        "topic": "AWS Security Hub",
        "domain": "Detection",
        "options": [
            [
                "Findings de detecção de ameaça do GuardDuty",
                true
            ],
            [
                "Alertas do SIEM on-premises da empresa",
                false
            ],
            [
                "Findings de vulnerabilidade do Inspector",
                true
            ],
            [
                "Achados do antivírus de endpoint de terceiros",
                false
            ],
            [
                "Logs de aplicação dos grupos do CloudWatch",
                false
            ]
        ]
    },
    {
        "statement": "Quando o Inspector encontrar uma vulnerabilidade crítica em dependência de uma função Lambda, o time quer abrir automaticamente um chamado no sistema de tickets. Qual mecanismo dá esse gatilho sem polling de console?",
        "explanation": "Cada finding do Inspector é publicado no EventBridge em minutos, e uma regra por severidade e tipo de recurso dispara SNS ou a integração de tickets sem polling. A rotina executando list-findings em intervalos é exatamente o polling que o cenário descarta, com atraso e custo operacional. A métrica de erros da função não existe para CVE nem identifica a vulnerabilidade. O relatório semanal atrasa dias a resposta do time.",
        "topic": "Amazon Inspector",
        "domain": "Detection",
        "options": [
            [
                "Regra do EventBridge filtrando o finding por severidade e tipo",
                true
            ],
            [
                "Rotina própria executando list-findings a cada hora em cada região",
                false
            ],
            [
                "Alarme do CloudWatch na métrica de erros da função afetada",
                false
            ],
            [
                "Relatório semanal de varredura revisado manualmente pelo plantão",
                false
            ]
        ]
    },
    {
        "statement": "A empresa tem dezenas de buckets e milhares de objetos, não sabe onde há dado pessoal e quer manter atualizado, com o menor custo operacional, o mapa de onde vale rodar jobs completos de classificação. O que configurar?",
        "explanation": "A descoberta automática de dados sensíveis do Macie monitora continuamente onde dado sensível provavelmente existe e mantém o ranking que orienta os jobs completos, sem varrer tudo sempre. O job semanal sobre todos os buckets multiplica o custo sem priorização. A amostragem manual de fração dos objetos perde dado espalhado e envelhece rápido. O Athena sobre o inventário consulta nomes e metadados, não o conteúdo dos objetos.",
        "topic": "Amazon Macie",
        "domain": "Detection",
        "options": [
            [
                "A descoberta automática de dados sensíveis do Macie",
                true
            ],
            [
                "Job único de classificação sobre todos os buckets toda semana",
                false
            ],
            [
                "Amostragem manual de uma fração dos objetos em cada bucket",
                false
            ],
            [
                "Consultas no Athena sobre o inventário de objetos dos buckets",
                false
            ]
        ]
    },
    {
        "statement": "Para montar o behavior graph de um incidente, o Amazon Detective coleta automaticamente os dados de quais fontes nas contas membro? (Selecione TRÊS opções.)",
        "explanation": "O Detective ingere findings do GuardDuty, eventos de gestão do CloudTrail e VPC flow logs, e cruza tudo no grafo de comportamento; ter o GuardDuty habilitado é pré-requisito clássico. Findings de CVE do Inspector e eventos de dados do S3 não alimentam o grafo do serviço.",
        "topic": "Amazon Detective",
        "domain": "Detection",
        "options": [
            [
                "Findings do Amazon GuardDuty",
                true
            ],
            [
                "Findings de CVE do Amazon Inspector",
                false
            ],
            [
                "Eventos de gestão do CloudTrail",
                true
            ],
            [
                "Eventos de dados do Amazon S3",
                false
            ],
            [
                "VPC flow logs das ENIs da conta",
                true
            ]
        ]
    },
    {
        "statement": "Os logs da API de pagamentos carregam tokens de sessão e números de cartão, e desenvolvedores com acesso ao console de logs não podem ver esses valores em claro, com trilha de auditoria do que foi detectado. Qual recurso atende?",
        "explanation": "A data protection do CloudWatch Logs varre na ingestão com detectores gerenciados e mascara os valores na visualização e na entrega, gravando auditoria do que foi detectado. SSE-KMS protege o repouso, mas quem lê o log continua vendo o valor em claro. Exportar para bucket com bloqueio de objetos protege contra alteração, não contra exibição. O filtro de métrica apenas conta ocorrências, sem esconder o dado.",
        "topic": "Amazon CloudWatch Logs",
        "domain": "Detection",
        "options": [
            [
                "Política de data protection com masking por identificadores",
                true
            ],
            [
                "Cifragem do grupo de logs com SSE-KMS e chave restrita",
                false
            ],
            [
                "Exportação dos logs para um bucket S3 com bloqueio de objetos",
                false
            ],
            [
                "Filtro de métrica contando ocorrências do padrão de cartão",
                false
            ]
        ]
    },
    {
        "statement": "O SOC da empresa mantém um SIEM próprio e quer receber a telemetria de segurança de todas as contas e regiões, além de fontes parceiras, já normalizada num esquema aberto e armazenada em um bucket do time, pronta para consumo. Qual serviço entrega isso?",
        "explanation": "O Security Lake centraliza telemetria de serviços AWS e de fontes de terceiros, normaliza tudo no OCSF e entrega em parquet no bucket do time, pronto para o SIEM e para o Athena. O Logs Insights consulta logs de aplicação sem normalizar esquemas entre fontes. A organization trail cobre apenas eventos de API da conta. O OpenSearch exigiria construir e manter a normalização à mão.",
        "topic": "Amazon Security Lake",
        "domain": "Detection",
        "options": [
            [
                "Amazon Security Lake, normalizando tudo em OCSF",
                true
            ],
            [
                "CloudWatch Logs Insights com queries por fonte de log",
                false
            ],
            [
                "Organization trail única entregando arquivos num bucket central",
                false
            ],
            [
                "Amazon OpenSearch Service com pipelines de ingestão próprios",
                false
            ]
        ]
    },
    {
        "statement": "Duas contas na mesma região têm VPCs conectadas por peering: o banco RDS vive na conta de serviços e as instâncias da aplicação escalam na outra conta, mudando de IP o tempo todo. Como permitir no security group do banco apenas o tráfego dessas instâncias sem editar regra a cada evento de scaling?",
        "explanation": "A referência ao security group na regra de entrada amarra a permissão à identidade da origem e atravessa o peering entre contas, sobrevivendo a qualquer mudança de IP. Liberar o CIDR da VPC de aplicação abre caminho para recursos que não são a aplicação. A NACL opera por IP no nível da sub-rede e exigiria manutenção a cada scaling. A prefix list atualizada por função Lambda é operação frágil que repete o problema que a referência resolve sem esforço.",
        "topic": "VPC security groups",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Regra de entrada no SG do banco referenciando o SG das instâncias",
                true
            ],
            [
                "Regra de entrada liberando o CIDR completo da VPC de aplicação",
                false
            ],
            [
                "Regra na NACL da sub-rede do banco liberando o IP de cada instância da aplicação",
                false
            ],
            [
                "Prefix list atualizada por função Lambda a cada evento de scaling",
                false
            ]
        ]
    },
    {
        "statement": "A NACL customizada da sub-rede do banco tem apenas entrada TCP 1433 liberada do CIDR da aplicação e saída TCP 1433 liberada para o mesmo CIDR. As instâncias da aplicação iniciam as conexões de portas altas aleatórias e nunca recebem resposta do banco. Qual ajuste mantém o menor privilégio?",
        "explanation": "A NACL é stateless: a resposta do banco volta para a porta efêmera de origem do cliente, então a saída precisa liberar a faixa alta de TCP para o CIDR da aplicação. Liberar a entrada efêmera atende o sentido errado e de forma ampla demais. Substituir a saída por uma regra de todo o tráfego abandona o menor privilégio pedido. O retorno é descartado na NACL antes de qualquer avaliação do security group.",
        "topic": "Network ACLs",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Liberar na saída as portas efêmeras TCP para o CIDR da aplicação",
                true
            ],
            [
                "Liberar na entrada a faixa de portas efêmeras TCP de qualquer origem",
                false
            ],
            [
                "Substituir a regra de saída por uma regra liberando todo o tráfego",
                false
            ],
            [
                "Contar com o security group stateful do banco para o retorno",
                false
            ]
        ]
    },
    {
        "statement": "Uma VPC roda cargas em três AZs e o Network Firewall foi criado com o endpoint em uma única sub-rede de firewall. O arquiteto quer eliminar a dependência de uma AZ e evitar que o tráfego de inspeção cruze zonas. Qual é a prática correta?",
        "explanation": "Os endpoints do Network Firewall são implantados por AZ, e a referência é uma sub-rede de firewall em cada AZ com a rota das cargas apontando ao endpoint da própria zona, o que remove o ponto único e o tráfego cruzado. Não existe modo regional automático de alta disponibilidade na firewall policy. O Transit Gateway centraliza o roteamento, mas não elimina a dependência de AZ do endpoint. Uma segunda rota default desviaria tráfego sem inspeção.",
        "topic": "AWS Network Firewall",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Criar um endpoint por AZ e rotear a carga da sub-rede ao endpoint da mesma zona",
                true
            ],
            [
                "Habilitar a alta disponibilidade regional do firewall na própria firewall policy",
                false
            ],
            [
                "Rotear todas as sub-redes por um Transit Gateway antes de chegar ao firewall",
                false
            ],
            [
                "Criar uma segunda rota default para o internet gateway como fallback da inspeção",
                false
            ]
        ]
    },
    {
        "statement": "Uma aplicação legada roda atrás de um Network Load Balancer e o time quer bloquear requisições HTTP cujo caminho contenha padrões como .git e .env em todo o tráfego da VPC. Qual recurso do Network Firewall escreve essa regra?",
        "explanation": "A inspeção do conteúdo HTTP, incluindo correspondência no caminho da requisição, é feita por regras compatíveis com Suricata em grupo stateful. A domain list filtra por nome de domínio, não por caminho de requisição. O grupo stateless avalia apenas o 5-tuple, sem enxergar o payload. O WAF não pode ser anexado a um Network Load Balancer, apenas a recursos HTTP/S como ALB, CloudFront e API Gateway.",
        "topic": "AWS Network Firewall",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Grupo stateful com regras compatíveis com Suricata no campo http.uri",
                true
            ],
            [
                "Domain list stateful filtrando os nomes de domínio resolvidos na saída da VPC",
                false
            ],
            [
                "Grupo stateless com regras de 5-tuple e ação drop no tráfego",
                false
            ],
            [
                "Web ACL do WAF anexada ao Network Load Balancer da aplicação",
                false
            ]
        ]
    },
    {
        "statement": "Uma fintech expõe uma API interna em um NLB e precisa atender 80 contas de clientes por conexão privada, sem peering, sem internet e sem que um cliente enxergue a rede do outro. Qual construção expõe o serviço?",
        "explanation": "O endpoint service do PrivateLink expõe apenas o NLB, e cada consumidor cria um interface endpoint com IP privado na própria VPC, sem propagar rotas nem expor a rede além daquele serviço. O VPC peering conecta as redes inteiras, multiplica manutenção e é vedado pelo cenário. A API pública com SigV4 autentica as chamadas, mas mantém o tráfego pela internet. O transit gateway compartilhado dá conectividade ampla entre as contas, violando o isolamento pedido.",
        "topic": "AWS PrivateLink",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Endpoint service do PrivateLink no NLB consumido via interface endpoint",
                true
            ],
            [
                "VPC peering da conta da fintech com cada conta cliente",
                false
            ],
            [
                "API pública protegida por assinatura SigV4 por cliente",
                false
            ],
            [
                "Transit gateway compartilhado ao qual as 80 contas de clientes ficam anexadas",
                false
            ]
        ]
    },
    {
        "statement": "Instâncias em sub-redes privadas sem rota de internet precisam ler objetos de um único bucket, e a conformidade exige que o caminho de rede permita apenas leitura nesse bucket, sem custo adicional de endpoint. Qual solução atende às três exigências?",
        "explanation": "O gateway endpoint do S3 não tem custo, mantém o tráfego na rede da AWS e aceita endpoint policy que restringe as ações de leitura ao bucket específico, cobrindo as três exigências. O interface endpoint privatiza o acesso, mas tem custo por hora e por GB e a política total não restringe nada. O gateway com a política padrão privatiza sem custo, mas permite qualquer ação em qualquer bucket. A bucket policy age no lado do dono do bucket e não controla o caminho de rede.",
        "topic": "VPC endpoints",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Gateway endpoint do S3 com endpoint policy de leitura só no bucket",
                true
            ],
            [
                "Interface endpoint do S3 com política padrão de acesso total",
                false
            ],
            [
                "Gateway endpoint do S3 mantendo a política padrão de acesso total do serviço",
                false
            ],
            [
                "Bucket policy no destino negando escrita para o role da VPC",
                false
            ]
        ]
    },
    {
        "statement": "Servidores do data center conectado por Direct Connect precisam ler objetos do S3 por conexão privada, e o gateway endpoint criado na VPC não atende esse tráfego. Qual construção resolve?",
        "explanation": "O gateway endpoint só atende consumo originado dentro da própria VPC; tráfego que chega por Direct Connect ou VPN precisa de um interface endpoint, que expõe IPs privados alcançáveis pela conexão dedicada. Ampliar o gateway endpoint para outras tabelas de rotas não muda esse limite do recurso. O acesso por internet por um IGW e o proxy com IP público reproduzem a exposição que a conexão privada devia eliminar.",
        "topic": "VPC endpoints",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Interface endpoint para o S3, alcançável pelo Direct Connect",
                true
            ],
            [
                "Ampliar o gateway endpoint para as tabelas de rotas do Direct Connect",
                false
            ],
            [
                "Acesso público ao S3 por um internet gateway dedicado",
                false
            ],
            [
                "Instância de proxy com IP público para o tráfego do S3",
                false
            ]
        ]
    },
    {
        "statement": "Workloads em sub-redes privadas sem rota de internet precisam falar com o S3 e com o KMS pela rede privada da AWS, com o menor custo possível de endpoints. Quais construções atendem? (Selecione DUAS opções.)",
        "explanation": "O gateway endpoint cobre exatamente S3 e DynamoDB sem custo adicional, e o interface endpoint dá IP privado ao KMS com private DNS, cobrindo os dois serviços pela rede da AWS. Não existe gateway endpoint para o KMS. O NAT gateway mantém o tráfego no caminho de internet e adiciona custo de processamento. VPC peering conecta redes entre si, não serviços da AWS.",
        "topic": "VPC endpoints",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Gateway endpoint para o S3",
                true
            ],
            [
                "Interface endpoint para o KMS",
                true
            ],
            [
                "Gateway endpoint para o KMS",
                false
            ],
            [
                "NAT gateway na sub-rede pública dedicado a esse tráfego",
                false
            ],
            [
                "VPC peering com a VPC onde vivem os serviços da AWS",
                false
            ]
        ]
    },
    {
        "statement": "O endpoint de login atrás de um ALB sofre credential stuffing com senhas vazadas e rajadas de tentativas vindas do mesmo IP. O time quer mitigar os dois comportamentos com recursos do WAF. Quais? (Selecione DUAS opções.)",
        "explanation": "A Account Takeover Prevention detecta credential stuffing e força bruta em endpoints de autenticação, e a rate-based rule limita as tentativas de cada IP na janela deslizante de 5 minutos; juntas cobrem o abuso de credencial e o volume. O Core Rule Set ataca injeção e XSS, não abuso de login. O Bot Control separa bots de humanos, mas o stuffing costuma vir de navegadores reais que passam por humano. O IP Reputation não cobre os IPs residenciais limpos comuns nesse ataque.",
        "topic": "AWS WAF",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Account Takeover Prevention no endpoint de login",
                true
            ],
            [
                "Rate-based rule com janela deslizante de 5 min",
                true
            ],
            [
                "Core Rule Set do OWASP Top 10 na web ACL do ALB",
                false
            ],
            [
                "Bot Control classificando o tráfego do endpoint de login",
                false
            ],
            [
                "IP Reputation bloqueando proxies e anonymizers",
                false
            ]
        ]
    },
    {
        "statement": "No lançamento de um produto, bots de revenda compram o estoque em segundos e o time quer bloquear o tráfego automatizado não verificado, mantendo os crawlers legítimos dos buscadores. Qual recurso do WAF foi feito para isso?",
        "explanation": "O Bot Control classifica o tráfego entre bots verificados, não verificados e humanos, permitindo aplicar ações só à categoria automatizada não verificada. A Account Takeover Prevention foca em abuso de credenciais em login, não em automação de compra. A rate-based global com limite baixo derrubaria também clientes humanos no pico do lançamento. O filtro de palavras bloqueia termos no conteúdo da requisição, não quem automatiza a compra.",
        "topic": "AWS WAF",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Bot Control, com ações por categoria de bot",
                true
            ],
            [
                "Account Takeover Prevention nos endpoints de compra",
                false
            ],
            [
                "Rate-based rule global com limite baixo por IP",
                false
            ],
            [
                "Filtro de palavras com o vocabulário da revenda",
                false
            ]
        ]
    },
    {
        "statement": "Um ataque volumétrico anterior disparou escala automática de recursos e inflou a fatura, e a diretoria exige um plano com especialistas da AWS em incidentes e garantia de que ataques futuros não gerem esse custo, cobrindo Global Accelerator e Elastic IPs. O que atende?",
        "explanation": "O Shield Advanced inclui o DDoS Response Team para engajar durante incidentes e credita os custos de escala gerados por ataques, com cobertura que inclui Global Accelerator e Elastic IP. O Standard é automático e sem custo, mas não tem suporte dedicado nem proteção financeira. O Firewall Manager distribui política de WAF, que é filtragem de requisição, não garantia de custo volumétrico. A rate-based limita requisições por IP e não endereça ataque volumétrico de camadas 3 e 4.",
        "topic": "AWS Shield",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Shield Advanced nos recursos expostos, com SRT e crédito de custos",
                true
            ],
            [
                "Shield Standard com a web ACL reforçada nos endpoints",
                false
            ],
            [
                "Firewall Manager com política comum de WAF em todas as contas da organização",
                false
            ],
            [
                "Rate-based rule global dimensionada para os picos de ataque",
                false
            ]
        ]
    },
    {
        "statement": "Uma organização com 90 contas precisa que o time central de segurança imponha um conjunto comum de security groups de baseline em todas as contas e corrija automaticamente os recursos que ficarem fora da conformidade, sem depender de cada time lembrar de aplicar. Qual serviço atende?",
        "explanation": "O Firewall Manager gerencia políticas de security groups no escopo de contas e unidades organizacionais e remedia automaticamente o que fugir do padrão, que é a garantia contínua pedida. O CloudFormation StackSets faz o provisionamento inicial, mas não corrige sozinho os desvios posteriores. A SCP nega ações de API, sem criar nem manter a configuração correta. O Resource Access Manager compartilha recursos entre contas sem impor conformidade.",
        "topic": "AWS Firewall Manager",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Firewall Manager com política comum de security groups",
                true
            ],
            [
                "CloudFormation StackSets distribuindo os security groups padrão",
                false
            ],
            [
                "SCP bloqueando a criação de grupos fora do padrão",
                false
            ],
            [
                "Resource Access Manager compartilhando os security groups",
                false
            ]
        ]
    },
    {
        "statement": "Uma aplicação empacotada em container com rede bridge em uma instância EC2 parou de obter as credenciais do instance profile depois que o time passou a exigir IMDSv2 com http-tokens required e o hop limit padrão. Qual é o ajuste correto?",
        "explanation": "Com rede bridge, a resposta do PUT do IMDSv2 atravessa um hop adicional e o hop limit 1 derruba o token antes de chegar ao container; o valor 2 é a recomendação documentada para containers, mantendo o IMDSv2 obrigatório. Voltar http-tokens para optional reabre o caminho de request simples que o SSRF explora. A NACL não interfere no metadata service, que é local da instância. Um usuário IAM com chave estática troca credencial temporária por segredo permanente, o oposto da prática segura.",
        "topic": "Amazon EC2",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Aumentar o http-put-response-hop-limit da instância para 2",
                true
            ],
            [
                "Voltar http-tokens para optional no hop limit atual",
                false
            ],
            [
                "Liberar o endereço 169.254.169.254 na NACL da sub-rede da instância",
                false
            ],
            [
                "Criar usuário IAM com chave estática para o container",
                false
            ]
        ]
    },
    {
        "statement": "O processamento de cartões exige que a decifragem aconteça em ambiente sem shell, sem rede persistente e sem disco permanente, e que a key policy do KMS só permita a operação com prova criptográfica de que o código que pede é o esperado. Qual solução atende?",
        "explanation": "O Nitro Enclave entrega computação isolada, sem shell, sem rede e sem disco persistente, e o documento de attestation alimenta uma condition da key policy do KMS que libera a chave apenas para o código atestado. Dedicated Hosts isolam a tenancy física, mas o sistema continua acessível por shell. O volume EBS cifrado protege o repouso sem isolar a execução. O CloudHSM cuida da custódia de chaves em hardware dedicado, não do ambiente onde o dado é processado.",
        "topic": "AWS Nitro Enclaves",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Nitro Enclave com atestado em condition da key policy",
                true
            ],
            [
                "Dedicated Hosts com instâncias dedicadas ao processamento dos cartões",
                false
            ],
            [
                "Volume EBS cifrado com KMS e security group sem saída",
                false
            ],
            [
                "CloudHSM dedicado ao processamento dos cartões",
                false
            ]
        ]
    },
    {
        "statement": "Um cluster EKS roda 40 microserviços e hoje todos os pods usam as permissões do instance profile do nó, que acumula o somatório dos acessos. O time quer uma identidade IAM mínima por carga, sem tocar no perfil do nó. Qual mecanismo atende?",
        "explanation": "O IRSA liga a service account do Kubernetes a uma role IAM pelo provedor OIDC do cluster, e só os pods daquela service account recebem aquela identidade mínima. A task role é constructo do ECS, não do EKS. O instance profile dedicado por nó continua dando permissão no nível do nó, não da carga. A role única confiada para todos os pods reproduz o problema do somatório que o cenário quer eliminar.",
        "topic": "IAM Roles for Service Accounts",
        "domain": "Infrastructure Security",
        "options": [
            [
                "IRSA ligando cada service account a uma role pelo provedor OIDC",
                true
            ],
            [
                "Task role por serviço definida na task definition do cluster",
                false
            ],
            [
                "Instance profile dedicado por nó agrupando microserviços iguais",
                false
            ],
            [
                "Role única do cluster confiada pelo provedor OIDC de todos os pods",
                false
            ]
        ]
    },
    {
        "statement": "Um chatbot público no Bedrock carrega instruções internas no prompt de sistema, e o time precisa bloquear tentativas de prompt injection que instruam o modelo a ignorar essas regras e evitar que dado pessoal de clientes apareça nas respostas. Quais configurações de guardrail atendem? (Selecione DUAS opções.)",
        "explanation": "O filtro de prompt attack mitiga injeção e jailbreak na entrada antes de o prompt chegar ao modelo, e a política de informação sensível detecta PII na resposta e aplica mask ou block, cobrindo os dois riscos. Os tópicos negados recusam assuntos descritos em linguagem natural, sem proteger instruções. O filtro de palavras bloqueia termos enumerados, sem entender injeção nem PII. O filtro de conteúdo trata categorias ofensivas como hate e violence.",
        "topic": "Amazon Bedrock Guardrails",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Filtro de prompt attack avaliando a entrada",
                true
            ],
            [
                "Política de informação sensível com mask na saída",
                true
            ],
            [
                "Tópicos negados descrevendo o assunto do chatbot",
                false
            ],
            [
                "Filtro de palavras com os termos proibidos da marca",
                false
            ],
            [
                "Filtro de conteúdo com limiares máximos por categoria",
                false
            ]
        ]
    },
    {
        "statement": "Uma aplicação cifra localmente arquivos de até 2 GB antes de enviá-los a um bucket S3, usando uma CMK do KMS como chave raiz sem que o arquivo inteiro passe pelo serviço de criptografia. O time pergunta qual chamada devolve a chave de dados em claro e a mesma chave cifrada com a CMK, para montar o envelope encryption. Qual API atende?",
        "explanation": "O cenário pede envelope: GenerateDataKey devolve a data key em claro para cifrar o arquivo com AES local e a mesma data key cifrada com a CMK, guardada junto do arquivo. O Encrypt do KMS cifra blobs pequenos e faria o arquivo grande trafegar pelo serviço, contra a restrição. GetParametersForImport serve ao fluxo de material importado e CreateGrant delega operações sobre a chave; nenhum dos dois gera chave de dados.",
        "topic": "AWS KMS",
        "domain": "Data Protection",
        "options": [
            [
                "GenerateDataKey, que devolve a data key em claro e a cifrada com a CMK",
                true
            ],
            [
                "Encrypt, que recebe o arquivo inteiro e devolve o blob cifrado no KMS",
                false
            ],
            [
                "GetParametersForImport, que gera a chave pública e o token de importação",
                false
            ],
            [
                "CreateGrant, que delega à aplicação a geração das chaves de dados",
                false
            ]
        ]
    },
    {
        "statement": "O bucket da conta A concede leitura à role de auditoria da conta B por bucket policy, e os objetos usam SSE-KMS com uma CMK da conta A. Os auditadores recebem AccessDenied na leitura mesmo com a política do bucket correta. Como liberar o acesso mantendo a CMK sob governança da conta A?",
        "explanation": "Objeto SSE-KMS passa por duas portas: a do S3, já aberta pela bucket policy, e a do KMS. Como a chave mora na conta A, o caminho é um statement na key policy da CMK permitindo kms:Decrypt ao ARN da role externa. Política de bucket não concede permissões do KMS e a IAM policy da conta B não é avaliada para chave de outra conta sem essa abertura na key policy. Rotação troca material da chave e não altera quem pode usá-la.",
        "topic": "AWS KMS",
        "domain": "Data Protection",
        "options": [
            [
                "Key policy da CMK permitindo kms:Decrypt ao ARN da role da conta B",
                true
            ],
            [
                "Bucket policy do bucket da conta A concedendo kms:Decrypt à role externa",
                false
            ],
            [
                "IAM policy na conta B concedendo kms:Decrypt na CMK de outra conta",
                false
            ],
            [
                "Habilitar a rotação automática da CMK para reemitir o material da chave",
                false
            ]
        ]
    },
    {
        "statement": "Um fornecedor executará por sete dias um job que precisa cifrar e decifrar com a CMK de faturamento, assumindo uma role dedicada. A política da empresa proíbe editar key policy ou IAM policy para trabalho temporário e exige revogação imediata ao fim do job. Qual mecanismo do KMS atende?",
        "explanation": "Grant é a delegação programática de operações específicas sobre a CMK: nasce com CreateGrant, vale para o principal beneficiado e morre com RevokeGrant, sem tocar em política nenhuma. IAM policy com condition de data exige justamente editar política e só expira no tempo, sem revogação limpa. Statement temporário na key policy é manual e arriscado de esquecer, e alias é só um nome apontando para a chave, não concede acesso.",
        "topic": "AWS KMS",
        "domain": "Data Protection",
        "options": [
            [
                "CreateGrant com as operações mínimas, revogado com RevokeGrant no fim",
                true
            ],
            [
                "IAM policy anexada à role com condition de data expirando em sete dias",
                false
            ],
            [
                "Statement temporário na key policy da CMK removido manualmente depois",
                false
            ],
            [
                "Alias da CMK entregue ao fornecedor para uso durante o projeto",
                false
            ]
        ]
    },
    {
        "statement": "Uma CMK com material importado e expiração configurada chega ao fim do prazo em pleno feriado prolongado, e a operação não pode interromper leituras nem escritas cifradas com essa chave. Qual ação previne a parada sem trocar o material?",
        "explanation": "Material importado pode ser reimportado antes de expirar, desde que seja exatamente o mesmo: a chave, a key policy e os aliases permanecem e nada para de funcionar. Esperar a expiração cria janela de falha, pois o KMS apaga o material e as operações falham até a reimportação. Chave com material importado não tem rotação automática e deletar a CMK para recriar é destrutivo e desnecessário.",
        "topic": "AWS KMS",
        "domain": "Data Protection",
        "options": [
            [
                "Reimportar o mesmo material antes da expiração, sem trocar a chave",
                true
            ],
            [
                "Aguardar a expiração e reimportar quando o plantão do feriado retornar",
                false
            ],
            [
                "Habilitar a rotação automática para renovar o material no vencimento",
                false
            ],
            [
                "Deletar a CMK expirada e recriar importando o material novamente",
                false
            ]
        ]
    },
    {
        "statement": "Um banco exige que as chaves nasçam e permaneçam em HSMs dedicados validados FIPS 140-2 nível 3, administrados por crypto officers próprios, sem processo de importação e exportação de material, e que as aplicações continuem usando a API do KMS com key policies. Qual desenho atende?",
        "explanation": "O custom key store faz o KMS gerar e guardar o material dentro do cluster CloudHSM do banco, com hardware dedicado e custódia dos crypto officers, mantendo key policies, grants e CloudTrail. O material importado nasce fora da AWS e passa por processo manual de reimportação a cada ciclo, o que o cenário proíbe. AWS managed key roda em HSMs compartilhados do serviço e CMK multi-Region resolve replicação, não custódia dedicada.",
        "topic": "AWS CloudHSM",
        "domain": "Data Protection",
        "options": [
            [
                "Custom key store do KMS apoiado no cluster CloudHSM do banco",
                true
            ],
            [
                "CMK com material importado do HSM local do banco a cada ciclo de troca",
                false
            ],
            [
                "AWS managed key do serviço, mantida nos HSMs compartilhados do serviço",
                false
            ],
            [
                "CMK multi-Region com réplicas do mesmo material em várias regiões",
                false
            ]
        ]
    },
    {
        "statement": "Uma parceira jurídica gravará documentos em um bucket S3 e exige que as chaves de cifra fiquem somente sob custódia dela, geradas no datacenter próprio, com a AWS executando a cifra do lado do servidor sem jamais armazenar o material. Qual mecanismo do S3 atende?",
        "explanation": "SSE-C é o modo em que o cliente fornece a chave em header a cada request, o tráfego obrigatoriamente usa HTTPS e o S3 não guarda a chave: perdeu a chave, perdeu o objeto. SSE-KMS guarda a chave no KMS e DSSE-KMS também, o que quebra a custódia exclusiva da parceira. SSE-S3 gera e mantém a chave no próprio serviço, exatamente o que a exigência afasta.",
        "topic": "Amazon S3",
        "domain": "Data Protection",
        "options": [
            [
                "SSE-C, com a chave fornecida em header a cada request por HTTPS",
                true
            ],
            [
                "SSE-KMS com uma CMK por objeto, escolhida pelo cliente a cada upload",
                false
            ],
            [
                "SSE-S3, com chave AES-256 gerada e rotacionada pelo próprio S3",
                false
            ],
            [
                "DSSE-KMS com camada dupla usando duas CMKs da conta da empresa",
                false
            ]
        ]
    },
    {
        "statement": "Um regulador exige duas camadas independentes de criptografia do lado do servidor sobre cada objeto, aplicadas em uma única operação de PUT, mantendo o controle de chave no KMS da empresa. Qual mecanismo do S3 atende?",
        "explanation": "DSSE-KMS aplica SSE-KMS em camada dupla numa única gravação, com uma operação e custo de transação único, atendendo ao requisito de dupla cifra com controle no KMS. Dois uploads criam duas cópias do objeto, não duas camadas sobre o mesmo objeto. SSE-C sobre SSE-S3 não existe como combinação do lado do servidor e escolher SSE-S3 no bucket troca o mecanismo por um sem chave do KMS.",
        "topic": "Amazon S3",
        "domain": "Data Protection",
        "options": [
            [
                "DSSE-KMS, que aplica SSE-KMS em camada dupla num único upload",
                true
            ],
            [
                "Dois uploads do mesmo objeto com SSE-KMS usando CMKs diferentes",
                false
            ],
            [
                "SSE-C com a chave do cliente aplicada sobre objetos já cifrados com SSE-S3",
                false
            ],
            [
                "SSE-S3 no bucket e SSE-KMS por objeto no mesmo comando de upload",
                false
            ]
        ]
    },
    {
        "statement": "Um bucket de telemetria recebe milhões de uploads por dia com SSE-KMS e a fatura de requisições do KMS domina o custo, mas a política exige manter o modo SSE-KMS com a mesma CMK e os objetos atuais não podem ser regravados. O que fazer?",
        "explanation": "O bucket key faz o S3 pedir ao KMS uma chave temporária de nível de bucket e derivar as data keys de objeto localmente, cortando a maioria das chamadas sem mudar a CMK, as permissões nem os objetos existentes. Trocar a default para SSE-S3 abandona o controle e a auditoria do KMS que a política exige. Copiar objetos é regravação proibida pelo cenário e CMK por prefixo não reduz chamadas, só espalha chaves.",
        "topic": "Amazon S3",
        "domain": "Data Protection",
        "options": [
            [
                "Habilitar bucket keys, reduzindo as chamadas ao KMS por objeto",
                true
            ],
            [
                "Trocar a cifra padrão do bucket para SSE-S3 e manter a CMK ociosa",
                false
            ],
            [
                "Copiar todos os objetos com nova cifra usando a mesma CMK da conta",
                false
            ],
            [
                "Criar uma CMK por prefixo para distribuir as chamadas entre chaves",
                false
            ]
        ]
    },
    {
        "statement": "A empresa abrirá operação em uma nova região e quer que todo volume EBS criado lá nasça cifrado com a CMK de infraestrutura, sem depender de cada time marcar a flag de criptografia na criação e sem bloquear o trabalho dos times. Qual configuração entrega esse padrão?",
        "explanation": "O EBS encryption by default da região cifra todo volume novo com a chave indicada, incluindo snapshots derivados, sem exigir ação de quem cria o recurso. A SCP que nega volumes sem cifra bloqueia a criação em vez de cifrar, travando os times. Regra do Config só detecta o volume já nascido sem cifra e não existe cifra de volume legado sem snapshot, e AMIs cifradas não cobrem volumes criados à parte.",
        "topic": "Amazon EBS",
        "domain": "Data Protection",
        "options": [
            [
                "Habilitar EBS encryption by default na região apontando a CMK",
                true
            ],
            [
                "SCP na OU negando a criação de volumes sem o atributo de cifra",
                false
            ],
            [
                "Regra do Config que marca volumes sem cifra como non-compliant",
                false
            ],
            [
                "Construir AMIs com volumes cifrados e proibir AMIs do mercado",
                false
            ]
        ]
    },
    {
        "statement": "A instância RDS de produção roda em us-east-1 cifrada com a CMK da conta nessa região. O plano de DR exige uma cópia restaurável em sa-east-1 também cifrada com chave gerenciada pela empresa, sabendo que chaves do KMS são regionais. Como entregar a cópia?",
        "explanation": "A cópia de snapshot entre regiões permite apontar uma CMK da região de destino, e é assim que o DR nasce cifrado com chave própria: copiar para sa-east-1 especificando a CMK de lá e restaurar. A CMK de us-east-1 não é visível em sa-east-1 porque chaves são regionais, e a aws/rds não replica nada entre regiões. Copiar sem cifra não existe seguido de cifra posterior, pois instância restaurada herda a cifra da origem.",
        "topic": "Amazon RDS",
        "domain": "Data Protection",
        "options": [
            [
                "Copiar o snapshot para sa-east-1 especificando uma CMK dessa região",
                true
            ],
            [
                "Restaurar em sa-east-1 apontando a mesma CMK da conta criada em us-east-1",
                false
            ],
            [
                "Confiar na aws/rds replicar a chave junto com o snapshot copiado",
                false
            ],
            [
                "Copiar o snapshot sem cifra e cifrar a instância após o restore",
                false
            ]
        ]
    },
    {
        "statement": "A auditoria exige que cada uso da chave que cifra a tabela de pedidos gere evento no CloudTrail e que a política dessa chave seja controlada pela empresa. A tabela ainda não existe e as aplicações devem continuar usando queries e scans normais. Como criar o recurso?",
        "explanation": "Criar a tabela com SSE do DynamoDB apontando a CMK entrega key policy própria e evento do KMS no CloudTrail a cada uso, sem mudar nada na aplicação. A AWS owned key padrão cifra sem cobrança, mas não aparece na conta nem gera a auditoria exigida, e a AWS managed key aws/dynamodb loga uso porém tem política fixa do serviço. Cifrar atributos no cliente quebra queries e não audita chave nenhuma.",
        "topic": "Amazon DynamoDB",
        "domain": "Data Protection",
        "options": [
            [
                "Criar a tabela com SSE do DynamoDB apontando a CMK da conta",
                true
            ],
            [
                "Criar com a cifra padrão de AWS owned key, que já cifra sem cobrança",
                false
            ],
            [
                "Criar com a AWS managed key aws/dynamodb, gerada pelo serviço",
                false
            ],
            [
                "Cifrar os atributos sensíveis na aplicação antes de gravar itens",
                false
            ]
        ]
    },
    {
        "statement": "O certificado do portal do cliente veio de uma CA externa e foi importado no ACM para servir no listener do ALB; vence em três semanas e a equipe controla o DNS do domínio. O time quer eliminar a renovação manual de uma vez por todas. Qual caminho atende?",
        "explanation": "Certificado emitido pelo ACM com validação DNS se renova automaticamente, inclusive onde está implantado, e a equipe controla o DNS, então o processo manual desaparece. Importar a renovação da mesma CA mantém exatamente o trabalho que se quer acabar. Private CA emite certificado privado sem confiança pública para clientes na internet e o wildcard importado continua sendo importado, com troca manual a cada vencimento.",
        "topic": "AWS Certificate Manager",
        "domain": "Data Protection",
        "options": [
            [
                "Solicitar certificado ao ACM com validação DNS e trocar no listener",
                true
            ],
            [
                "Renovar na CA externa e importar o novo certificado no ACM a cada ciclo",
                false
            ],
            [
                "Trocar por certificado privado emitido pelo Private CA da conta",
                false
            ],
            [
                "Importar um wildcard da mesma CA cobrindo todos os subdomínios",
                false
            ]
        ]
    },
    {
        "statement": "A revisão de segurança do cluster EKS apontou que os secrets do Kubernetes ficam em claro no etcd do plano de controle, e a exigência é cifrá-los com a CMK da empresa sem mudar a forma como as cargas consomem secrets nos manifests. O que configurar?",
        "explanation": "O encryption config do cluster com provider KMS aplica envelope encryption sobre os secrets no etcd usando a CMK, transparente para os manifests e pods. Cifra de volume EBS do node group protege o storage dos nodes, não o etcd gerenciado do plano de controle onde os secrets vivem. TLS no endpoint da API protege tráfego de gerenciamento e espelhar secrets no Parameter Store muda o consumo, além de não cifrar o que já está no etcd.",
        "topic": "Amazon EKS",
        "domain": "Data Protection",
        "options": [
            [
                "Encryption config do cluster com provider KMS apontando a CMK",
                true
            ],
            [
                "Cifra nos volumes EBS do node group com a CMK da empresa",
                false
            ],
            [
                "TLS obrigatório no endpoint do servidor da API do cluster EKS",
                false
            ],
            [
                "Rotacionar os secrets com espelho no Parameter Store do SSM",
                false
            ]
        ]
    },
    {
        "statement": "Um job de treino distribuído do SageMaker AI roda em várias instâncias que trocam gradientes entre si, e os dados são de cartão de crédito, então a política exige cifra nesse tráfego entre instâncias durante o treino. O que habilitar no job?",
        "explanation": "A opção de inter-container traffic encryption do job de treino cifra o tráfego entre as instâncias do treino distribuído, exatamente o requisito sobre a troca de gradientes. Cifra de volume com KMS protege o repouso do storage do job, VPC privada isola a rede sem cifrar nada e instâncias do Nitro System cifram o caminho da instância para o armazenamento local, não a comunicação entre instâncias do cluster de treino.",
        "topic": "Amazon SageMaker AI",
        "domain": "Data Protection",
        "options": [
            [
                "Inter-container traffic encryption habilitado no job de treino",
                true
            ],
            [
                "Cifra dos volumes de treino com a CMK no mesmo job do SageMaker AI",
                false
            ],
            [
                "Executar o job em uma VPC privada sem rotas para a internet",
                false
            ],
            [
                "Escolher somente tipos de instância baseados no Nitro System",
                false
            ]
        ]
    },
    {
        "statement": "Arquivos cifrados por uma aplicação são replicados para buckets em três regiões, e consumidores locais de cada região precisam decifrar sem chamadas ao KMS de outra região e sem reencriptar o dado, com a mesma chave compartilhando material e key ID entre as regiões. Qual recurso atende?",
        "explanation": "A CMK multi-Region cria réplicas regionais com o mesmo material e o mesmo key ID, então o dado cifrado em uma região decifra na réplica local, sem tráfego entre regiões nem reencriptação. Três CMKs com o mesmo material importado são chaves independentes com key IDs distintos, e o ciphertext referencia a chave original, então não decifram entre si. Alias repetido por região é só nome e endpoint privado entre regiões mantém a chamada remota que o cenário proíbe.",
        "topic": "AWS KMS",
        "domain": "Data Protection",
        "options": [
            [
                "CMK multi-Region com réplicas nas três regiões de consumo",
                true
            ],
            [
                "Três CMKs comuns recebendo importação do mesmo material de chave",
                false
            ],
            [
                "Uma CMK comum com o mesmo alias criado manualmente nas três regiões",
                false
            ],
            [
                "Uma CMK central acessada por endpoint privado de outras regiões",
                false
            ]
        ]
    },
    {
        "statement": "Um novo data lake de ingestão será criado com dois requisitos: todo objeto novo nascer cifrado com a CMK de dados da empresa, com auditoria de uso da chave, e nenhum acesso acontecer por HTTP claro. Quais duas medidas atendem? (Selecione DUAS opções.)",
        "explanation": "A default encryption com SSE-KMS apontando a CMK cobre o primeiro requisito, cifrando uploads sem header e logando cada uso no CloudTrail via KMS. O statement Deny com aws:SecureTransport false na bucket policy cobre o segundo, bloqueando qualquer chamada por HTTP. SSE-S3 atende a cifra simples sem chave controlada nem auditoria, Object Lock trava versionamento contra deleção e negar s3:PutObject para todos impede a própria ingestão.",
        "topic": "Amazon S3",
        "domain": "Data Protection",
        "options": [
            [
                "Default encryption do bucket com SSE-KMS apontando a CMK da empresa",
                true
            ],
            [
                "Bucket policy com Deny geral condicionado a aws:SecureTransport false",
                true
            ],
            [
                "Configurar a default encryption do bucket com SSE-S3 e chave do próprio S3",
                false
            ],
            [
                "Habilitar Object Lock no modo governance sobre o bucket de dados",
                false
            ],
            [
                "Bucket policy negando s3:PutObject para o principal asterisco",
                false
            ]
        ]
    },
    {
        "statement": "A senha do banco primário precisa ser trocada a cada 30 dias sem intervenção manual, e o plano de DR exige a credencial disponível na região secundária mesmo com a primária indisponível, também sem processo manual de cópia. Quais dois recursos do Secrets Manager atendem? (Selecione DUAS opções.)",
        "explanation": "A rotação programada com função Lambda troca a credencial no banco e no segredo a cada 30 dias, e a replicação mantém cópia do segredo na região secundária para o failover ler localmente. Parameter Store Advanced não tem rotação nem replicação nativa. Rotação da CMK troca material criptográfico, não credencial, e variável de ambiente do Lambda é cópia estática que não rotaciona e vaza em configuração.",
        "topic": "AWS Secrets Manager",
        "domain": "Data Protection",
        "options": [
            [
                "Rotação programada de 30 dias com função Lambda do serviço",
                true
            ],
            [
                "Replicação do segredo para a região secundária com failover",
                true
            ],
            [
                "Migrar o segredo para Parameter Store Advanced com notificação SNS",
                false
            ],
            [
                "Rotação anual automática da CMK que cifra o valor do segredo",
                false
            ],
            [
                "Armazenar o valor em variável de ambiente do Lambda de failover",
                false
            ]
        ]
    },
    {
        "statement": "O produto de atendimento loga interações com dados pessoais no CloudWatch Logs e publica notificações para os times em um tópico SNS, e o DPO exige que e-mails e telefones apareçam mascarados tanto nos logs quanto nas mensagens entregues, sem mudar a aplicação. Quais duas políticas aplicam o mascaramento? (Selecione DUAS opções.)",
        "explanation": "A data protection policy do CloudWatch Logs mascara as ocorrências de identificadores gerenciados, como e-mail e telefone, na exibição dos logs, e a message data protection policy do SNS examina as mensagens do tópico e mascara ou bloqueia o dado sensível na saída. Macie classifica objetos no S3 e não alcança logs em tempo real. Filtro de métricas só conta padrões e cifrar o tópico com CMK dá confidencialidade, não mascaramento.",
        "topic": "Amazon CloudWatch Logs",
        "domain": "Data Protection",
        "options": [
            [
                "Data protection policy do CloudWatch Logs aplicada ao log group",
                true
            ],
            [
                "Message data protection policy do SNS aplicada ao tópico",
                true
            ],
            [
                "Varredura da Macie sobre os buckets de logs exportados da aplicação",
                false
            ],
            [
                "Filtro de métricas do CloudWatch com padrão de e-mail e telefone",
                false
            ],
            [
                "Cifra do tópico SNS e dos log groups com uma CMK dedicada",
                false
            ]
        ]
    },
    {
        "statement": "Os playbooks de incidentes da empresa definem papéis, severidade, escalonamento e comunicação, e os engenheiros de plantão dominam essa orquestração. Nas ocorrências reais, porém, a execução trava porque o profissional da madrugada não sabe os comandos exatos, na ordem certa, para revogar sessões e isolar recursos. Qual artefato falta no plano?",
        "explanation": "Falta o runbook: o procedimento técnico passo a passo, com o comando exato e o critério de sucesso, escrito para qualquer engenheiro de plantão executar sem ser especialista no serviço. Playbook adicional cobriria mais orquestração de papéis, que o cenário já tem de sobra. Pós-mortem documenta o passado e a matriz RACI formaliza responsabilidade; nenhum dos dois ensina a executar a contenção.",
        "topic": "Plano de resposta a incidentes",
        "domain": "Incident Response",
        "options": [
            [
                "Runbooks técnicos com os passos e comandos exatos de execução",
                true
            ],
            [
                "Playbooks adicionais cobrindo os serviços ainda não mapeados",
                false
            ],
            [
                "Relatórios de pós-mortem detalhados das ocorrências anteriores",
                false
            ],
            [
                "Matriz RACI de papéis aprovada pelo comitê de segurança",
                false
            ]
        ]
    },
    {
        "statement": "Toda a autenticação administrativa da empresa passa por federação com o IAM Identity Center, e um ataque derrubou o provedor de identidade: ninguém consegue assumir roles para responder ao incidente. O que o plano deveria ter previsto, segundo a prática de break-glass?",
        "explanation": "Break-glass é a identidade de emergência que não depende do caminho cotidiano: contas administrativas locais mantidas desabilitadas, com MFA próprio e credenciais em cofre separado, desbloqueadas só no incidente com registro auditado. Usuário ativo de plantão semanal deixa de ser emergência e vira exposição permanente, e compartilhar a senha root espalha a credencial mais crítica da conta. Contrato de uptime com o provedor não cria acesso quando ele está fora do ar.",
        "topic": "Break-glass",
        "domain": "Incident Response",
        "options": [
            [
                "Contas locais desabilitadas, com MFA próprio e desbloqueio auditado",
                true
            ],
            [
                "Usuário administrativo ativo de plantão com senha forte trocada por semana",
                false
            ],
            [
                "Senha da conta root compartilhada em cofre digital com os líderes técnicos",
                false
            ],
            [
                "Contrato de emergência com o provedor de identidade garantindo uptime",
                false
            ]
        ]
    },
    {
        "statement": "Chaves de acesso de desenvolvimento aparecem com frequência em repositórios públicos, e o time quer que a chave comprometida seja desabilitada em minutos após a detecção, sem esperar o plantão. O GuardDuty já gera finding quando detecta uso anômalo dessas credenciais. Qual arquitetura entrega a resposta automática?",
        "explanation": "O desenho é a regra do EventBridge casando o finding do GuardDuty com uma Lambda que executa o play, no caso de desabilitar a chave de acesso e notificar o canal de resposta. Security Hub consolida findings e abre ticket, mas não age sozinho. Config remedia desvio de configuração avaliado por regra, não finding de ameaça, e Inspector encontra vulnerabilidade de software, sem alcance sobre credenciais IAM.",
        "topic": "Amazon EventBridge",
        "domain": "Incident Response",
        "options": [
            [
                "Regra do EventBridge para o finding acionando Lambda que desabilita a chave",
                true
            ],
            [
                "Security Hub consolidando o finding do vazamento e abrindo ticket para o dono",
                false
            ],
            [
                "Regra do Config com remediação por documento do SSM Automation",
                false
            ],
            [
                "Inspector varrendo as instâncias e revogando credenciais órfãs",
                false
            ]
        ]
    },
    {
        "statement": "A organização cresce com dezenas de contas novas por trimestre, cada uma criada de um jeito, sem logs padronizados e sem cercas uniformes. O time quer que toda conta nova nasça com baseline de segurança pronto, incluindo trilha de auditoria e guardrails, sem montar a landing zone peça por peça. Qual serviço entrega?",
        "explanation": "O Control Tower implanta a landing zone gerenciada com OUs, trilha da organização, Config agregado e guardrails, e a Account Factory cria contas novas já com o baseline aplicado. Organizations com SCPs manuais entrega só a cerca, sem provisionamento padronizado, e StackSets replica templates exigindo manutenção própria de cada peça. AWS Backup protege dados entre contas e não cria nem governa conta nenhuma.",
        "topic": "AWS Control Tower",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "AWS Control Tower com Account Factory e guardrails na organização",
                true
            ],
            [
                "AWS Organizations com SCPs escritas à mão para cada conta nova",
                false
            ],
            [
                "CloudFormation StackSets replicando templates de segurança nas contas",
                false
            ],
            [
                "AWS Backup com planos de cópia cruzada entre as contas membros",
                false
            ]
        ]
    },
    {
        "statement": "A política da empresa proíbe o uso cotidiano das credenciais da conta root em qualquer conta membro, e o time de segurança quer garantir a regra até para administradores das próprias contas, com efeito preventivo em toda a organização. Qual mecanismo entrega essa garantia?",
        "explanation": "A SCP aplicada na organização ou na OU nega as ações quando o principal é a raiz da conta, e vale para qualquer usuário, mesmo admin da própria conta. MFA na root é boa prática que não impede o uso das credenciais. Regra do Config detectaria o uso depois de acontecer, sem prevenir, e política de senha do IAM rege usuários IAM, não a root.",
        "topic": "AWS Organizations",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "SCP negando as ações quando o principal é a raiz da própria conta",
                true
            ],
            [
                "Exigir MFA virtual na conta root de cada conta membro da organização",
                false
            ],
            [
                "Regra do Config que audita as atividades da root nas contas",
                false
            ],
            [
                "Política de senha forte do IAM aplicada em cada conta membro",
                false
            ]
        ]
    },
    {
        "statement": "Buckets compartilhados com agências parceiras ocasionalmente ficam públicos por erro de configuração, e o compliance exige que o acesso público seja fechado em minutos, sem ação humana, além de registrar quem fez a mudança. O AWS Config já está habilitado. O que configurar?",
        "explanation": "A regra gerenciada de bucket público com remediação automática via SSM Automation fecha o acesso minutos depois do desvio, sem plantão, e a linha do tempo do Config com o evento do CloudTrail mostra quem mudou. Notificação do Security Hub depende de ação humana. SCP negando PutBucketPolicy bloqueia também usos legítimos com parceiros e não corrige buckets já públicos, e Lambda horária adiciona atraso e manutenção desnecessária ao que o serviço já faz.",
        "topic": "AWS Config",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Regra gerenciada com remediação automática por SSM Automation",
                true
            ],
            [
                "Notificação do Security Hub com e-mail para o dono do bucket aberto",
                false
            ],
            [
                "SCP negando s3:PutBucketPolicy em todas as contas da organização",
                false
            ],
            [
                "Lambda agendada a cada hora que fecha os buckets detectados abertos",
                false
            ]
        ]
    },
    {
        "statement": "O auditor de compliance precisa da visão de conformidade de configuração de todas as contas e regiões da organização em um único console, com o menor esforço operacional possível e sem criar credenciais em cada conta. Qual recurso entrega essa visão centralizada?",
        "explanation": "O Config aggregator, configurado uma vez na conta de segurança e autorizado para a organização, coleta o estado de conformidade de todas as contas e regiões em um console só. A trilha da organização mostra chamadas de API, não avaliação de conformidade, e a exportação diária de findings gera relatório estático em vez de estado vivo. Abrir o console conta por conta é o esforço manual que o cenário manda evitar.",
        "topic": "AWS Config",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Config aggregator na conta de segurança autorizando a organização",
                true
            ],
            [
                "Trilha da organização exportada para consultas ad hoc com Athena",
                false
            ],
            [
                "Exportação diária dos findings do Security Hub para um bucket central",
                false
            ],
            [
                "Console do Config aberto manualmente conta por conta e região",
                false
            ]
        ]
    },
    {
        "statement": "O regulador financeiro exige que os backups do banco de dados fiquem retidos por 90 dias de forma que nem administradores da conta consigam apagar antes do prazo, com comprovação em auditoria. Qual recurso do AWS Backup entrega essa imutabilidade?",
        "explanation": "O Vault Lock no modo compliance trava a retenção mínima do vault: dentro da janela, nem admin da conta consegue encurtar ou apagar os pontos de restauração, e o estado é comprovável ao auditor. Retenção no plano de backup pode ser editada por quem tem permissão, então não é imutável. Versionamento em bucket protege objetos S3, não os pontos de restauração do vault, e SCP negando exclusão bloqueia também operações legítimas de ciclo de vida.",
        "topic": "AWS Backup",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Vault Lock no modo compliance com retenção mínima de 90 dias",
                true
            ],
            [
                "Plano de backup com retenção de 90 dias gerido na própria conta",
                false
            ],
            [
                "Cópia dos backups para um bucket S3 com versionamento habilitado",
                false
            ],
            [
                "SCP negando as ações de exclusão do AWS Backup em toda a OU",
                false
            ]
        ]
    },
    {
        "statement": "O time de plataforma implanta infraestrutura com CloudFormation por pull request e quer duas garantias: templates fora do padrão de segurança reprovados com o motivo antes de qualquer deploy, e revisores enxergando exatamente quais recursos serão criados ou alterados. Quais duas práticas atendem? (Selecione DUAS opções.)",
        "explanation": "A checagem de política como código com CloudFormation Guard avalia o template no CI e reprova o pull request apontando o item violado, antes de qualquer recurso existir. O change set mostra ao revisor a lista exata de criações, atualizações e remoções antes de aplicar. Remediação do Config age depois do deploy, SCP bloqueia na hora da implantação sem relatório no contexto do pull request e auditoria manual externa não escala com o volume de mudanças.",
        "topic": "AWS CloudFormation",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Checagem de política como código com CloudFormation Guard no CI",
                true
            ],
            [
                "Geração e revisão do change set antes de aplicar o stack no deploy",
                true
            ],
            [
                "Remediação automática do Config depois que o stack for implantado",
                false
            ],
            [
                "SCP na conta de destino bloqueando as ações fora do padrão de segurança",
                false
            ],
            [
                "Auditoria manual de cada template por arquiteto externo ao time",
                false
            ]
        ]
    },
    {
        "statement": "O cenário de ameaça é um atacante com credencial administrativa roubada em uma conta de workload tentando apagar a trilha de auditoria das próprias ações. Quais duas medidas combinadas impedem que a trilha seja apagada de dentro da conta comprometida? (Selecione DUAS opções.)",
        "explanation": "A SCP negando StopLogging e DeleteTrail impede o atacante até com poderes de admin na conta, e a trilha da organização é gerenciada pela conta de gerenciamento e entregue em bucket da conta de segurança, fora do alcance das credenciais roubadas. Trilha por conta com bucket na própria conta morre junto com o comprometimento. Alarme do CloudWatch e aggregator do Config apenas avisam ou consolida depois do dano.",
        "topic": "AWS CloudTrail",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "SCP na OU negando cloudtrail:StopLogging e cloudtrail:DeleteTrail",
                true
            ],
            [
                "Trilha da organização entregando os eventos em conta separada de segurança",
                true
            ],
            [
                "CloudTrail habilitado separadamente por conta com bucket na própria conta",
                false
            ],
            [
                "Alarme do CloudWatch que notifica a equipe de segurança quando o logging parar",
                false
            ],
            [
                "Config aggregator centralizando o estado das trilhas por conta",
                false
            ]
        ]
    },
    {
        "statement": "A frota tem servidores Linux e Windows gerenciados pelo Systems Manager, e a política exige aplicar somente patches aprovados, rejeitar um KB específico que quebra a aplicação e executar as instalações em janelas de manutenção agendadas com alvos selecionados por tag. Quais dois componentes compõem o desenho? (Selecione DUAS opções.)",
        "explanation": "O patch baseline customizado define produtos, classificações e o KB rejeitado, e o maintenance window agenda o cronograma com os alvos por tag recebendo o RunCommand do baseline. O AWS Backup protege dados, não aplica patch. O Image Builder reconstrói AMIs em ciclo próprio sem janela por frota em execução, e o Inspector encontra vulnerabilidades sem instalar correção nenhuma.",
        "topic": "AWS Systems Manager Patch Manager",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Patch baseline customizado com o KB problemático rejeitado",
                true
            ],
            [
                "Maintenance window com cronograma próprio e alvos por tag",
                true
            ],
            [
                "AWS Backup com plano de snapshot automático antes das janelas",
                false
            ],
            [
                "EC2 Image Builder reconstruindo as AMIs douradas todo mês",
                false
            ],
            [
                "Inspector com varredura contínua de vulnerabilidades nas instâncias",
                false
            ]
        ]
    },
    {
        "statement": "Uma instância EC2 de produção foi confirmada como comprometida, com uma role anexada e sessões ativas de credenciais temporárias. As metas da contenção são preservar evidência para forense, cortar o acesso do atacante imediatamente e manter a instância analisável. Quais três ações atendem às três metas? (Selecione TRÊS opções.)",
        "explanation": "O snapshot do EBS antes de qualquer desligamento preserva o disco como evidência, o security group de quarentena corta o tráfego do atacante mantendo a instância viva para análise, e a policy inline de Deny condicionada a aws:TokenIssueTime mata na hora as sessões já emitidas da role. Encerrar destrói disco e evidência, e reiniciar limpa a memória volátil onde vivem processos e chaves do atacante.",
        "topic": "Amazon EC2",
        "domain": "Incident Response",
        "options": [
            [
                "Snapshot do EBS antes de qualquer desligamento ou encerramento",
                true
            ],
            [
                "Trocar os security groups por um de quarentena só com canal forense",
                true
            ],
            [
                "Policy inline de Deny na role condicionada a aws:TokenIssueTime",
                true
            ],
            [
                "Encerrar a instância na hora para cortar o comando do atacante",
                false
            ],
            [
                "Reiniciar a instância para limpar os processos maliciosos em execução",
                false
            ]
        ]
    },
    {
        "statement": "Um portal de notícias atende tráfego global pelo CloudFront com origem em um ALB em subnets privadas. A equipe descobriu que o DNS da origem é resolvível publicamente e requisições maliciosas alcançaram o ALB diretamente, pulando o WAF da distribuição. A correção precisa bloquear o acesso direto sem manutenção manual de faixas de IP e sem depender de segredo compartilhado. Qual solução atende?",
        "explanation": "A prefix list gerenciada da AWS para o CloudFront é atualizada pela própria AWS e referenciada no security group do ALB, então somente a distribuição alcança a origem, sem lista manual e sem segredo. A NACL com o feed JSON exige releitura e reescrita das regras a cada publicação da AWS, violando a restrição de manutenção. O header customizado é exatamente o segredo compartilhado que o requisito exclui, e pode ser descoberto e reutilizado. A Elastic IP não impede o acesso direto e liberar apenas ranges corporativos bloquearia os leitores do portal.",
        "topic": "Amazon CloudFront",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Trocar no security group do ALB a regra 0.0.0.0/0 pela prefix list gerenciada da AWS do CloudFront",
                true
            ],
            [
                "Criar regras de allow na NACL da subnet com as faixas do feed JSON de ranges do CloudFront publicadas pela AWS",
                false
            ],
            [
                "Adicionar um header customizado secreto na distribuição e uma regra do WAF no ALB que bloqueie quem não o enviar",
                false
            ],
            [
                "Fixar uma Elastic IP no ALB e liberar no security group apenas os ranges corporativos das redações da empresa",
                false
            ]
        ]
    },
    {
        "statement": "Uma rede de varejo redesenha o e-commerce mundial. Usuários navegam anonimamente e autenticam para comprar, o banco é PostgreSQL gerenciado e o compliance exige MFA, criptografia em repouso com chave controlada pela empresa, rotação automática da senha do banco e trilha de auditoria da organização. Qual desenho atende a todas as exigências?",
        "explanation": "O desenho correto atravessa as cinco camadas sem furo: borda com CloudFront e WAF, identidade com user pool e MFA, banco Multi-AZ cifrado com CMK sob controle da empresa, senha rotacionada no Secrets Manager e auditoria pela trilha da organização. A autenticação própria em tabela com ElastiCache de sessões deixa de fora o MFA e o user pool auditado. As instâncias EC2 com EBS cifrado não cifram o banco gerenciado e o Parameter Store sem rotação automática quebra a exigência de troca de senha. A auditoria restrita aos access logs do ALB na própria conta não atende a exigência de trilha da organização.",
        "topic": "AWS WAF",
        "domain": "Infrastructure Security",
        "options": [
            [
                "CloudFront com WAF na borda, Cognito user pool com MFA emitindo JWT, RDS Multi-AZ cifrado com CMK do KMS, senha no Secrets Manager com rotação e auditoria pela trilha da organização",
                true
            ],
            [
                "CloudFront com WAF na borda, autenticação própria com hash de senha em tabela e sessões no ElastiCache sem MFA, RDS Single-AZ com chave gerenciada pela AWS e senha em variável de ambiente",
                false
            ],
            [
                "ALB público com WAF associado, Cognito user pool com MFA e tokens JWT, PostgreSQL em instâncias EC2 com volumes EBS cifrados por CMK e senha no Parameter Store sem rotação automática",
                false
            ],
            [
                "API Gateway com autorizador do Cognito e MFA, Aurora cifrado com CMK e senha rotacionada pelo Secrets Manager, auditoria restrita aos access logs do ALB gravados na própria conta",
                false
            ]
        ]
    },
    {
        "statement": "Há uma semana um banco colocou no web ACL do CloudFront do internet banking uma regra gerenciada do AWS WAF contra injeção de SQL com ação Count. A métrica de requisições contadas cresce todos os dias e requisições maliciosas seguem alcançando a aplicação. A política de mudança proíbe qualquer alteração em produção que possa derrubar cliente legítimo. Qual é o próximo passo correto?",
        "explanation": "A ação Count apenas conta e deixa passar, e a sequência sadia de regra nova em produção é validar antes de bloquear. Os sampled requests mostram exatamente o que a regra está casando, permitindo confirmar que o tráfego contado é de fato indesejado antes de promover para Block sem risco ao cliente legítimo. Promover direto pula a validação que a política de mudança exige. Duplicar a regra com Block bloqueia igualmente sem análise, apenas com etapa extra. Rate limit por IP não ataca injeção de SQL e manter a regra em Count deixa o ataque passar.",
        "topic": "AWS WAF",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Analisar os sampled requests da regra em Count para confirmar que o tráfego contado é indesejado e então promover a ação para Block",
                true
            ],
            [
                "Alterar imediatamente a ação da regra para Block, pois a métrica de requisições contadas já comprova casamento com tráfego malicioso",
                false
            ],
            [
                "Duplicar a regra com ação Block mantendo a original em Count e aguardar 30 dias antes de remover a versão antiga",
                false
            ],
            [
                "Substituir a regra gerenciada por um rate limit por IP com ação Block e manter as regras de injeção em Count até o próximo quarter",
                false
            ]
        ]
    },
    {
        "statement": "Uma fintech expõe uma API de cotações para corretoras parceiras. O contrato exige autenticação mútua com certificado de cliente emitido pela própria fintech, que corretoras hospedadas na AWS não atravessem a internet pública e que os segredos do backend sejam rotacionados sem indisponibilidade. Qual solução atende ao contrato?",
        "explanation": "O API Gateway com mTLS apoia a confiança em um ACM Private CA, então só portador de certificado emitido pela fintech passa da porta, e o PrivateLink leva o tráfego das corretoras por interface endpoint sem tocar a internet. O Secrets Manager com rotação entrega o segredo sempre atualizado sem janela de parada. CloudFront não termina certificado de cliente do parceiro na borda e a API key do usage plan é segredo compartilhado, não autenticação mútua. O NLB com VPN atende mTLS no papel, mas troca a conectividade gerenciada por túneis dedicados e ignora o requisito do PrivateLink.",
        "topic": "Amazon API Gateway",
        "domain": "Infrastructure Security",
        "options": [
            [
                "API Gateway com mTLS apoiado em um ACM Private CA, consumido por interface endpoint do PrivateLink na VPC de cada corretora e segredos do backend no Secrets Manager com rotação",
                true
            ],
            [
                "CloudFront na frente do API Gateway com validação de certificado de cliente em código na borda, corretoras acessando pela internet e segredos replicados manualmente entre regiões",
                false
            ],
            [
                "API Gateway com usage plan e API key por corretora, conectividade por VPC peering com cada parceira e segredos em Parameter Store rotacionados por job noturno",
                false
            ],
            [
                "Network Load Balancer com listener TLS exigindo certificado de cliente, corretoras conectando por VPN dedicada e segredos em cofre próprio com rotação por script manual",
                false
            ]
        ]
    },
    {
        "statement": "Um pipeline de processamento de imagens roda em instâncias EC2 em subnets privadas de uma VPC sem rota para a internet e entrega cerca de 2 TB por hora em um bucket S3 da mesma região. O tráfego sai hoje por um NAT Gateway e a fatura de processamento de dados é o maior item da conta. A política exige instâncias sem IP público e sem saída para a internet. Qual mudança reduz a fatura atendendo à política?",
        "explanation": "O gateway endpoint para S3 é uma entrada na tabela de rotas que leva o tráfego pela rede da AWS sem hora de gateway e sem processamento por GB, mantendo as instâncias em subnet privada. O interface endpoint também evita a internet, porém cobra hora e processamento, trocando uma fatura por outra. A instância NAT é deprecated e continua exigindo uma subnet pública na topologia, além do gerenciamento de patch e escala. Mover as instâncias para subnet pública quebra diretamente a política de segurança do enunciado.",
        "topic": "Gateway endpoints",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Criar um gateway endpoint para o S3 e rotear o tráfego do bucket pelas tabelas de rotas das subnets privadas",
                true
            ],
            [
                "Criar um interface endpoint para o S3 nas subnets privadas e manter o NAT Gateway apenas para destinos fora da AWS",
                false
            ],
            [
                "Substituir o NAT Gateway por uma instância NAT em subnet pública operada pela equipe de plataforma",
                false
            ],
            [
                "Migrar o processamento para instâncias em subnets públicas com security group restritivo e enviar o S3 pela internet",
                false
            ]
        ]
    },
    {
        "statement": "Um grupo de mídia opera o portal de assinaturas, alvo recorrente de ataques volumétricos cuja queda gera perda direta de receita, além de 40 sites institucionais de baixo tráfego, todos atrás de CloudFront com WAF. O orçamento aprovou o Shield Advanced para a assinatura de apenas um recurso. Qual aplicação do Shield Advanced traz o melhor retorno?",
        "explanation": "O Shield Advanced é assinatura mensal com compromisso e faz sentido onde a indisponibilidade custa mais que a mensalidade, como o portal de assinaturas; lá entram a mitigação avançada e o time de resposta da AWS. Os sites institucionais ficam bem servidos pelo Shield Standard automático somado ao WAF já configurado. Assinar mais domínios multiplica a mensalidade sem retorno, e assinar o site institucional de maior tráfego deixa exatamente o ativo crítico descoberto. Assinar apenas o Route 53 protege a resolução de nomes e não a camada de aplicação das distribuições.",
        "topic": "AWS Shield",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Assinar o Shield Advanced para o portal de assinaturas e manter os demais sites em Shield Standard com o WAF já configurado",
                true
            ],
            [
                "Assinar o Shield Advanced para os 41 domínios do grupo e dividir a mensalidade entre os produtos internamente",
                false
            ],
            [
                "Assinar o Shield Advanced para o site institucional de maior tráfego e deixar o portal de assinaturas apenas no Shield Standard",
                false
            ],
            [
                "Assinar o Shield Advanced apenas para a zona pública do Route 53 do grupo e manter as distribuições no Shield Standard",
                false
            ]
        ]
    },
    {
        "statement": "Em uma seguradora, engenheiros de dados leem objetos de um bucket SSE-KMS cifrado com customer managed key. A maioria consegue ler, mas parte do grupo recebe AccessDenied de forma intermitente, inclusive a mesma pessoa em horários diferentes. A key policy permite kms:Decrypt para a role de leitura e o IAM concede a ação ao grupo inteiro. Quais duas ações ajudam a identificar a causa? (Selecione DUAS opções.)",
        "explanation": "Para uma CMK o acesso precisa estar permitido na key policy e no IAM ao mesmo tempo, e um deny explícito em qualquer camada vence qualquer allow. Filtrar o CloudTrail por errorCode AccessDenied revela o principal, o contexto e o horário exatos de cada falha, apontando qual camada negou. Como o erro é intermitente, um deny condicional em SCP ou permissions boundary é o suspeito natural e deve ser revisado na conta de gerenciamento. Administrador temporário mascara o problema, recriar a CMK destrói o controle que a key policy estabelece e trocar por chave gerenciada pela AWS abandona o requisito de controle de chave.",
        "topic": "AWS KMS",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Filtrar no CloudTrail os eventos com errorCode AccessDenied e comparar principal e contexto com as políticas aplicáveis",
                true
            ],
            [
                "Revisar SCPs e permissions boundaries do grupo em busca de deny explícito com condição que case com os horários de falha",
                true
            ],
            [
                "Conceder AdministratorAccess ao grupo de engenharia de dados temporariamente até que o AccessDenied deixe de ocorrer",
                false
            ],
            [
                "Recriar a CMK com key policy aberta para o root da conta e eliminar as concessões existentes no IAM para simplificar a depuração",
                false
            ],
            [
                "Trocar a criptografia do bucket para chave gerenciada pela AWS e observar em seguida se o AccessDenied persiste no grupo",
                false
            ]
        ]
    },
    {
        "statement": "Uma aplicação de cartão roda em contêineres em subnets privadas de uma VPC que não pode ter rota para a internet. Os contêineres precisam ler um bucket S3 e uma tabela DynamoDB e buscar credenciais no Secrets Manager e chaves no KMS, sem atravessar a internet e com o menor custo de rede possível. Quais duas medidas compõem essa arquitetura? (Selecione DUAS opções.)",
        "explanation": "Gateway endpoints para S3 e DynamoDB são entradas na tabela de rotas sem cobrança de hora ou processamento, atendendo o menor custo para os dois serviços suportados. Os demais serviços exigem interface endpoints, que cobram hora e processamento, e são a única forma de alcançar Secrets Manager e KMS sem sair da rede da AWS. O NAT Gateway resolve o isolamento no papel, mas cobra por GB e expõe a saída à internet, violando a restrição. O interface endpoint para S3 funciona, porém troca a opção gratuita pela cobrada sem necessidade, e o transit gateway compartilhado só adiciona hop e custo.",
        "topic": "VPC endpoints",
        "domain": "Infrastructure Security",
        "options": [
            [
                "Criar gateway endpoints para S3 e DynamoDB nas tabelas de rotas das subnets privadas da aplicação",
                true
            ],
            [
                "Criar interface endpoints para Secrets Manager e KMS com security group restrito ao tráfego dos contêineres",
                true
            ],
            [
                "Criar um NAT Gateway em subnet pública e rotear o tráfego dos quatro serviços da aplicação por ele com NACL restritiva",
                false
            ],
            [
                "Criar um interface endpoint para o S3, que tem cobrança de hora e processamento, e rotear o DynamoDB por gateway endpoint",
                false
            ],
            [
                "Interligar a VPC da aplicação a uma VPC central com NAT Gateway compartilhado por um transit gateway da plataforma",
                false
            ]
        ]
    },
    {
        "statement": "Um aplicativo de saúde usa um Cognito user pool como autorizador JWT no API Gateway. O endpoint de agendamento exige o escopo agenda:write; o token apresentado não expirou, a assinatura é válida e outros endpoints respondem 200, mas o agendamento devolve 403. O app client foi configurado solicitando apenas agenda:read. Qual correção resolve?",
        "explanation": "O 403 com token válido significa que falta o que a rota exige, aqui o escopo agenda:write ausente do access token porque o app client solicita apenas agenda:read no fluxo OAuth. Incluir o escopo na solicitação faz o access token carregar o que a rota valida. O id token não carrega escopos e nem é o token aceito pelo autorizador de rotas protegidas. Aumentar o tempo de expiração não adiciona escopo algum, e grupos do user pool não viram escopos no autorizador JWT, então nem o novo login resolve.",
        "topic": "Amazon Cognito",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Incluir agenda:write nos escopos solicitados pelo app client para o access token carregar o escopo da rota",
                true
            ],
            [
                "Enviar o id token no lugar do access token, pois ele carrega os grupos e as permissões do usuário autenticado",
                false
            ],
            [
                "Aumentar o tempo de expiração do access token no app client e repetir a chamada de agendamento após novo login",
                false
            ],
            [
                "Adicionar o usuário ao grupo de administradores do user pool e aguardar o token seguinte carregar a permissão",
                false
            ]
        ]
    },
    {
        "statement": "Uma função Lambda da conta de dados grava arquivos em um bucket da conta de analytics com SSE-KMS usando uma CMK dessa conta. A role de execução tem s3:PutObject no ARN do prefixo, a bucket policy aceita o ARN da role e o teste com administrador da conta de analytics funciona, mas a função recebe AccessDenied. Qual é a correção?",
        "explanation": "Gravar objeto em bucket SSE-KMS de outra conta exige também kms:GenerateDataKey na CMK, concedida no IAM da role e permitida na key policy da conta dona da chave, o que o teste com administrador local não reproduz. Credencial estática em variável de ambiente é o anti-padrão que a role de execução existe para evitar e ainda esbarraria na mesma key policy. Política baseada em recurso na função controla quem invoca a função, não o que ela acessa. Desabilitar o SSE-KMS do bucket viola a exigência de criptografia com controle de chave da conta de analytics.",
        "topic": "AWS Lambda",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Conceder kms:GenerateDataKey à role de execução no IAM e incluir o ARN da role como principal permitido na key policy da CMK",
                true
            ],
            [
                "Armazenar uma access key de longa duração da conta de analytics em variável de ambiente da função para gravar os arquivos do pipeline",
                false
            ],
            [
                "Adicionar uma política baseada em recurso à função Lambda permitindo s3:PutObject para o serviço do S3",
                false
            ],
            [
                "Desabilitar o SSE-KMS do bucket e recriar os objetos com SSE-S3 na próxima execução do pipeline de dados",
                false
            ]
        ]
    },
    {
        "statement": "Um aplicativo móvel de seguros coleta fotos de sinistro de cada cliente, que hoje passam pelo backend sobrecarregado nos picos. O time quer que o arquivo suba do aparelho direto para um prefixo do S3 do cliente, com credencial de vida curta e rastreio por usuário, sem envolver o backend em cada envio. Os clientes já se autenticam em um Cognito user pool. Qual solução atende?",
        "explanation": "O identity pool troca o token do user pool por credenciais temporárias da AWS restritas por política ao prefixo do próprio cliente, com o rastreio por usuário que o enunciado exige. A access key embutida no binário vaza com o app e não tem vida curta. O usuário IAM por cliente multiplica credenciais de longa duração e ferem o rastreio centralizado. As pre-signed URLs resolvem a subida direta, mas cada envio depende de uma chamada ao backend para obtê-las, exatamente o que a restrição exclui.",
        "topic": "Amazon Cognito",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Usar um identity pool do Cognito para trocar o token do user pool por credenciais temporárias restritas ao prefixo do cliente",
                true
            ],
            [
                "Embutir no binário do aplicativo uma access key de longa duração de um usuário IAM dedicado aos uploads de sinistro",
                false
            ],
            [
                "Criar um usuário IAM por cliente, com política de escrita no prefixo correspondente e credenciais entregues no primeiro login",
                false
            ],
            [
                "Gerar pre-signed URLs de PUT no backend a cada envio e devolver a URL ao aplicativo antes de cada upload de foto",
                false
            ]
        ]
    },
    {
        "statement": "Uma empresa SaaS com 12 contas quer que engenheiros acessem a conta de produção apenas durante plantões, com permissões de operação registradas por usuário e nenhuma credencial de longa duração. O diretório corporativo já existe no Microsoft Entra ID. Qual solução atende?",
        "explanation": "O IAM Identity Center federa o Entra ID, mapeia grupos para permission sets e emite sessões de curta duração por usuário em cada conta, com o registro individual exigido. Usuários IAM locais replicam credenciais de longa duração conta a conta, o contrário do requisito. O root guardado em cofre quebra a auditoria por usuário e concentra privilégio máximo. O aplicativo web que injeta credenciais salvas esconde a identidade real e mantém segredos de longa duração fora do controle de sessão.",
        "topic": "IAM Identity Center",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Federar o Entra ID no IAM Identity Center e conceder o acesso às contas por permission set com sessão de curta duração nos plantões",
                true
            ],
            [
                "Criar usuários IAM locais em cada conta de produção com senha sincronizada do diretório corporativo e expiração automática em 4 horas",
                false
            ],
            [
                "Conceder às estações de plantão acesso por VPN com MFA e abrir o console com o usuário root da conta guardado em cofre",
                false
            ],
            [
                "Publicar o console de cada conta em aplicativo web corporativo que autentica no diretório e injeta credenciais IAM salvas",
                false
            ]
        ]
    },
    {
        "statement": "Em uma consultoria, engenheiros juniores criam roles do IAM para projetos, mas a política de segurança proíbe que roles criadas por eles recebam permissões administrativas. O time quer permitir a criação sem revisar manualmente cada role. Qual mecanismo limita as permissões máximas de toda role criada por esse grupo?",
        "explanation": "A permissions boundary define o teto do que uma role pode chegar a ter, e a política do grupo pode exigir a boundary como condição para criar roles, atendendo sem revisão manual de cada uma. A SCP que nega iam:AttachRolePolicy para o grupo impede qualquer anexação, inclusive as legítimas, e empurra a revisão para auditoria posterior. Conceder apenas iam:CreateRole sem attach transfere o gargalo para o time sênior, a revisão manual que o enunciado exclui. O job noturno baseado em tag corrige depois de a permissão já ter sido usada, sem prevenir.",
        "topic": "IAM permissions boundaries",
        "domain": "Identity and Access Management",
        "options": [
            [
                "Exigir nas permissões do grupo que toda role criada receba uma permissions boundary que limita as permissões máximas",
                true
            ],
            [
                "Aplicar uma SCP na conta negando iam:AttachRolePolicy para o grupo de juniores e revisar as roles criadas em auditoria mensal",
                false
            ],
            [
                "Conceder ao grupo apenas iam:CreateRole sem iam:AttachRolePolicy e centralizar a anexação de políticas no time sênior",
                false
            ],
            [
                "Marcar as roles criadas por juniores com uma tag de ambiente e rodar job noturno que remove políticas fora do padrão",
                false
            ]
        ]
    },
    {
        "statement": "Uma operadora de saúde consolida dados de convênios de várias fontes em um lake no S3. A agência reguladora exige descoberta automática de dados pessoais antes de qualquer concessão de acesso, permissão por coluna para times distintos na mesma tabela e criptografia com chave administrada pelo time de segurança. Qual desenho atende?",
        "explanation": "O desenho correto cifra o bronze com CMK cuja key policy separa administração de uso, usa o Macie para classificar dados pessoais antes da concessão e governa o catálogo pelo Lake Formation com concessões por coluna. Expressões regulares em job do Glue não dão a descoberta gerenciada e views por time pulverizam o controle fora do catálogo. A CMK compartilhada com todos os times de dados desfaz a separação entre administrar e usar, e a cópia sanitizada multiplica dado sensível. Concessão apenas por tabela deixa o time errado ler a coluna regulada e a chave gerenciada pela AWS tira o controle exigido.",
        "topic": "AWS Lake Formation",
        "domain": "Data Protection",
        "options": [
            [
                "Bucket bronze com SSE-KMS sob CMK cuja key policy separa administração de uso, Macie classificando dados pessoais e concessões por coluna no Lake Formation",
                true
            ],
            [
                "Bucket bronze com SSE-S3, varredura de dados pessoais por job do Glue com expressões regulares do time e views no Athena por time sem acesso à coluna de matrícula",
                false
            ],
            [
                "Bucket bronze com CMK compartilhada com todos os times de dados, classificação manual de colunas em planilha e cópia sanitizada das tabelas para cada consumidor",
                false
            ],
            [
                "Concessões por tabela no Lake Formation, Macie restrito ao bucket de logs da plataforma e criptografia do lake com chave gerenciada pela AWS",
                false
            ]
        ]
    },
    {
        "statement": "Um bucket de evidências recebe milhões de uploads pequenos por dia, cada objeto cifrado com SSE-KMS usando customer managed key, e a fatura de chamadas do KMS cresce na proporção do throughput. O formato de um objeto por evento não pode mudar e o time não abre mão do controle, da rotação e da auditoria centralizada na CMK. Qual ação reduz a fatura mantendo o controle?",
        "explanation": "O S3 Bucket Keys mantém a mesma CMK e deriva data keys no nível do bucket, reduzindo as viagens ao KMS e a fatura por chamada sem perder controle, rotação e auditoria. Trocar para SSE-S3 elimina exatamente o controle de chave e o rastro por uso que o time exige. Consolidar arquivos alteraria o contrato de um objeto por evento. A CMK por aplicação multiplica mensalidade e administração sem reduzir o número de chamadas.",
        "topic": "S3 Bucket Keys",
        "domain": "Data Protection",
        "options": [
            [
                "Habilitar S3 Bucket Keys no bucket, derivando data keys no nível do bucket com a mesma CMK de hoje",
                true
            ],
            [
                "Trocar a criptografia do bucket para SSE-S3 com chave gerenciada pela AWS e encerrar a CMK atual",
                false
            ],
            [
                "Consolidar os uploads em arquivos maiores por janela de agregação antes de gravar no bucket de evidências",
                false
            ],
            [
                "Criar uma CMK dedicada por aplicação e distribuir as chaves entre os times para dividir as chamadas de API",
                false
            ]
        ]
    },
    {
        "statement": "Um serviço de reservas em contêineres ECS leu a senha do RDS no Secrets Manager apenas na inicialização da tarefa. A rotação executou com sucesso e o banco aceita a nova senha, mas horas depois parte das requisições falham com erro de autenticação. Qual correção resolve o problema de forma duradoura?",
        "explanation": "O sintoma clássico de rotação com cache infinito: a tarefa segue com a senha antiga até reiniciar, então instâncias antigas e novas convivem com valores diferentes. Buscar o valor próximo do uso com TTL curto e revalidar, tratando falha de autenticação com retry que refaz o fetch, resolve para as próximas rotações. Reiniciar as tarefas após cada rotação é paliativo operacional que volta a quebrar no ciclo seguinte. Aumentar o intervalo apenas espaça as quebras e desligar a rotação entrega segredo estático, abrindo mão do controle que motivou o Secrets Manager.",
        "topic": "AWS Secrets Manager",
        "domain": "Data Protection",
        "options": [
            [
                "Buscar o segredo próximo do uso com TTL curto e tratar falha de autenticação com retry que refaz o fetch",
                true
            ],
            [
                "Reiniciar todas as tarefas do serviço imediatamente após cada rotação e registrar o passo no runbook de mudança",
                false
            ],
            [
                "Aumentar o intervalo de rotação do segredo para 90 dias e monitorar a taxa de erro de autenticação do serviço",
                false
            ],
            [
                "Desligar a rotação automática e trocar a senha manualmente em janela de manutenção aprovada por mudança",
                false
            ]
        ]
    },
    {
        "statement": "Um banco digital cifra o RDS de produção com uma CMK e compartilha o snapshot diário com a conta de recuperação de desastre. Na conta de DR o restore falha com AccessDenied, embora o snapshot esteja visível e o operador tenha permissões completas. A exigência é restaurar mantendo criptografia com CMK. Qual ação resolve?",
        "explanation": "Snapshot cifrado com CMK não pode ser restaurado por outra conta usando a chave da conta de origem; a conta de DR precisa de uma cópia do snapshot cifrada com uma CMK que sua key policy permita usar, e o restore parte dessa cópia. Permissão de administrador do operador não muda o controle de chave, que é da key policy. Restaurar direto com a CMK de produção falha porque o compartilhamento do snapshot não inclui a chave. Desabilitar criptografia da origem viola a exigência de manter o dado cifrado com CMK.",
        "topic": "Amazon RDS",
        "domain": "Data Protection",
        "options": [
            [
                "Copiar o snapshot na conta de DR especificando uma CMK cuja key policy permita uso pela conta e restaurar da cópia",
                true
            ],
            [
                "Conceder permissões administrativas ao usuário que executa o restore na conta de DR e repetir a operação de restauração",
                false
            ],
            [
                "Restaurar diretamente o snapshot compartilhado usando a CMK da conta de produção, pois o compartilhamento inclui a chave",
                false
            ],
            [
                "Desabilitar a criptografia do snapshot de origem e cifrar a instância restaurada com chave gerenciada pela AWS",
                false
            ]
        ]
    },
    {
        "statement": "O compliance de uma casa de câmbio exige que os logs de auditoria exportados para o S3 fiquem imutáveis por 5 anos, protegidos inclusive contra o administrador da conta, e que toda tentativa de exclusão fique registrada. Qual configuração atende?",
        "explanation": "O Object Lock em modo compliance com retention aplicada no upload impede a exclusão por qualquer principal, inclusive administradores, pelo período de retenção, e o versionamento é pré-requisito do lock. O MFA delete protege contra exclusão acidental, mas não impede o administrador com os fatores e não impõe retenção por objeto. A política negando s3:DeleteObject é alterável pelo próprio administrador da conta. A CMK com dupla aprovação controla leitura e cifragem, não a imutabilidade do objeto.",
        "topic": "S3 Object Lock",
        "domain": "Data Protection",
        "options": [
            [
                "Bucket com versionamento e S3 Object Lock em modo compliance com retenção de 5 anos aplicada a cada objeto no upload",
                true
            ],
            [
                "Bucket com versionamento e MFA delete habilitados para a conta, sem retenção automática por objeto na configuração",
                false
            ],
            [
                "Bucket com política negando s3:DeleteObject para todos os principals exceto uma role de emergência auditada pela equipe",
                false
            ],
            [
                "Bucket com SSE-KMS de CMK cuja key policy exige aprovação de dois administradores para cada operação de leitura",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um incidente em que analistas leram a coluna de CPF de um lake compartilhado, a diretoria determinou que o acesso a dados pessoais seja concedido por coluna conforme o papel de cada time e que qualquer dado pessoal mal classificado nos buckets gere alerta centralizado. Quais duas medidas atendem? (Selecione DUAS opções.)",
        "explanation": "A concessão por coluna no Lake Formation dá ao papel certo exatamente as colunas certas, e os data filters no workgroup do Athena restringem as linhas por time, fechando o controle de acesso. A varredura contínua do Macie descobre dado pessoal mal classificado e o encaminhamento ao Security Hub centraliza o alerta. Cifrar a coluna e divulgar a política de uso da chave não impede quem tem a chave de ler. A conta dedicada com VPN não segmenta por coluna e a view materializada com revogação só para um time resolve o caso pontual sem descoberta contínua.",
        "topic": "Amazon Macie",
        "domain": "Data Protection",
        "options": [
            [
                "Conceder acesso por coluna no Lake Formation com data filters no workgroup do Athena limitando linhas por time",
                true
            ],
            [
                "Habilitar varredura contínua do Macie nos buckets do lake com findings encaminhados ao Security Hub",
                true
            ],
            [
                "Cifrar a coluna de CPF com uma CMK dedicada e publicar a política de uso da chave para todos os analistas do lake",
                false
            ],
            [
                "Mover o lake para uma conta dedicada e conceder acesso por VPN com MFA aos analistas aprovados pela diretoria",
                false
            ],
            [
                "Criar uma view materializada sem a coluna sensível e revogar das tabelas originais o acesso apenas do time envolvido",
                false
            ]
        ]
    },
    {
        "statement": "O GuardDuty de uma universidade gera findings de comportamento anômalo de IAM, mas um principal suspeito listou e baixou milhares de objetos de um bucket com dados de alunos sem disparar qualquer finding, embora o CloudTrail grave os data events do bucket. Qual é a causa mais provável?",
        "explanation": "A proteção de S3 do GuardDuty é uma fonte de dados própria, habilitada separadamente das demais, e desabilitada ela nem analisa os eventos de dados do bucket, independentemente de o CloudTrail gravá-los. A criptografia do bucket não interfere na análise de comportamento. O GuardDuty não exige bucket dedicado nem policy de leitura de trail, pois consome a telemetria de forma gerenciada. Não existe quarentena de findings por volume na conta que explique a ausência completa de achados.",
        "topic": "Amazon GuardDuty",
        "domain": "Detection",
        "options": [
            [
                "A proteção de S3 do GuardDuty está desabilitada nessa conta, pois é uma fonte de dados ativada em separado",
                true
            ],
            [
                "O GuardDuty só analisa data events de buckets cifrados com SSE-KMS, e o bucket dos alunos usa SSE-S3",
                false
            ],
            [
                "Os findings de S3 dependem de exportação do CloudTrail para um bucket dedicado com permissão de leitura pelo GuardDuty",
                false
            ],
            [
                "O limite de findings ativos da conta foi atingido e os novos achados de S3 ficaram retidos em quarentena",
                false
            ]
        ]
    },
    {
        "statement": "A auditoria de uma distribuidora precisa responder quem acessou determinado objeto de um bucket com dados de funcionários, e a trilha da organização grava apenas management events. Ativar data events de S3 em todos os buckets multiplicaria a fatura, porque alguns buckets recebem milhões de operações por dia. Qual configuração equilibra auditoria e custo?",
        "explanation": "Os data events de S3 são cobrados por evento, então a prática de custo é ligá-los apenas nos buckets com dado pessoal ou regulado, mantendo os management events no resto. Habilitar em todos os buckets entrega a auditoria com a fatura que o enunciado diz não poder pagar, e o particionamento no Athena não muda a cobrança da coleta. O server access logging é legado, exige bucket adicional e job de indexação próprio. Data events do Lambda não registram operações de objeto no S3.",
        "topic": "AWS CloudTrail",
        "domain": "Detection",
        "options": [
            [
                "Habilitar data events de S3 apenas nos buckets com dados pessoais ou regulados e manter management events nos demais",
                true
            ],
            [
                "Habilitar data events de S3 em todos os buckets da organização e exportar o trail para consulta no Athena com partições por dia",
                false
            ],
            [
                "Habilitar server access logging do S3 em todos os buckets e indexar os logs com um job do Glue semanal dedicado",
                false
            ],
            [
                "Habilitar data events do Lambda em todas as funções da conta e correlacionar com os management events do S3",
                false
            ]
        ]
    },
    {
        "statement": "Um grupo de varejo com 40 contas tem GuardDuty e Security Hub habilitados conta a conta, com findings revisados em consoles separados; incidentes já se perderam no ruído. A diretoria exigiu visão consolidada e administração única sem dobrar o custo de detecção. Qual abordagem atende?",
        "explanation": "A administração delegada designa a conta de segurança como administradora do Security Hub e do GuardDuty, agregando os findings de todas as contas membros em um único console com uma operação só. A cobrança continua por conta habilitada, que é o modelo de qualquer forma, então não há custo dobrado. O export para bucket com dashboards no QuickSight dá relatório, não console consolidado nem gerência de findings. Desligar as contas membros cria buracos de detecção, e o tópico SNS notifica sem substituir a visão consolidada.",
        "topic": "AWS Security Hub",
        "domain": "Detection",
        "options": [
            [
                "Designar a conta de segurança como administração delegada e agregar os findings das contas membros em um console central",
                true
            ],
            [
                "Exportar os findings de cada conta para um bucket central e construir dashboards no QuickSight atualizados por hora",
                false
            ],
            [
                "Habilitar o Security Hub apenas na conta de segurança e desligar o serviço nas contas membros para evitar cobrança duplicada",
                false
            ],
            [
                "Criar regras do EventBridge em cada conta encaminhando os findings para um tópico SNS da conta de segurança",
                false
            ]
        ]
    },
    {
        "statement": "O GuardDuty sinalizou uso suspeito das credenciais de uma role de automação, com milhares de chamadas de API em sequência. O time precisa reconstruir rapidamente a cadeia de eventos: quais ações, de quais endereços e em que ordem. Qual serviço acelera essa investigação?",
        "explanation": "O Amazon Detective ingere CloudTrail e VPC Flow Logs e apresenta a linha do tempo navegável por principal, com o grafo de quem acessou o quê, encurtando a reconstrução da cadeia. O Athena sobre o lake do trail exige escrever as queries a cada investigação e não mantém o grafo pronto. O Config com agregador mostra histórico de configuração de recursos, não a sequência de chamadas de API por credencial. O CloudWatch Logs Insights cobre logs de aplicação das funções, não a telemetria de segurança da role.",
        "topic": "Amazon Detective",
        "domain": "Detection",
        "options": [
            [
                "Amazon Detective, que correlaciona CloudTrail e VPC Flow Logs em linha do tempo por principal",
                true
            ],
            [
                "Amazon Athena sobre o lake do CloudTrail com queries escritas pela equipe a cada nova investigação",
                false
            ],
            [
                "AWS Config com agregador multi-account exibindo o histórico de configuração dos recursos envolvidos",
                false
            ],
            [
                "CloudWatch Logs Insights sobre os logs de execução das funções Lambda usadas pela automação",
                false
            ]
        ]
    },
    {
        "statement": "Um portal de recrutamento recebe currículos do público em um bucket S3. O time quer detectar comportamento anômalo de acesso a esse dado e analisar os arquivos enviados em busca de malware, com tudo gerenciado de forma centralizada na organização. Quais duas medidas atendem? (Selecione DUAS opções.)",
        "explanation": "A proteção de S3 do GuardDuty monitora o comportamento de acesso aos objetos e pode ser habilitada de uma vez pela administração delegada, e o GuardDuty Malware Protection for S3 examina os objetos recém-carregados nos buckets selecionados. Juntas cobrem acesso anômalo e conteúdo malicioso com gerência central. O Macie classifica dados pessoais, não detecta malware nem bloqueia arquivos. O Inspector avalia vulnerabilidades de infraestrutura, não objetos em buckets. As regras do Config apontam configuração fora do padrão, não comportamento nem conteúdo.",
        "topic": "Amazon GuardDuty",
        "domain": "Detection",
        "options": [
            [
                "Habilitar a proteção de S3 do GuardDuty pela administração delegada para toda a organização",
                true
            ],
            [
                "Habilitar o GuardDuty Malware Protection for S3 nos buckets que recebem upload público",
                true
            ],
            [
                "Habilitar o Amazon Macie nos buckets de currículos para bloquear os arquivos infectados no upload",
                false
            ],
            [
                "Habilitar o Amazon Inspector para examinar os objetos do bucket em intervalos de uma hora",
                false
            ],
            [
                "Habilitar regras do AWS Config para o S3 com notificação por e-mail ao time de segurança",
                false
            ]
        ]
    },
    {
        "statement": "O time de plataforma quer corrigir automaticamente findings do Security Hub que apontam security groups com entrada liberada para a internet em contas de workload. A correção deve ocorrer em minutos, sem intervenção humana, e deixar registro da ação executada. Qual implementação atende?",
        "explanation": "A regra do EventBridge captura o finding assim que chega e dispara a função Lambda que remove a regra ingress aberta e registra a ação, fechando o ciclo em minutos sem toque humano. O SNS com plantão depende de pessoa e quebra o requisito de tempo. A regra do Config com e-mail diário adiciona latência de um dia e remediação manual. A Step Functions com aprovação da gerência insere exatamente a intervenção humana que o enunciado exclui.",
        "topic": "Amazon EventBridge",
        "domain": "Incident Response",
        "options": [
            [
                "Regra do EventBridge para o finding com função Lambda que remove a regra ingress 0.0.0.0/0 e registra a ação",
                true
            ],
            [
                "Regra do EventBridge com destino em tópico SNS para o plantão executar o playbook de correção no horário comercial",
                false
            ],
            [
                "Regra do AWS Config com remediação manual disparada por relatório diário enviado por e-mail ao time de plataforma",
                false
            ],
            [
                "Máquina de estados do Step Functions com aprovação da gerência antes de qualquer alteração em security group",
                false
            ]
        ]
    },
    {
        "statement": "Um scanner acusou uma access key de produção de um usuário IAM em um repositório público, e o CloudTrail mostra chamadas da chave fora do padrão da empresa. O objetivo imediato é encerrar todo o acesso do atacante sem destruir evidências. Quais duas ações, executadas juntas, atendem ao objetivo imediato? (Selecione DUAS opções.)",
        "explanation": "Desabilitar a access key encerra as chamadas novas feitas com ela, e revogar as sessões ativas, com deny condicional por aws:TokenIssueTime, derruba os tokens STS já emitidos que continuariam válidos até expirar; juntas fechem as duas portas sem apagar nada do CloudTrail. Deletar a chave sem revogar sessões deixa os tokens temporários do atacante vivos por horas. Remover o commit do repositório não revoga nada, pois o histórico retém o valor e a chave segue ativa. Rotacionar e atualizar pipelines cuida da continuidade do negócio, não do acesso do atacante.",
        "topic": "AWS IAM",
        "domain": "Incident Response",
        "options": [
            [
                "Desabilitar imediatamente a access key exposta no IAM para interromper as chamadas novas feitas com ela",
                true
            ],
            [
                "Revogar as sessões ativas emitidas com a chave, negando por condição aws:TokenIssueTime na política do usuário",
                true
            ],
            [
                "Deletar a access key no mesmo minuto do alerta e aguardar a propagação do IAM para encerrar as conexões existentes do atacante",
                false
            ],
            [
                "Remover a chave do repositório com force push no histórico e manter a chave ativa sob monitoramento por alarme de uso",
                false
            ],
            [
                "Rotacionar a chave para um novo valor, atualizar as pipelines que a usam e só depois investigar o comportamento no CloudTrail",
                false
            ]
        ]
    },
    {
        "statement": "O GuardDuty sinalizou uma instância EC2 de produção exfiltrando dados por conexões de saída incomuns. O time precisa conter o incidente preservando as evidências para a perícia. Quais duas ações atendem? (Selecione DUAS opções.)",
        "explanation": "Trocar o security group por um que bloqueia todo o tráfego corta a exfiltração mantendo a instância ligada, e o snapshot dos volumes com cadeia de custódia preserva o estado do disco para a perícia. Terminar a instância destrói a memória volátil e o estado vivo, e o Auto Scaling substitui a evidência por uma instância limpa. Desligar pelo console perde a memória e adiar a análise compromete a cadeia de custódia. A AMI não captura memória e terminar a original após criá-la destrói a evidência de execução.",
        "topic": "Amazon EC2",
        "domain": "Incident Response",
        "options": [
            [
                "Trocar o security group da instância por um que bloqueia todo o tráfego, mantendo a instância ligada para análise",
                true
            ],
            [
                "Criar snapshots dos volumes EBS etiquetados com a cadeia de custódia antes de qualquer procedimento de limpeza",
                true
            ],
            [
                "Terminar a instância imediatamente para interromper a exfiltração e deixar o Auto Scaling subir a instância substituta",
                false
            ],
            [
                "Desligar a instância pelo console para congelar o estado da máquina e retomar a análise perícial na semana seguinte",
                false
            ],
            [
                "Criar uma AMI da instância para preservação do estado e terminar a original para liberar o recurso de produção",
                false
            ]
        ]
    },
    {
        "statement": "Uma holding monta o ambiente AWS com uma conta por subsidiária e quer guardrails preventivos e detectivos aplicados a toda conta nova desde o primeiro dia, conta dedicada para logs imutáveis e acesso humano centralizado. Qual abordagem fornece essa base?",
        "explanation": "O Control Tower monta a landing zone com OUs por ambiente, guardrails preventivos que são SCPs e detectivos que são regras do Config, conta de log archive e acesso humano pelo IAM Identity Center, tudo herdado por conta nova na OU. Contas manuais com trail local e políticas replicadas dependem de disciplina e atrasam o guardrail até a revisão. A conta única com VPCs separadas nem permite SCP, que é recurso de organização. A Organizations com SCPs básicas e bucket na conta de gerenciamento deixa de fora os guardrails detectivos e a conta de logs dedicada.",
        "topic": "AWS Control Tower",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Control Tower com OUs por ambiente, guardrails preventivos e detectivos, conta de log archive e IAM Identity Center para o acesso humano",
                true
            ],
            [
                "Contas criadas manualmente por subsidiária, cada uma com trail local próprio e políticas IAM de negação replicadas pela equipe de segurança",
                false
            ],
            [
                "Conta única com VPCs separadas por subsidiária e políticas de boundary locais aplicadas a cada usuário da conta",
                false
            ],
            [
                "Organizations com SCPs básicas na raiz e um bucket de logs na conta de gerenciamento, sem contas dedicadas nem guardrails detectivos",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança grava a auditoria em um trail da organização em um bucket da conta de logs. Administradores das contas membras têm privilégios altos nas próprias contas e não podem ter como interromper a gravação das trilhas de auditoria, nem a da organização nem as locais. Qual medida garante essa proteção?",
        "explanation": "A SCP negando cloudtrail:StopLogging e cloudtrail:DeleteTrail nas contas membras tira dos administradores, por mais privilégio que tenham no IAM, o poder de parar qualquer trilha, e o deny da SCP prevalece sobre qualquer allow. Remover as permissões de CloudTrail das políticas IAM é reversível pelo próprio administrador da conta. O alarme que notifica detecta a parada depois de acontecida e não a impede. O MFA delete protege o bucket de logs contra exclusão de objetos, não a trilha contra ser desligada na conta de origem.",
        "topic": "AWS Organizations",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "Aplicar uma SCP negando cloudtrail:StopLogging e cloudtrail:DeleteTrail às contas membras, com o trail gerenciado pela conta de gerenciamento",
                true
            ],
            [
                "Remover as ações de CloudTrail das políticas IAM dos administradores de cada conta membra e auditar mensalmente todas as alterações de política",
                false
            ],
            [
                "Criar um alarme do CloudWatch para o evento StopLogging que notifica o time de segurança em minutos para reversão",
                false
            ],
            [
                "Habilitar MFA delete no bucket de logs e restringir o console do CloudTrail nas contas pelo IAM Identity Center",
                false
            ]
        ]
    },
    {
        "statement": "Uma empresa de energia estrutura o ambiente multi-account com quatro exigências: workloads apenas em regiões aprovadas, auditoria central desde a primeira conta, acesso humano federado sem usuários IAM de longa duração e detecção habilitada de forma uniforme em toda conta nova. Quais três práticas formam essa base? (Selecione TRÊS opções.)",
        "explanation": "A SCP na raiz nega ações fora das regiões aprovadas para toda conta nova automaticamente; o trail da organização centraliza a auditoria na conta de logs desde o primeiro dia; e a administração delegada do GuardDuty habilita a detecção de forma uniforme na organização. Os usuários IAM com chaves de longa duração ferem a exigência de federação e sessão curta. Os data events de S3 e DynamoDB em todas as contas geram fatura por evento sem ser requisito da base, e o console por conta é o pulverização de operação que a centralização elimina.",
        "topic": "AWS Organizations",
        "domain": "Security Foundations and Governance",
        "options": [
            [
                "SCP na raiz da organização negando as ações fora das regiões aprovadas pela empresa",
                true
            ],
            [
                "Trail da organização gravando os eventos de auditoria em uma conta de logs dedicada",
                true
            ],
            [
                "Administração delegada do GuardDuty habilitando a detecção em toda conta da organização",
                true
            ],
            [
                "Usuários IAM com chaves de longa duração criados em cada conta para o plantão de operação",
                false
            ],
            [
                "CloudTrail com data events de S3 e DynamoDB ativados por padrão em todas as contas da organização",
                false
            ]
        ]
    }
];
