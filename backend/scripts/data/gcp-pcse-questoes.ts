// Banco de questões do simulado Google Cloud Professional Cloud Security Engineer. Regras do banco: distratores da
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
        "statement": "Uma operadora de telefonia criou o Cloud Identity para governar o acesso ao Google Cloud e não usa Google Workspace. O diretor de segurança exige que apenas dispositivos aprovados, com senha de tela e criptografia, façam login nas contas do domínio, restringindo os dispositivos pessoais dos funcionários. Qual edição do Cloud Identity entrega esse controle contextual sobre dispositivos?",
        "explanation": "O endpoint management avançado, as políticas de segurança de dispositivo e o acesso contextual são recursos da edição Premium do Cloud Identity. A edição Free já cobre o diretório, o controle de acesso e o endpoint management fundamental, mas não impõe políticas avançadas de dispositivo no login do domínio. O Google Workspace seria o caminho para e-mail corporativo, o que o cenário não pede, e o Identity-Aware Proxy protege aplicações publicadas, não o login das contas do diretório.",
        "topic": "Cloud Identity",
        "domain": "Configuring access",
        "options": [
            [
                "A edição Premium, com endpoint management avançado e acesso contextual",
                true
            ],
            [
                "A edição Free, que já inclui políticas avançadas de segurança de dispositivo",
                false
            ],
            [
                "O Google Workspace Business Plus, que traz o endpoint management com o e-mail",
                false
            ],
            [
                "O Identity-Aware Proxy habilitado na organização para o login das contas",
                false
            ]
        ]
    },
    {
        "statement": "Uma fintech de pagamentos criou a organização ligada ao domínio do Cloud Identity. Na revisão da política IAM, o time de segurança descobriu bindings que concedem papéis a contas gmail.com de consultores, e a diretoria proibiu novas concessões a identidades fora dos domínios da empresa. Qual medida impede novas concessões em toda a hierarquia?",
        "explanation": "A org policy iam.allowedPolicyMemberDomains restringe quais organizações, identificadas pelo customer ID, podem aparecer como membros de políticas IAM nos recursos abaixo do ponto de aplicação. A política é preventiva: os bindings existentes continuam válidos e precisam de revogação manual. Uma deny policy nega o uso de permissões por principals, mas não impede que alguém adicione um membro externo em um binding, e trocar papéis básicos por predefinidos muda o tamanho da permissão, não quem pode recebê-la.",
        "topic": "Organization policies",
        "domain": "Configuring access",
        "options": [
            [
                "Aplicar a org policy iam.allowedPolicyMemberDomains com os IDs dos domínios",
                true
            ],
            [
                "Revogar manualmente os bindings das contas gmail em cada projeto da fintech",
                false
            ],
            [
                "Criar uma deny policy que nega a concessão de papéis para principals externos",
                false
            ],
            [
                "Substituir os papéis básicos por papéis predefinidos em toda a organização",
                false
            ]
        ]
    },
    {
        "statement": "Um grupo de varejo tem o domínio principal grupovarejo.com.br no Cloud Identity e comprou uma rede menor cujo domínio redesmenores.com.br também tem conta Google própria. A TI quer que administradores encontrem, no mesmo catálogo de diretório, usuários e grupos das duas empresas para conceder papéis no Google Cloud e montar grupos mistos. O que fazer com o domínio da rede adquirida?",
        "explanation": "Adicionar o domínio adquirido como domínio adicional na mesma conta coloca os usuários dos dois domínios em um catálogo comum, com grupos compartilhados entre eles, tudo dentro da mesma organização. Criar uma segunda organização fragmenta a hierarquia de políticas e faturamento. O GCDS sincroniza de um LDAP ou Active Directory para o diretório, ele não replica identidades entre dois domínios Google, e um workforce pool federa identidades de um IdP externo sem criar objetos no catálogo.",
        "topic": "Cloud Identity",
        "domain": "Configuring access",
        "options": [
            [
                "Adicionar o domínio da rede adquirida como adicional na conta do grupo",
                true
            ],
            [
                "Criar uma segunda organização do Google Cloud somente para a rede adquirida",
                false
            ],
            [
                "Configurar o GCDS para replicar os usuários entre os dois domínios",
                false
            ],
            [
                "Criar um workforce identity pool para os usuários do domínio adquirido",
                false
            ]
        ]
    },
    {
        "statement": "Uma marketplace B2B usa SSO com SAML 2.0 no provedor Okta para o domínio da matriz. O suporte relata que parceiros com endereço no subdomínio parceiros.empresa.com.br caem na página de senha do Google em vez de serem redirecionados ao Okta. Quais dois ajustes direcionam esse público ao IdP correto? (Selecione DUAS opções.)",
        "explanation": "Os perfis de SSO valem para os domínios aos quais são atribuídos, e subdomínios precisam estar cobertos por um perfil, o próprio da matriz ou um perfil específico. Com a URL de início do SSO recebendo o endereço completo no parâmetro login hint, o Google identifica o domínio do usuário e o encaminha ao IdP certo. O GCDS move identidades, não configuração de autenticação, criar uma segunda conta do Cloud Identity divide a governança do diretório e trocar SAML por OIDC no Okta não muda o escopo de domínio do perfil.",
        "topic": "SSO com SAML",
        "domain": "Configuring access",
        "options": [
            [
                "Adicionar o subdomínio ao perfil de SSO, que hoje cobre só o domínio da matriz",
                true
            ],
            [
                "Assinar a URL de início do SSO com o endereço completo no parâmetro login hint",
                true
            ],
            [
                "Sincronizar as contas do subdomínio pelo GCDS com regras de mapeamento separadas",
                false
            ],
            [
                "Criar uma segunda conta do Cloud Identity só para o domínio do subdomínio",
                false
            ],
            [
                "Trocar o protocolo do perfil de SSO de SAML para OIDC no provedor Okta",
                false
            ]
        ]
    },
    {
        "statement": "A conta super admin de uma instituição financeira segue o modelo break glass: guardada sem uso diário e com 2SV por security key. Na revisão trimestral, o time percebeu que a conta não tem telefone nem e-mail de recuperação, e a política interna proíbe dados pessoais nesse vínculo. O risco é não conseguir retomar a conta se as chaves forem perdidas. Como resolver o impasse?",
        "explanation": "O Google exige opções de recuperação para devolver uma conta, e elas podem pertencer à área de TI, como um e-mail de grupo monitorado e um telefone custodiado, sem envolver dados pessoais. Sem recuperação configurada, o suporte do Google não restaura o acesso apenas por solicitação, e perder as security keys significaria perder o controle do diretório. Criar uma segunda super admin para contingência amplia a superfície mais sensível do domínio, e desativar a 2SV dessa conta é inaceitável justamente no ativo mais crítico.",
        "topic": "Proteção do super admin",
        "domain": "Configuring access",
        "options": [
            [
                "Cadastrar e-mail e telefone de recuperação controlados pela área de TI em cofre",
                true
            ],
            [
                "Abrir um caso no suporte do Google e pedir a restauração sem verificação nenhuma",
                false
            ],
            [
                "Manter a conta sem recuperação e criar uma segunda super admin como reserva",
                false
            ],
            [
                "Desativar a 2SV da conta de emergência para garantir que o login nunca trave",
                false
            ]
        ]
    },
    {
        "statement": "Uma rede de materiais de construção sincroniza o Active Directory com o Cloud Identity pelo GCDS. Depois da última rodada, contas de prestadores da OU Terceiros apareceram no diretório e uma delas recebeu, por engano, papel em um projeto. A TI quer que a sincronização seguinte remova essas contas do diretório sem tocar nos funcionários. Qual recurso do GCDS resolve?",
        "explanation": "O GCDS aplica filtros que definem quais objetos entram na sincronização, e excluir a OU Terceiros faz com que as contas de lá deixem de corresponder e sejam removidas na rodada seguinte, conforme a política de exclusão configurada. Uma regra de mapeamento apenas traduz atributos LDAP para campos Google, não filtra população. Suspender manualmente cada conta no Admin console é desfeito pela sincronização seguinte e não escala, e reduzir a frequência da sincronização não muda quem é sincronizado.",
        "topic": "GCDS",
        "domain": "Configuring access",
        "options": [
            [
                "Um filtro que exclui a OU Terceiros na sincronização configurada no GCDS",
                true
            ],
            [
                "Uma regra de mapeamento que renomeia as contas de terceiros no diretório",
                false
            ],
            [
                "Suspensão manual de cada conta de prestador direto no Admin console",
                false
            ],
            [
                "Redução da frequência da sincronização para uma rodada por semana",
                false
            ]
        ]
    },
    {
        "statement": "Uma consultoria adotou a Workforce Identity Federation com o Microsoft Entra ID para todo o acesso ao Google Cloud, sem espelhar usuários no diretório. Ao gerenciar o workforce pool no console, a equipe vê um aviso pedindo contatos das categorias Legal e Suspension, porque os usuários federados não têm caixa de entrada corporativa do Google. Como atender ao aviso?",
        "explanation": "Usuários federados não têm conta no diretório, então o Google os contata por Essential Contacts, que deve ser configurado com as categorias pedidas, como Legal e Suspension. Criar contas espelhadas no Cloud Identity só para receber avisos reintroduz a duplicação de identidade que a federação elimina. O detailed audit logging registra atributos do IdP nos logs, não resolve notificação, e não existe flag de pool interno que supra a ausência desses contatos.",
        "topic": "Workforce Identity Federation",
        "domain": "Configuring access",
        "options": [
            [
                "Configurar Essential Contacts com as categorias pedidas na organização",
                true
            ],
            [
                "Criar contas espelhadas no Cloud Identity apenas para receber os avisos",
                false
            ],
            [
                "Desativar o detailed audit logging do provedor do workforce pool",
                false
            ],
            [
                "Marcar o workforce pool como interno para suprimir notificações do Google",
                false
            ]
        ]
    },
    {
        "statement": "Uma produtora de jogos usa o GitHub Actions como provedor OIDC de um workload identity pool para publicar builds no Artifact Registry. O time de segurança notou que qualquer cliente do GitHub emite tokens com o mesmo issuer URL do provedor. Quais dois controles garantem que apenas workflows da organização da produtora obtenham credenciais do Google? (Selecione DUAS opções.)",
        "explanation": "Como o issuer URL identifica o GitHub inteiro, uma attribute condition no provedor, avaliando o atributo da organização presente no token, restringe a troca aos workflows da produtora e evita o confused deputy. O segundo controle é não dar papel ao pool: os papéis ficam apenas na conta de serviço dedicada que o workflow personifica, limitando o raio de qualquer token emitido. IAM Conditions no Artifact Registry filtram repositórios depois da autenticação, access level por IP não se aplica à troca de tokens no STS e assinar tokens com chave do KMS não é verificado pelo Google.",
        "topic": "Workload Identity Federation",
        "domain": "Configuring access",
        "options": [
            [
                "Uma attribute condition exigindo a organização da produtora nos atributos",
                true
            ],
            [
                "Conceder papéis apenas à conta de serviço personificada, nunca ao pool",
                true
            ],
            [
                "IAM Conditions no Artifact Registry filtrando repositórios por nome do artifact",
                false
            ],
            [
                "Uma access level exigindo IP fixo dos runners no Access Context Manager",
                false
            ],
            [
                "Assinatura dos tokens do GitHub com uma chave do Cloud KMS antes da troca",
                false
            ]
        ]
    },
    {
        "statement": "Um banco roda o core no data center próprio e quer que a aplicação leia objetos de um bucket do Cloud Storage sem nenhuma credencial do Google gravada em disco. O workload identity pool e o provedor OIDC para o IdP interno já existem, e a primeira autenticação da máquina é validada pelo próprio IdP. Quais dois elementos completam o desenho? (Selecione DUAS opções.)",
        "explanation": "A aplicação obtém no IdP interno um token ligado à identidade da máquina e o apresenta ao Security Token Service, que valida o token contra o provedor e devolve um token de acesso do Google de curta duração, seguindo a troca de credenciais do OAuth 2.0 Token Exchange. Nenhuma chave de longa vida é criada ou armazenada. Distribuir uma chave JSON pelo cofre devolve o segredo estático que o cenário proíbe, o agente do BeyondCorp Enterprise não é fonte de credencial para o STS e a VPN endereça conectividade privada, não autenticação da workload.",
        "topic": "Workload Identity Federation",
        "domain": "Configuring access",
        "options": [
            [
                "A aplicação apresenta o token do IdP interno, obtido com a identidade da máquina",
                true
            ],
            [
                "O Security Token Service troca o token externo por um de acesso de curta duração",
                true
            ],
            [
                "Uma chave JSON da conta de serviço é distribuída pelo cofre do data center próprio",
                false
            ],
            [
                "Um agente do BeyondCorp Enterprise é instalado na máquina para autenticar",
                false
            ],
            [
                "A VPN entre o data center e a plataforma é promovida a rota padrão de todo o projeto",
                false
            ]
        ]
    },
    {
        "statement": "Uma distribuidora sofreu uma onda de phishing que clonava a página de login e capturava senhas e códigos SMS digitados na página falsa. O CISO quer obrigar todo administrador do domínio a usar um segundo fator resistente a phishing e bloquear o login de quem não o tiver configurado. Qual implantação atende?",
        "explanation": "A 2SV com security keys usa FIDO, que autentica o domínio de origem e não entrega o fator a uma página clone, e a imposição pode ser aplicada à unidade organizacional dos administradores com um período de inscrição. TOTP e SMS continuam sendo códigos que o usuário digita, exatamente o que o phishing capturou. Convidar para aderir deixa o acesso a critério de cada pessoa, e reduzir o tempo de sessão não impede o roubo de credenciais no login.",
        "topic": "Autenticação 2SV",
        "domain": "Configuring access",
        "options": [
            [
                "Aplicar 2SV obrigatória com security keys para a unidade dos administradores",
                true
            ],
            [
                "Exigir códigos TOTP de aplicativo para todo o domínio e manter SMS como alternativa",
                false
            ],
            [
                "Ativar a verificação em duas etapas apenas para quem aceitar o convite",
                false
            ],
            [
                "Reduzir o tempo de sessão do Admin console para no máximo uma hora",
                false
            ]
        ]
    },
    {
        "statement": "Um banco de investimento publicou um app interno no Google Workspace Marketplace para os próprios analistas autorizarem o acesso a dados de cotações. O app está em modo de teste e somente as contas de testador conseguem vê-lo; o restante do domínio recebe a mensagem de app não disponível. Como liberar o app para todos os funcionários sem passar por verificação externa do Google?",
        "explanation": "Apps marcados como internos ficam disponíveis para todos os usuários da própria organização sem processo de verificação, que é o caminho correto para ferramenta de uso doméstico. Publicar como externo submeteria o app à verificação que o cenário quer evitar. Adicionar testadores serve para a fase de teste e tem limite de contas muito menor que o domínio, e a sensibilidade dos escopos não altera a disponibilidade do app no Marketplace.",
        "topic": "OAuth e consentimento",
        "domain": "Configuring access",
        "options": [
            [
                "Publicar o app como interno, visível apenas para os usuários da organização",
                true
            ],
            [
                "Publicar o app como externo e submetê-lo à verificação de terceiros do Google",
                false
            ],
            [
                "Adicionar todos os funcionários como contas de testador no projeto do app",
                false
            ],
            [
                "Trocar os escopos do app por escopos sensíveis homologados pelo Google",
                false
            ]
        ]
    },
    {
        "statement": "Uma operadora de saúde descobriu que um app OAuth de terceiros, aprovado pelos próprios usuários, mantém refresh tokens que continuam válidos mesmo depois do desligamento dos funcionários. A diretoria quer conter o vazamento de dados corporativos via contas externas. Quais duas ações o Admin console oferece para esse cenário? (Selecione DUAS opções.)",
        "explanation": "O controle de apps de terceiros permite limitar ou bloquear o app em questão e revogar os tokens já emitidos, cortando o acesso existente e não apenas novos consentimentos. A política de expiração de refresh tokens define por quanto tempo um token emitido para o domínio permanece válido, criando um teto para concessões aprovadas pelos usuários. Exigir 2SV protege o login, não o consentimento OAuth, desativar o GCDS não interfere em tokens de apps e o IdP SAML não é o canal por onde o consentimento flui.",
        "topic": "OAuth e consentimento",
        "domain": "Configuring access",
        "options": [
            [
                "Limitar o app terceiro na lista de apps do Admin console e revogar os tokens atuais",
                true
            ],
            [
                "Definir uma expiração para os refresh tokens emitidos para contas do domínio",
                true
            ],
            [
                "Exigir 2SV com security key para todo o domínio durante a investigação",
                false
            ],
            [
                "Desativar a sincronização do GCDS até o fim da apuração interna",
                false
            ],
            [
                "Bloquear o IdP SAML no firewall de saída da rede para cortar o fluxo de consentimento",
                false
            ]
        ]
    },
    {
        "statement": "Um e-commerce está criando a organização do Google Cloud e o arquiteto quer evitar, desde o primeiro projeto, que novas contas de serviço padrão, como a do Compute Engine, recebam automaticamente o papel Editor no projeto. Qual medida aplica esse comportamento a todos os projetos futuros da organização?",
        "explanation": "A org policy iam.automaticIamGrantsForDefaultServiceAccounts desativa a concessão automática de papéis às contas de serviço padrão criadas depois da aplicação, cobrindo toda a hierarquia a partir do nó raiz. Agendar um job de revogação é reativo e deixa janela de exposição entre a criação do projeto e a madrugada seguinte. Uma deny policy nega o uso de permissões por principals, não o comportamento de concessão automática na criação, e desativar a API do Compute Engine inviabiliza o serviço que o time quer usar.",
        "topic": "Contas de serviço padrão",
        "domain": "Configuring access",
        "options": [
            [
                "Habilitar a org policy iam.automaticIamGrantsForDefaultServiceAccounts na organização",
                true
            ],
            [
                "Agendar um job noturno que revoga o papel Editor das contas padrão em todos os projetos",
                false
            ],
            [
                "Anexar uma deny policy que nega o papel Editor em cada projeto novo",
                false
            ],
            [
                "Desativar a API do Compute Engine em todos os projetos criados no futuro",
                false
            ]
        ]
    },
    {
        "statement": "Uma seguradora externalizou a gestão de chaves para o time de criptografia, dono das contas de serviço de pagamentos, que não deve receber papéis administrativos nos projetos. O time precisa registrar uma chave RSA cujo par foi gerado no HSM da empresa, de modo que o material privado nunca passe pelo Google. Qual caminho registra essa chave para autenticação da conta?",
        "explanation": "O comando de upload de chaves registra apenas a parte pública de um par gerado fora do Google, e a conta passa a aceitar assinatura feita com a privada custodiada no HSM. Conceder serviceAccountKeyAdmin permitiria criar chaves gerenciadas pelo Google, cujo par é gerado pelo Google e cuja privada pode ser baixada, o oposto da exigência. Criar a chave pelo console entrega o JSON com o material privado, e o Certificate Authority Service emite certificados para outras finalidades, não para autenticar contas de serviço.",
        "topic": "Chaves de conta de serviço",
        "domain": "Configuring access",
        "options": [
            [
                "Exportar apenas a chave pública e registrá-la com gcloud iam service-keys upload",
                true
            ],
            [
                "Pedir ao time de plataforma o papel serviceAccountKeyAdmin em todo o projeto de pagamentos",
                false
            ],
            [
                "Criar a chave pelo console e baixar o JSON para custodiar no HSM da empresa",
                false
            ],
            [
                "Emitir um certificado no Certificate Authority Service e anexar à conta",
                false
            ]
        ]
    },
    {
        "statement": "Um portal de notícias foi notificado pelo Security Command Center: o Event Threat Detection encontrou uma chave de conta de serviço exposta em um repositório público, e a chave concede permissão de gravação em um bucket de dados. Qual resposta imediata segue a ordem correta de contenção?",
        "explanation": "A contenção começa por tornar a chave inutilizável, apagando-a da conta de serviço, e continua eliminando o padrão que a expôs, migrando a carga para credencial de curta duração. Criar outra chave de longa vida e atualizar a variável secreta perpetua o mesmo risco no mesmo repositório. Renomear o bucket e recriar a conta não revoga o material comprometido em si, e invalidar chave não é serviço que o suporte executa à distância, a ação é do dono da conta.",
        "topic": "Chaves de conta de serviço",
        "domain": "Configuring access",
        "options": [
            [
                "Revogar a chave comprometida, apagá-la e migrar a carga para credencial de curta duração",
                true
            ],
            [
                "Criar outra chave de longa vida e trocar a variável de ambiente secreta do pipeline no repositório",
                false
            ],
            [
                "Renomear o bucket exposto e recriar a conta de serviço do zero",
                false
            ],
            [
                "Abrir um caso no suporte do Google para invalidar a chave à distância",
                false
            ]
        ]
    },
    {
        "statement": "Uma fintech de liquidação mantém o serviço de assinatura em um data center regulado e precisa assinar JWTs com a identidade de uma conta de serviço, mas o compliance proíbe o material da chave privada de sair do Google Cloud. Hoje o time baixa a chave JSON para assinar localmente. Qual alternativa mantém a assinatura sem entregar a chave?",
        "explanation": "A API do IAM assina blobs e JWTs com as chaves gerenciadas do Google que pertencem à conta de serviço, de modo que a aplicação chama signJwt e recebe a assinatura sem nunca ver a chave. Guardar a chave JSON em um HSM local pressupõe que ela saiu do Google, o que a regra veta. O Cloud KMS assina com chaves próprias do KMS, que não são a identidade da conta de serviço, e repassar a chave a um Cloud Run por variável de ambiente apenas muda o lugar onde o segredo reside.",
        "topic": "Chaves de conta de serviço",
        "domain": "Configuring access",
        "options": [
            [
                "Chamar a API IAM signJwt, que assina com as chaves gerenciadas da conta",
                true
            ],
            [
                "Guardar a chave JSON em um HSM local e assinar os JWTs dentro dele",
                false
            ],
            [
                "Usar o Cloud KMS para assinar os JWTs com uma chave importada da conta de serviço",
                false
            ],
            [
                "Delegar a um Cloud Run que recebe a chave por variável de ambiente",
                false
            ]
        ]
    },
    {
        "statement": "Uma instituição de pagamento recebeu do auditor o prazo de três meses para eliminar todas as chaves JSON de longa vida das contas de serviço. As cargas rodam em GKE, no Cloud Run e em um data center parceiro. Quais três práticas, combinadas, sustentam essa meta? (Selecione TRÊS opções.)",
        "explanation": "No GKE, a Workload Identity Federation liga cada Kubernetes Service Account a uma conta do Google sem chave, e no data center parceiro a federação troca a credencial do IdP local por token curto do STS. A org policy de desativação de criação de chaves impede o retrocesso, bloqueando novas chaves user-managed na hierarquia. O cofre com rotação apenas guarda melhor o segredo de longa vida em vez de eliminá-lo, e conceder papel Editor às contas amplia privilégios sem mudar o tipo de credencial.",
        "topic": "Chaves de conta de serviço",
        "domain": "Configuring access",
        "options": [
            [
                "Migrar as cargas do GKE para a Workload Identity Federation com contas por workload",
                true
            ],
            [
                "Trocar as chaves das cargas externas por credenciais federadas do IdP do parceiro",
                true
            ],
            [
                "Habilitar a org policy iam.disableServiceAccountKeyCreation em toda a organização",
                true
            ],
            [
                "Centralizar todas as chaves de longa vida em um cofre corporativo com rotação trimestral automatizada",
                false
            ],
            [
                "Conceder o papel Editor às contas de serviço para reduzir a quantidade de chaves",
                false
            ]
        ]
    },
    {
        "statement": "Uma software house tem um pipeline no Cloud Build que publica revisões no Cloud Run. A revisão precisa rodar com a identidade da conta pagamentos-sa, e o pipeline só deve conseguir anexar essa conta na publicação e gerar tokens em nome dela, sem poder usá-la em outros recursos. Qual conjunto de papéis concedidos ao pipeline, apenas nessa conta, atende o recorte?",
        "explanation": "O papel de Service Account User autoriza anexar a conta como identidade de execução no deploy, e o de Service Account Token Creator autoriza gerar tokens de curta duração em nome dela, os dois exatamente no escopo pedido. O Key Admin permitiria criar chaves, reintroduzindo credencial de longa vida. O Service Account Admin administra o ciclo de vida da conta, como renomear e desabilitar, e o papel básico Editor no projeto excede em muito o princípio do menor privilégio exigido.",
        "topic": "Papéis de conta de serviço",
        "domain": "Configuring access",
        "options": [
            [
                "Service Account User para rodar como a conta e Token Creator para os tokens",
                true
            ],
            [
                "Service Account Key Admin para o pipeline emitir chaves quando precisar",
                false
            ],
            [
                "Service Account Admin no projeto para o pipeline gerenciar a conta durante o deploy",
                false
            ],
            [
                "Papel básico Editor no projeto para cobrir o build e a publicação",
                false
            ]
        ]
    },
    {
        "statement": "Uma indústria química usou o Service Account Open Tool para levantar riscos de movimento lateral e o relatório apontou um principal com privilégio inesperado sobre a conta reactor-sa. Antes de revogar, o time quer confirmar quem concedeu essa vinculação e quando ela foi criada. Qual fonte responde com precisão?",
        "explanation": "Toda alteração de política IAM gera uma entrada SetIAMPolicy nos Cloud Audit Logs, com autor, carimbo de tempo e o conteúdo do binding, o que reconstrói a história da concessão. O Policy Troubleshooter explica o acesso vigente de um principal, não quem concedeu, e o IAM Recommender sugere redução de papéis sem histórico. O Activity Analyzer mostra o último uso de contas e chaves, que é outra pergunta.",
        "topic": "Auditoria de IAM",
        "domain": "Configuring access",
        "options": [
            [
                "O Cloud Audit Logs filtrado pelas entradas SetIAMPolicy do projeto",
                true
            ],
            [
                "O Policy Troubleshooter com o e-mail do principal e a permissão exigida",
                false
            ],
            [
                "O IAM Recommender no painel de recomendações da conta de serviço",
                false
            ],
            [
                "O Activity Analyzer do Policy Intelligence na visão de contas",
                false
            ]
        ]
    },
    {
        "statement": "Uma companhia aérea quer identificar, na frota inteira de projetos, contas de serviço de um projeto que podem personificar contas de serviço em outro projeto, caminho já explorado em ataques divulgados. Qual recurso do Policy Intelligence gera esse levantamento automaticamente e o conecta a correções?",
        "explanation": "Os lateral movement insights identificam papéis que permitem a uma conta de serviço personificar contas em outros projetos e vêm vinculados a role recommendations que sugerem a remediação. Os service account insights tratam de contas sem uso, o Policy Analyzer responde consultas pontuais de quem tem acesso a um recurso e o Policy Simulator prevê o efeito de mudanças antes de aplicá-las, sem gerar esse inventário de forma contínua.",
        "topic": "Policy Intelligence",
        "domain": "Configuring access",
        "options": [
            [
                "Lateral movement insights, que apontam papéis de personificação entre projetos",
                true
            ],
            [
                "Service account insights, que listam as contas de serviço sem uso nos últimos 90 dias",
                false
            ],
            [
                "Policy Analyzer, que responde quem tem acesso a cada recurso na consulta pontual",
                false
            ],
            [
                "Policy Simulator, que prevê o efeito de mudanças na política IAM",
                false
            ]
        ]
    },
    {
        "statement": "Um laboratório de análises clínicas precisa provar ao auditor que nenhum recurso do Google Cloud é compartilhado com identidades de fora da organização, e quer que qualquer compartilhamento externo novo seja sinalizado de forma contínua, não apenas na véspera da auditoria anual. Qual serviço atende?",
        "explanation": "O IAM Access Analyzer avalia as políticas e gera findings sempre que um recurso é compartilhado com um principal externo à zona de confiança, oferecendo o monitoramento contínuo que o auditor pediu. O Policy Analyzer responde consultas específicas de quem tem acesso a um recurso, no momento em que a consulta roda. A exportação mensal de políticas é amostral e manual, e o Web Security Scanner inspeciona aplicações publicadas em busca de falhas, não políticas IAM.",
        "topic": "IAM Access Analyzer",
        "domain": "Configuring access",
        "options": [
            [
                "O IAM Access Analyzer, que monitora continuamente e gera findings de acesso externo",
                true
            ],
            [
                "O Policy Analyzer, que responde consultas pontuais de quem acessa o quê",
                false
            ],
            [
                "Uma exportação mensal da política IAM de todos os projetos para revisão manual em planilha",
                false
            ],
            [
                "O Web Security Scanner do Security Command Center nos apps publicados",
                false
            ]
        ]
    },
    {
        "statement": "Uma montadora recebeu do IAM Recommender a recomendação de remover papéis amplos de um grupo de SREs, mas o acesso elevado ainda é necessário em plantões e mudanças emergenciais. O time quer seguir a recomendação sem tirar a capacidade operacional do plantão. Qual encaminhamento o ecossistema oferece nativamente?",
        "explanation": "A remediação apoiada pelo Recommender é converter o papel permanente em um entitlement do Privileged Access Manager, em que o SRE solicita acesso por tempo limitado quando o plantão exige. Recusar a recomendação mantém o excesso apontado, e aplicar a remoção com restauração manual a cada plantão é um processo propenso a erro que ninguém governa. Mover os SREs para um projeto onde papéis amplos sejam tolerados apenas realoca o problema em vez de resolvê-lo.",
        "topic": "IAM Recommender",
        "domain": "Configuring access",
        "options": [
            [
                "Converter o papel permanente em um entitlement do Privileged Access Manager",
                true
            ],
            [
                "Recusar a recomendação para preservar o acesso do plantão exatamente como está",
                false
            ],
            [
                "Aplicar a recomendação e restaurar os papéis manualmente a cada plantão",
                false
            ],
            [
                "Mover os SREs para um projeto separado onde papéis amplos são permitidos",
                false
            ]
        ]
    },
    {
        "statement": "Uma operadora logística concede a um grupo de prestadores um papel que inclui a permissão de excluir buckets, porque o contrato exige gestão do ciclo de vida do armazenamento. Após um incidente, a diretoria determinou que prestadores nunca podem excluir buckets, mas o grupo interno armazem precisa manter essa permissão. Qual construção de deny policy atende?",
        "explanation": "A deny rule nega a permissão de excluir buckets aos prestadores e usa exceptionPrincipals para isentar o grupo armazem, que continua autorizado pelo binding existente. Deny policies são avaliadas antes das allow policies, então nenhum papel, nem básico, serve de bypass, o que descarta a saída com Owner. Organization policies restringem comportamento de serviços na hierarquia, não papéis de grupos específicos, e trocar exclusão por regra de ciclo de vida com deny geral tira do grupo armazem a permissão de que ele precisa.",
        "topic": "IAM deny policies",
        "domain": "Configuring access",
        "options": [
            [
                "Negar storage.buckets.delete aos prestadores e listar armazem em exceptionPrincipals",
                true
            ],
            [
                "Negar a exclusão para todos e conceder ao grupo armazem o papel básico Owner",
                false
            ],
            [
                "Negar o papel inteiro do grupo de terceiros com uma org policy de restrição de papéis",
                false
            ],
            [
                "Trocar a exclusão por regra de ciclo de vida e negar o delete para todo o projeto",
                false
            ]
        ]
    },
    {
        "statement": "Uma mineradora definiu na organização matriz um access level que exige IP da rede corporativa e dispositivo gerenciado, aplicado a recursos protegidos pelo IAP. A auditoria pediu a avaliação do mesmo nível na organização da joint venture, que usa a mesma plataforma. Como reaproveitar a definição lá com o menor esforço?",
        "explanation": "O Access Context Manager permite exportar a política do access level e importá-la como cópia na organização de destino, replicando as condições com verificação de posse do domínio. Recriar as condições CEL à mão é o esforço que a cópia evita. Access levels pertencem à organização da sua access policy e não podem ser compartilhados como objeto único entre organizações, e custom constraints de organization policy são mecanismo de restrição de recursos, não de contexto de acesso.",
        "topic": "Access Context Manager",
        "domain": "Configuring access",
        "options": [
            [
                "Exportar a política do access level e importar como cópia na organização da joint venture",
                true
            ],
            [
                "Recriar manualmente, condição por condição, as regras CEL do access level na joint venture",
                false
            ],
            [
                "Compartilhar o access level da matriz como recurso único entre organizações",
                false
            ],
            [
                "Publicar o nível como uma custom constraint de organization policy na joint venture",
                false
            ]
        ]
    },
    {
        "statement": "Em uma provedora de energia, o time de rede deve administrar apenas as regras de firewall da VPC, sem poder editar instâncias, sub-redes ou balanceadores do mesmo projeto, e o papel de administrador de rede é amplo demais. Como restringir a concessão usando IAM Conditions?",
        "explanation": "Uma condição no binding que verifica resource.type igual ao tipo de firewall do Compute Engine faz as permissões valerem apenas para regras de firewall, atendendo ao recorte no mesmo projeto. Condição com request.time limita quando o acesso vale, não sobre quais recursos. A deny policy para instâncias deixaria abertas sub-redes e balanceadores, e a segregação em projeto exclusivo de firewall é uma reorganização que a pergunta descarta ao pedir IAM Conditions.",
        "topic": "IAM Conditions",
        "domain": "Configuring access",
        "options": [
            [
                "Anexar ao binding a condição resource.type == compute.googleapis.com/Firewall",
                true
            ],
            [
                "Anexar ao binding a condição request.time nas janelas de mudança aprovadas",
                false
            ],
            [
                "Negar as permissões compute.googleapis.com/instances.* com deny policy para o time de rede",
                false
            ],
            [
                "Criar um projeto só para regras de firewall e conceder o papel nele",
                false
            ]
        ]
    },
    {
        "statement": "Uma corretora de seguros rurais concedeu a uma analista o papel de leitor de dados de um dataset do BigQuery, mas ela recebe 403 ao abrir a tabela de apólices, enquanto outras tabelas do mesmo dataset abrem normalmente. O time quer a causa exata com base na política vigente, sem adivinhar. Qual ferramenta explica a decisão?",
        "explanation": "O Policy Troubleshooter avalia, para a identidade, o recurso e a permissão informados, e aponta quais bindings, condições ou negações produziram o 403, incluindo o caso da tabela com política própria ou condição que falhou. O Policy Simulator serve para prever mudanças futuras, não diagnosticar o estado atual. O Recommender sugere redução de papéis e o Policy Analyzer inventaria acessos, sem explicar a recusa específica.",
        "topic": "Policy Troubleshooter",
        "domain": "Configuring access",
        "options": [
            [
                "O Policy Troubleshooter com a identidade, o recurso e a permissão negada",
                true
            ],
            [
                "O Policy Simulator simulando a remoção do papel de leitor do dataset",
                false
            ],
            [
                "O IAM Recommender sugerindo papéis menores para a analista",
                false
            ],
            [
                "O Policy Analyzer listando todos os acessos da analista em toda a organização",
                false
            ]
        ]
    },
    {
        "statement": "Um banco de varejo precisa eliminar privilégios permanentes elevados: hoje oito administradores mantêm papéis altos por garantia, e a auditoria exige que o acesso elevado exista só durante o uso, com aprovação de um segundo administrador e registro de cada elevação. Quais dois elementos compõem esse desenho com o Privileged Access Manager? (Selecione DUAS opções.)",
        "explanation": "O entitlement define os requerentes elegíveis, os papéis a elevar, a duração máxima, a justificativa e os aprovadores, inclusive aprovação múltipla quando pedida. Depois que os entitlements cobrem os casos de uso, as concessões permanentes são removidas, pois o PAM passa a adicionar e remover os bindings conforme os grants. Manter os papéis fixos como fallback recria o acesso permanente que se quer eliminar, trocar por Organization Role Administrator é outro privilégio alto fixo e grants recorrentes de 30 dias institucionalizam o acesso de longa duração.",
        "topic": "Privileged Access Manager",
        "domain": "Configuring access",
        "options": [
            [
                "Criar entitlements com os papéis elevados, duração máxima e aprovadores definidos",
                true
            ],
            [
                "Remover as concessões permanentes depois que os entitlements estiverem ativos",
                true
            ],
            [
                "Manter os papéis permanentes como fallback e usar o PAM só para registrar as elevações",
                false
            ],
            [
                "Conceder aos admins o papel Organization Role Administrator no lugar dos papéis atuais",
                false
            ],
            [
                "Agendar grants recorrentes de 30 dias para cada administrador dentro do PAM",
                false
            ]
        ]
    },
    {
        "statement": "Uma plataforma de streaming vai migrar os pods do GKE da chave JSON montada como secret para a Workload Identity Federation for GKE. O cluster já foi criado com o Workload Identity habilitado. Qual passo liga a Kubernetes Service Account de um deployment à conta de serviço do Google sem recriar nada?",
        "explanation": "Basta anotar a Kubernetes Service Account com o e-mail da conta do Google e conceder o papel de workloadIdentityUser, na conta do Google, ao principal que representa a KSA do cluster. O GKE expõe a federação nativamente, sem pool nem provedor criados à mão, que são o mecanismo de IdPs externos. Montar a chave via Secret Manager perpetua o padrão que está sendo abandonado, e o Anthos Service Mesh resolve tráfego entre serviços, não identidade do Google para acessar APIs.",
        "topic": "Workload Identity Federation for GKE",
        "domain": "Configuring access",
        "options": [
            [
                "Anotar a KSA com o e-mail da conta e conceder papel na GSA ao principal do cluster",
                true
            ],
            [
                "Criar manualmente um workload identity pool e um provedor OIDC para cada cluster do GKE",
                false
            ],
            [
                "Continuar montando a chave JSON como secret com rotação automática pelo Secret Manager",
                false
            ],
            [
                "Habilitar o Anthos Service Mesh no cluster para propagar a identidade entre os namespaces",
                false
            ]
        ]
    },
    {
        "statement": "Uma imobiliária gerencia toda a IAM com Terraform e passou a usar o Privileged Access Manager para elevações de plantão. Após a primeira elevação, o plano do Terraform passou a propor a remoção de bindings que ninguém solicitou. O que fazer para que as duas ferramentas convivam sem brigar pela política?",
        "explanation": "O PAM gerencia o acesso temporário adicionando e removendo bindings reais na política IAM, então recursos autoritativos do Terraform, que reivindicam a política inteira, tentam apagar o que o PAM criou. A recomendação é usar recursos não autoritativos, que adicionam bindings sem remover os demais. Executar fora do horário de plantão só adia o conflito, desativar grants antes de cada apply anula a elevação em curso e importar cada grant efêmero para o state não escala.",
        "topic": "Privileged Access Manager",
        "domain": "Configuring access",
        "options": [
            [
                "Trocar os recursos IAM autoritativos por recursos não autoritativos na configuração",
                true
            ],
            [
                "Executar o terraform apply somente fora das janelas de plantão da equipe",
                false
            ],
            [
                "Desativar os grants do PAM antes de cada execução do pipeline de infraestrutura",
                false
            ],
            [
                "Importar para dentro do state do Terraform cada grant emitido pelo PAM com terraform import",
                false
            ]
        ]
    },
    {
        "statement": "Um grupo de ensino criou a organização do Google Cloud ligada ao domínio verificado e vai receber os primeiros projetos. Antes disso, a segurança quer duas travas de identidade no nó raiz: nenhum recurso pode receber papéis para identidades fora dos domínios do grupo e nenhuma conta de serviço pode ter chave de longa vida criada. Quais duas org policies aplicam exatamente essas travas? (Selecione DUAS opções.)",
        "explanation": "A constraint iam.allowedPolicyMemberDomains restringe os membros possíveis das políticas IAM às organizações listadas por customer ID, cobrindo a primeira trava. A constraint iam.disableServiceAccountKeyCreation impede a criação de novas chaves user-managed, incluindo o registro de chaves públicas externas, cobrindo a segunda. O compute.requireOsLogin disciplina o login em VMs, o iam.disableServiceAccountCreation bloqueia a criação de contas inteiras em vez de chaves, e o gcp.resourceLocations controla regiões de recursos, não identidades.",
        "topic": "Organization policies",
        "domain": "Configuring access",
        "options": [
            [
                "iam.allowedPolicyMemberDomains listando os customer IDs dos domínios do grupo",
                true
            ],
            [
                "iam.disableServiceAccountKeyCreation para bloquear chaves user-managed",
                true
            ],
            [
                "compute.requireOsLogin para amarrar o login das VMs ao diretório do grupo",
                false
            ],
            [
                "iam.disableServiceAccountCreation para impedir contas e chaves de uma vez",
                false
            ],
            [
                "gcp.resourceLocations para manter recursos e identidades nas regiões do Brasil",
                false
            ]
        ]
    },
    {
        "statement": "Uma plataforma de SaaS de logística roda VMs sem IP externo que baixam pacotes de repositórios de terceiros cujos endereços mudam com frequência. Hoje as regras de egress da VPC liberam CIDRs inteiros, e a equipe precisa restringir a saída por nome de domínio, sem implantar um endpoint de inspeção na VPC. Qual nível da família Cloud NGFW atende com o menor salto de capacidade?",
        "explanation": "O Cloud NGFW Standard acrescenta aos recursos do Essentials os objetos de camada de aplicação, como FQDN e geolocalização, permitindo regras de egress que casam por nome de domínio. O Essentials permanece em camada 3 e 4, sem match por domínio. O Enterprise também domina esses objetos, mas o cenário pede o menor nível que atende, sem firewall endpoint. O Cloud Armor atua na entrada do balanceador HTTP(S) externo, não no egress da VPC.",
        "topic": "Cloud NGFW",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Cloud NGFW Standard, com objetos FQDN no match das regras",
                true
            ],
            [
                "Cloud NGFW Essentials, com regras distribuídas em camada 3 e 4",
                false
            ],
            [
                "Cloud NGFW Enterprise, com firewall endpoint e security profiles",
                false
            ],
            [
                "Cloud Armor, com regras pré-configuradas no balanceador externo",
                false
            ]
        ]
    },
    {
        "statement": "Um banco precisa inspecionar o tráfego entre sub-redes de produção contra exploração e malware, inclusive dentro de conexões TLS, sem operar appliances de inspeção próprios. Qual opção atende a todos os requisitos?",
        "explanation": "O firewall endpoint do Cloud NGFW Enterprise fica dentro da VPC e aplica security profiles gerenciados pelo Google, como prevenção de intrusão, sandbox de malware e URL filtering, com TLS inspection para enxergar dentro das conexões cifradas. O Standard enxerga FQDN e listas de ameaças, mas não inspeciona o payload protegido por TLS. O Secure Web Proxy controla o tráfego de saída para a internet, não o tráfego interno entre sub-redes. O Cloud Armor filtra na borda do balanceador externo, na entrada da aplicação.",
        "topic": "Cloud NGFW",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Cloud NGFW Standard, com as listas do Google Threat Intelligence nas regras de saída",
                false
            ],
            [
                "Cloud NGFW Enterprise, com firewall endpoint, security profiles e TLS inspection",
                true
            ],
            [
                "Secure Web Proxy, com URL filtering na sub-rede de saída",
                false
            ],
            [
                "Cloud Armor, com Adaptive Protection no balanceador externo",
                false
            ]
        ]
    },
    {
        "statement": "A hierarchical firewall policy da pasta producao de uma utility de energia contém uma regra deny para a porta 3389 vinda da internet. Um administrador do projeto criou uma regra allow com prioridade 100 para a mesma porta e o acesso continua negado. Qual é a explicação correta?",
        "explanation": "A avaliação segue a hierarquia: primeiro a política da organização, depois a da pasta e por último as regras da própria VPC. A deny da pasta casa com o tráfego antes de qualquer regra local, e a allow do projeto nunca é alcançada, independentemente da prioridade escolhida. O desempate de deny sobre allow só se aplica a regras do mesmo nível com a mesma prioridade. O caminho para tratar o caso é alterar a política hierárquica, que pertence ao time de segurança, e não insistir em regras locais.",
        "topic": "Hierarchical firewall policies",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "As regras da política hierárquica são avaliadas antes das regras da VPC do projeto",
                true
            ],
            [
                "No conflito entre políticas de níveis distintos, a ação deny sempre prevalece sobre a allow",
                false
            ],
            [
                "A política hierárquica desativa o IAM de firewall do projeto associado",
                false
            ],
            [
                "A regra allow do projeto precisa ser criada dentro da pasta e não na VPC",
                false
            ]
        ]
    },
    {
        "statement": "Um varejista vai ativar as regras pré-configuradas de WAF do Cloud Armor no site de vendas, mas teme bloquear clientes legítimos durante as campanhas de liquidação. Qual abordagem a documentação recomenda para esse primeiro rollout?",
        "explanation": "A prática recomendada é começar com as regras pré-configuradas em modo preview, que registram os casamentos sem bloquear, para medir falsos positivos e ajustar a sensibilidade antes de aplicar a negação. A sensibilidade alta desde o início maximiza a chance de bloquear tráfego legítimo. O desafio do reCAPTCHA é um complemento pontual, não substitui a medição do WAF. A allowlist geográfica não endereça injeção e cross-site scripting.",
        "topic": "Cloud Armor",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Implantar com a sensibilidade mais alta desde o início e reduzir após as reclamações",
                false
            ],
            [
                "Rodar as regras em modo preview, medir falsos positivos nos logs e então ativar o bloqueio",
                true
            ],
            [
                "Aplicar a ação redirect para o desafio do reCAPTCHA Enterprise em todas as regras OWASP implantadas",
                false
            ],
            [
                "Implantar só uma allowlist com os países em que o site opera e ignorar o conjunto OWASP",
                false
            ]
        ]
    },
    {
        "statement": "O endpoint de login de uma empresa de empréstimos digitais sofre força bruta concentrada em poucas origens, que testam credenciais o dia todo. A regra throttle atual apenas descarta o excesso, e o time quer bloquear por um tempo quem estoura o teto. Qual ação do Cloud Armor entrega esse comportamento?",
        "explanation": "A ação rate_based_ban monitora a taxa por chave, como o IP de origem, e aplica um banimento pela duração configurada quando o teto é estourado, retirando a origem do ar por um período em vez de só descartar o excesso. O throttle continua permitindo tentativas até o teto, que é o comportamento insuficiente do cenário. Um deny-403 fixo no caminho derrubaria também clientes legítimos. O desafio do reCAPTCHA é um complemento possível, mas não responde ao requisito de banimento por taxa.",
        "topic": "Cloud Armor",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "throttle com teto menor e a mesma chave de contagem por IP",
                false
            ],
            [
                "rate_based_ban, com teto de requisições e duração de banimento configuráveis",
                true
            ],
            [
                "deny-403 na regra default da política para o caminho de login",
                false
            ],
            [
                "redirect para o desafio do reCAPTCHA Enterprise em todo o tráfego do balanceador",
                false
            ]
        ]
    },
    {
        "statement": "O portal de notícias de um grupo de mídia recebe tráfego legítimo pelas CDNs de dois parceiros, e o time precisa manter uma allowlist dos endereços desses provedores sempre atualizada, sem escrever automação própria. Qual recurso do Cloud Armor atende?",
        "explanation": "As named IP lists trazem listas publicadas e mantidas por provedores terceiros, como CDNs, prontas para serem referenciadas nas regras da security policy, sem manutenção manual de CIDRs. Editar intervalos por job agendado é exatamente o custo operacional que o cenário pede para evitar. As listas do Google Threat Intelligence pertencem ao Cloud NGFW e não se anexam ao balanceador. O Adaptive Protection detecta anomalias de tráfego, não sincroniza allowlists de parceiros.",
        "topic": "Cloud Armor",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Uma regra com src-ip-ranges mantida por um job de sincronização escrito pelo time de rede",
                false
            ],
            [
                "As listas do Google Threat Intelligence aplicadas em regras do Cloud NGFW",
                false
            ],
            [
                "O Adaptive Protection, aprendendo o padrão de cada CDN na baseline",
                false
            ],
            [
                "Named IP lists, listas mantidas por provedores terceiros e consumidas na política",
                true
            ]
        ]
    },
    {
        "statement": "Uma engenheira recém-contratada de uma cooperativa agrícola precisa administrar por IAP TCP forwarding uma VM que roda com a service account sa-ops. O comando gcloud compute start-iap-tunnel falha para ela e funciona para os colegas. Qual concessão de menor privilégio resolve?",
        "explanation": "O túnel do IAP exige o papel de acesso ao recurso de túnel, como roles/iap.tunnelResourceAccessor na instância ou projeto, e a autorização para atuar como a service account da VM, dada por roles/iam.serviceAccountUser. O compute.osAdminLogin governa login por credenciais do sistema, não o túnel do IAP. O iap.httpsResourceAccessor é o papel de acesso a aplicações HTTPS protegidas por IAP. Papéis de rede não concedem o túnel.",
        "topic": "IAP TCP forwarding",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Papel de acesso ao túnel do IAP na VM e serviceAccountUser na service account",
                true
            ],
            [
                "Papel compute.osAdminLogin no projeto e serviceAccountUser na service account",
                false
            ],
            [
                "Papel iap.httpsResourceAccessor concedido no projeto onde a VM foi criada",
                false
            ],
            [
                "Papel compute.networkAdmin na VPC em que a instância está implantada",
                false
            ]
        ]
    },
    {
        "statement": "Uma corretora precisa permitir que as VMs de uma VPC de desenvolvimento acessem a internet para downloads, bloqueando categorias como apostas e malware, com registro dos destinos e inspeção do tráfego HTTPS de saída, sem operar proxy em VM própria. Qual serviço atende?",
        "explanation": "O Secure Web Proxy é o proxy de saída gerenciado que vive em uma sub-rede da própria VPC, decide por URL e categoria, inspeciona TLS com os certificados configurados e registra os acessos. O Cloud NAT faz apenas o SNAT, sem qualquer noção de domínio ou categoria. O Cloud Armor protege a entrada de aplicações atrás do balanceador externo. Os objetos FQDN do Cloud NGFW Standard casam regras por destino, mas não decodificam conteúdo TLS nem entregam categorias de URL.",
        "topic": "Secure Web Proxy",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Cloud NAT, com regras de negação por domínio na sub-rede",
                false
            ],
            [
                "Cloud Armor, com política de segurança no balanceador de saída",
                false
            ],
            [
                "Secure Web Proxy, com URL filtering e inspeção TLS dentro da VPC",
                true
            ],
            [
                "Cloud NGFW Standard, com objetos FQDN inspecionando o conteúdo TLS",
                false
            ]
        ]
    },
    {
        "statement": "Uma montadora quer mTLS entre milhares de microserviços, com a CA raiz da empresa mantida offline em cofre próprio e a emissão do dia a dia na nuvem, com revogação publicada automaticamente. Qual desenho no Certificate Authority Service atende?",
        "explanation": "O desenho recomendado é hierárquico: a raiz fica offline sob controle da empresa e uma CA subordinada do Certificate Authority Service, dentro de um pool, emite os certificados do dia a dia, limitando o raio de um comprometimento. O serviço publica listas de revogação e responde OCSP de forma gerenciada. Emitir tudo a partir de uma raiz na nuvem concentra o risco que a hierarquia existe para reduzir. O Certificate Manager cuida de certificados do balanceador, e o Cloud KMS guarda e opera chaves, não monta uma PKI.",
        "topic": "Certificate Authority Service",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Uma CA raiz no serviço emitindo todos os certificados diretamente",
                false
            ],
            [
                "Uma CA subordinada encadeada à raiz da empresa, com CRL e OCSP gerenciados",
                true
            ],
            [
                "O Certificate Manager emitindo os certificados de mTLS dos microserviços internos",
                false
            ],
            [
                "Chaves assimétricas no Cloud KMS assinando certificados sob demanda",
                false
            ]
        ]
    },
    {
        "statement": "O portal de um órgão público usa zona pública no Cloud DNS, e usuários de alguns provedores relatam resolução do domínio para servidores falsos. O time quer garantir que os resolvedores autentiquem as respostas da zona. Qual ação atende?",
        "explanation": "O DNSSEC assina criptograficamente a zona pública, permitindo que resolvedores validem que a resposta veio da zona legítima e não foi alterada no caminho, e a ativação no Cloud DNS pede o registro DS no registrar para fechar a cadeia de confiança. A zona privada resolve nomes internos na VPC, não autentica respostas para a internet. O Cloud Armor atua em HTTP na borda, e o VPC Service Controls cerca APIs, nenhum dos dois toca o protocolo de resolução de nomes.",
        "topic": "Cloud DNS",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Habilitar DNSSEC na zona pública e registrar o registro DS no registrar do domínio",
                true
            ],
            [
                "Converter a zona em privada e restringir quem pode consultá-la na VPC",
                false
            ],
            [
                "Criar uma política do Cloud Armor para validar as respostas DNS devolvidas aos resolvedores",
                false
            ],
            [
                "Ativar o VPC Service Controls na API do Cloud DNS para autenticar as consultas",
                false
            ]
        ]
    },
    {
        "statement": "Em uma seguradora, a rede vpc-corp vive no projeto host rede-central, e o time de machine learning do projeto ml-lab deve instanciar VMs apenas na sub-rede subnet-ml de us-east1, sem ganhar nenhum direito sobre firewalls e rotas. Qual concessão implementa exatamente isso?",
        "explanation": "No Shared VPC a delegação é fina: conceder roles/compute.networkUser no recurso subnet-ml permite ao grupo criar instâncias usando exatamente aquela sub-rede, e nada além dela. O mesmo papel no projeto host abre todas as redes e sub-redes compartilhadas, uma ampliação desnecessária. O networkAdmin daria poder de editar firewalls e rotas, o que o cenário proíbe. O sharedVpcAdmin é o papel do time central que administra o compartilhamento, não dos consumidores.",
        "topic": "Shared VPC",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "roles/compute.networkUser para o grupo do time apenas na sub-rede subnet-ml",
                true
            ],
            [
                "roles/compute.networkUser para o grupo do time no projeto rede-central inteiro",
                false
            ],
            [
                "roles/compute.networkAdmin para o grupo no projeto ml-lab",
                false
            ],
            [
                "roles/compute.sharedVpcAdmin para o grupo na pasta da organização",
                false
            ]
        ]
    },
    {
        "statement": "Três times de uma fintech mantêm VPCs próprias: pagamentos tem peering com a VPC de identidade, e identidade tem peering com a de risco. Uma nova integração exige que pagamentos consuma uma API hospedada na VPC de risco, sem expor nada à internet. Qual solução a documentação recomenda?",
        "explanation": "O VPC peering não é transitivo, então o tráfego de pagamentos não atravessa a VPC de identidade para alcançar risco, e uma rota estática não cria alcance que o peering não estabeleceu. O Network Connectivity Center monta um hub em que VPCs spokes se comunicam entre si de forma transitiva e gerenciada, resolvendo o cenário sem internet. Migrar os três times para uma única rede compartilhada muda o modelo de administração independente que o desenho pressupõe.",
        "topic": "VPC peering",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Contar com a VPC de identidade para rotear o tráfego entre as outras duas",
                false
            ],
            [
                "Migrar as três VPCs para um único projeto com uma rede compartilhada",
                false
            ],
            [
                "Uma rota estática na VPC de pagamentos apontando para o CIDR de risco",
                false
            ],
            [
                "Um hub do Network Connectivity Center com as três VPCs como spokes",
                true
            ]
        ]
    },
    {
        "statement": "A VPC de aplicações de uma empresa de streaming tem peering com a VPC de dados. Uma regra de ingress na VPC de dados com --source-tags=api não casa o tráfego das VMs da VPC de aplicações, embora todas estejam com a tag correta. Como corrigir o match mantendo o peering?",
        "explanation": "Tags e service accounts só casam tráfego dentro da mesma rede VPC, e nenhuma das duas atravessa peering; entre redes conectadas o match é por intervalo CIDR, usando o range da rede de origem. Trocar para source service accounts mantém exatamente a mesma limitação. A prioridade não muda o conjunto de tráfego que a regra enxerga, e o Private Google Access trata do acesso às APIs do Google, não do tráfego entre redes.",
        "topic": "Cloud NGFW",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Usar --source-ranges com o CIDR da VPC de aplicações na regra",
                true
            ],
            [
                "Trocar para --source-service-accounts com a service account das VMs de API",
                false
            ],
            [
                "Recriar a regra com prioridade menor que a atual",
                false
            ],
            [
                "Habilitar o Private Google Access na sub-rede de destino",
                false
            ]
        ]
    },
    {
        "statement": "Uma auditoria em uma operadora de telecom flagrou uma conta de consultoria com permissão de leitura em buckets de dados sensíveis copiando arquivos para um projeto próprio, fora da organização. A diretoria exige que uma credencial válida, por si só, nunca baste para tirar dados desses projetos. Qual controle atende?",
        "explanation": "O VPC Service Controls cerca as APIs: com storage.googleapis.com restrita no perímetro, uma identidade de fora não consegue ler os dados mesmo com permissão IAM concedida, porque a fronteira nega a operação pela origem. Revogar permissões é higiene necessária, mas não cria a garantia pedida de que credencial válida não baste. Regras de firewall não veem chamadas de API vindas de clientes externos, e o public access prevention trata de acesso anônimo, não de exfiltração autenticada.",
        "topic": "VPC Service Controls",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Revogar as permissões de leitura de todas as contas externas",
                false
            ],
            [
                "Uma regra de egress negando o tráfego na porta 443 das VMs",
                false
            ],
            [
                "Um perímetro do VPC Service Controls restringindo as APIs de dados",
                true
            ],
            [
                "A organization policy de public access prevention em todos os buckets",
                false
            ]
        ]
    },
    {
        "statement": "Um perímetro VPC Service Controls protege os projetos de dados de uma rede de farmácias, restringindo bigquery.googleapis.com. A plataforma SaaS de analytics contratada, que roda fora do perímetro com a própria conta de serviço, precisa consultar um dataset interno. Como abrir essa exceção específica?",
        "explanation": "A ingress rule modela exatamente quem entra: permite que a identidade da conta de serviço do parceiro chame a API restrita em direção aos recursos do perímetro, com o escopo mínimo necessário. A egress rule regula dados saindo, a direção contrária à do cenário. O access level avalia contexto de acesso, como IP e dispositivo, e não abre caminho para uma identidade externa de outro projeto. Remover o BigQuery da lista de serviços restritos abre o perímetro inteiro.",
        "topic": "VPC Service Controls",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Uma egress rule do perímetro liberando a cópia dos dados ao projeto do parceiro",
                false
            ],
            [
                "Uma ingress rule permitindo a identidade do parceiro para a API do BigQuery",
                true
            ],
            [
                "Um access level com os endereços IP de saída do parceiro",
                false
            ],
            [
                "Remover o BigQuery da lista de serviços restritos do perímetro",
                false
            ]
        ]
    },
    {
        "statement": "Dentro do perímetro VPC Service Controls de uma fabricante de autopeças, um job de processamento precisa gravar resultados em um único bucket do Cloud Storage pertencente a um parceiro logístico, projeto fora da organização. O perímetro está negando a gravação. Como liberar somente esse destino?",
        "explanation": "A egress rule é a exceção direcional para saída de dados: define os projetos, recursos e serviços exatos que o perímetro aceita como destino, no caso o bucket específico do parceiro. A ingress rule trata de quem entra, não de para onde o dado sai. Access levels codificam o contexto de acesso das identidades, não destinos de cópia. Mover o bucket de outra organização para dentro do perímetro não é uma ação possível.",
        "topic": "VPC Service Controls",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Uma egress rule permitindo o projeto e o recurso de destino do parceiro",
                true
            ],
            [
                "Uma ingress rule autorizando a conta de serviço do parceiro a gravar no bucket",
                false
            ],
            [
                "Um access level anexado ao perímetro para o tráfego de saída",
                false
            ],
            [
                "Mover o bucket do parceiro para dentro do perímetro",
                false
            ]
        ]
    },
    {
        "statement": "O time de dados de uma administradora de cartões vai criar o primeiro perímetro VPC Service Controls em volta de projetos críticos que alimentam pipelines de madrugada, e não pode quebrar a operação por exceção esquecida. Qual prática a documentação recomenda nessa adoção?",
        "explanation": "O modo dry run registra as operações que seriam violadas sem negá-las, permitindo mapear os fluxos e as exceções necessárias com o tráfego real antes de ativar o enforce. Ir direto ao enforce reproduz exatamente o risco de interrupção que o cenário proíbe. O perimeter bridge liga dois perímetros para comunicação entre eles, não simula impacto. Testar apenas em sandbox sem tráfego real não revela os fluxos esquecidos da produção.",
        "topic": "VPC Service Controls",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Criar o perímetro com todas as APIs restritas em modo enforce direto nos projetos de produção",
                false
            ],
            [
                "Criar um perimeter bridge para cada projeto vizinho antes do enforce",
                false
            ],
            [
                "Criar o perímetro em modo dry run e revisar as violações registradas antes de aplicar",
                true
            ],
            [
                "Criar o perímetro em um projeto de sandbox sem tráfego real de pipelines",
                false
            ]
        ]
    },
    {
        "statement": "O time de plataforma de uma editora digital publica uma API interna de recomendação que deve ser consumida por VPCs de vários projetos da empresa, cada um com o próprio endereço interno, sem peering entre as redes e sem IP externo em nenhum componente. Qual recurso publica e consome o serviço assim?",
        "explanation": "O Private Service Connect permite publicar um serviço e consumi-lo por um endpoint com IP privado na VPC consumidora, apontando para o attachment do produtor, sem peering e sem sobreposição de CIDR entre redes. O balanceador externo expõe o serviço à internet, contrariando a restrição. O load balancer interno exige peering entre as redes para ser alcançado de outras VPCs. O Shared VPC centralizaria a administração e mudaria o modelo de autonomia dos projetos.",
        "topic": "Private Service Connect",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Um balanceador externo com Cloud Armor e allowlist dos CIDRs da empresa",
                false
            ],
            [
                "Private Service Connect, com endpoint do consumidor apontando ao serviço publicado",
                true
            ],
            [
                "Um internal passthrough load balancer alcançado por peering com cada VPC consumidora",
                false
            ],
            [
                "Um Shared VPC hospedando a API e as cargas de todos os consumidores",
                false
            ]
        ]
    },
    {
        "statement": "As cargas de uma consultoria chamam uma API de um banco parceiro que exige allowlist do endereço de origem, e as VMs não podem ter IP externo. O tráfego de saída hoje sai pelo Cloud NAT com endereços automáticos. Como garantir um endereço de origem previsível?",
        "explanation": "O Cloud NAT aceita endereços externos reservados estáticos, e com eles a saída das VMs sem IP externo passa a originar sempre dos mesmos endereços, que o parceiro cadastra na allowlist. Alocar um IP efêmero fixado em uma VM de proxy reintroduz o ativo exposto que o desenho evita. Liberar o range privado da VPC não descreve a origem vista na internet. O Private Service Connect alcança serviços publicados no Google Cloud, não uma API arbitrária do banco.",
        "topic": "Cloud NAT",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Reservar endereços externos estáticos e configurá-los no Cloud NAT",
                true
            ],
            [
                "Alocar um IP externo efêmero e fixá-lo em uma VM de proxy própria",
                false
            ],
            [
                "Solicitar ao parceiro a liberação de todo o range privado da VPC",
                false
            ],
            [
                "Criar um endpoint do Private Service Connect para a API pública do banco",
                false
            ]
        ]
    },
    {
        "statement": "Uma mineradora precisa conectar o datacenter da planta à VPC em poucos dias, com criptografia sobre a internet pública e 99,99% de SLA de disponibilidade, sem circuito dedicado. Qual opção atende a todos os requisitos?",
        "explanation": "O HA VPN entrega 99,99% de SLA com o gateway de duas interfaces e túneis redundantes para o dispositivo do datacenter, implantável em dias sobre a internet pública. O Classic VPN é o caminho legado de túnel único, sem esse SLA. O Interconnect, dedicado ou via parceiro, exige circuito e prazo de instalação incompatíveis com a exigência de poucos dias, ainda que sirva a banda e latência previsíveis.",
        "topic": "HA VPN",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Classic VPN, com um único túnel e política de tráfego por seletor",
                false
            ],
            [
                "Partner Interconnect, contratando um provedor de serviço parceiro da região",
                false
            ],
            [
                "Dedicated Interconnect, com circuito próprio no ponto de presença",
                false
            ],
            [
                "HA VPN, com gateway de duas interfaces e dois túneis para o peer gateway",
                true
            ]
        ]
    },
    {
        "statement": "Uma rede de laboratórios de análises clínicas tem o datacenter hospedado por um provedor regional que não atende pontos de presença do Google, e precisa de conectividade privada com banda previsível para a VPC, abaixo do porte de um circuito dedicado. Qual opção atende?",
        "explanation": "O Partner Interconnect entrega conectividade privada através de provedores de serviço parceiros, atendendo quem não tem presença física nos pontos do Google e não precisa do porte do circuito dedicado. O Dedicated Interconnect exige circuito próprio em ponto de presença, o que o cenário descarta. O HA VPN não entrega banda e latência previsíveis, e o Cloud NAT provê saída da VPC para internet, não conectividade de datacenter.",
        "topic": "Cloud Interconnect",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Dedicated Interconnect, com circuito próprio no ponto de presença do Google",
                false
            ],
            [
                "HA VPN com dois túneis sobre a internet pública",
                false
            ],
            [
                "Partner Interconnect, entregue por um provedor de serviço parceiro",
                true
            ],
            [
                "Cloud NAT com endereços reservados para o datacenter",
                false
            ]
        ]
    },
    {
        "statement": "O CISO de um fabricante de eletrodomésticos quer impedir, já na criação, que qualquer VM dos projetos da pasta engenharia receba endereço IP externo, sem depender de revisão manual de cada implantação. Qual controle atende?",
        "explanation": "A constraint compute.vmExternalIpAccess, aplicada com lista vazia na pasta, bloqueia a criação de VMs com IP externo, funcionando como guardrail no plano de controle, antes de a instância existir. A regra deny de ingress não impede o endereço, apenas o tráfego. Um perímetro do VPC Service Controls cerca APIs de dados, e a rota default só governa o próximo salto de saída, não a existência do IP externo.",
        "topic": "Organization policy",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Uma regra de firewall deny para todo o ingress da internet em todas as VPCs do projeto",
                false
            ],
            [
                "Uma organization policy com a constraint compute.vmExternalIpAccess no folder",
                true
            ],
            [
                "Um perímetro VPC Service Controls restringindo a API do Compute no folder",
                false
            ],
            [
                "A remoção da rota default de internet de todas as VPCs da pasta engenharia",
                false
            ]
        ]
    },
    {
        "statement": "Em uma operadora de plano de saúde, qualquer engenheiro que cria uma VM pode escolher as network tags da instância, o que enfraquece a segmentação por tag definida pelo time de segurança. O time quer rótulos para regras de firewall cuja atribuição exija permissão IAM própria. Qual recurso atende?",
        "explanation": "As secure tags são recursos com controle de IAM próprio: atribuir a tag a um recurso exige permissão específica, e as regras das firewall policies casam por elas, sustentando a microssegmentação em nível de organização. As network tags permanecem campos editáveis por quem cria a VM, que é o problema relatado. Os labels não participam da avaliação de firewall. Os address groups agrupam endereços, sem identidade nem controle de atribuição.",
        "topic": "Cloud NGFW",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Secure tags do Cloud NGFW, gerenciadas por IAM e usadas em firewall policies",
                true
            ],
            [
                "Network tags com prioridade 0 nas regras de firewall de cada VPC da organização",
                false
            ],
            [
                "Labels de recursos aplicados às VMs e lidos na avaliação das regras",
                false
            ],
            [
                "Address groups do Cloud NGFW agrupando os CIDRs de cada camada",
                false
            ]
        ]
    },
    {
        "statement": "O time de rede de um conglomerado precisa controlar, por nome de domínio e categoria de URL, o tráfego que sai das VPCs para a internet, com trilha de auditoria dos destinos. Quais DOIS mecanismos entregam essa decisão por domínio na saída? (Selecione DUAS opções.)",
        "explanation": "Os objetos FQDN das regras do Cloud NGFW permitem negar ou permitir a saída por destino de domínio, e o Secure Web Proxy decide por URL e categoria com inspeção TLS e registro dos acessos; os dois atuam no tráfego de saída da VPC. O Cloud Armor atua na entrada, anexado ao balanceador externo. O Cloud NAT faz SNAT sem noção de domínio. O Private Google Access é caminho privado para as APIs do Google, não filtragem da internet.",
        "topic": "Secure Web Proxy",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Regras do Cloud NGFW com objetos FQDN no match do tráfego",
                true
            ],
            [
                "Cloud Armor com regras pré-configuradas no balanceador externo",
                false
            ],
            [
                "Secure Web Proxy com políticas de URL filtering na saída",
                true
            ],
            [
                "Cloud NAT com listas de domínios negados no Cloud Router",
                false
            ],
            [
                "Private Google Access com o VIP restricted.googleapis.com",
                false
            ]
        ]
    },
    {
        "statement": "Os engenheiros de uma healthtech administram VMs sem IP externo em uma VPC sem bastion host, e o acesso SSH precisa ser autenticado, auditado e sem portas abertas para a internet. Quais DOIS passos compõem esse desenho? (Selecione DUAS opções.)",
        "explanation": "O IAP TCP forwarding autentica a identidade e estabelece o túnel até a porta da VM sem IP externo nem bastion, com auditoria de quem acessou, e a única abertura necessária é a regra de ingress aceitando o range reservado 35.235.240.0/20, de onde o túnel chega. O bastion reintroduz o ativo e a superfície que o desenho elimina. Liberar 0.0.0.0/0 expõe o SSH à internet. O OS Login governa credenciais de login, não o caminho de rede até a porta.",
        "topic": "IAP TCP forwarding",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Usar IAP TCP forwarding com gcloud compute start-iap-tunnel",
                true
            ],
            [
                "Permitir tcp:22 apenas para o range 35.235.240.0/20 na regra de firewall",
                true
            ],
            [
                "Criar um bastion host com IP público e autenticação por chave SSH",
                false
            ],
            [
                "Liberar tcp:22 para 0.0.0.0/0 e exigir chave com senha longa",
                false
            ],
            [
                "Conceder o papel compute.osLogin para todos os engenheiros do time no projeto",
                false
            ]
        ]
    },
    {
        "statement": "Uma plataforma de venda de passagens sofreu uma onda de DDoS de camada 7 contra a API de checkout, com picos de requisições de perfis anômalos, e o time quer detecção comportamental e contenção automática de taxa. Quais DOIS recursos do Cloud Armor formam a resposta? (Selecione DUAS opções.)",
        "explanation": "O Adaptive Protection aprende a baseline do tráfego L7, alerta sobre anomalias compatíveis com ataque e sugere a regra de mitigação pronta para implantar, e o rate_based_ban contém o volume banindo por tempo as origens que estouram o teto. A regra pré-configurada de SQL injection combate injeção, não volumetria anômala. A allowlist por país não distingue ataque de cliente legítimo na mesma região, e o cache do CDN não responde a requisições dinâmicas de checkout.",
        "topic": "Cloud Armor",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "A regra pré-configurada do conjunto sqli com sensibilidade máxima",
                false
            ],
            [
                "Adaptive Protection, com baseline aprendida e regras sugeridas",
                true
            ],
            [
                "Uma allowlist geográfica dos países com mais vendas",
                false
            ],
            [
                "rate_based_ban, banindo por tempo quem estoura o teto por chave",
                true
            ],
            [
                "Cache agressivo das respostas da API de checkout no Cloud CDN",
                false
            ]
        ]
    },
    {
        "statement": "Um perímetro regular do VPC Service Controls está ativo nos projetos de dados de uma cooperativa de crédito, com storage.googleapis.com e bigquery.googleapis.com restritos. Quais DUAS situações passam a ser negadas pela fronteira do perímetro? (Selecione DUAS opções.)",
        "explanation": "O perímetro nega a operação quando a identidade está fora dele, ainda que o IAM conceda o papel, e também rejeita chamadas às APIs restritas que não vêm de projetos ou redes do perímetro. O tráfego entre VMs de sub-redes distintas é matéria das regras de firewall, as concessões de papéis seguem com o IAM, e as consultas DNS não atravessam a fronteira de APIs. O VPC-SC soma a camada de origem ao controle de identidade, não substitui os demais controles.",
        "topic": "VPC Service Controls",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Um usuário de fora do perímetro, mesmo com papel de leitura no dataset",
                true
            ],
            [
                "Chamadas às APIs restritas originadas de redes fora do perímetro",
                true
            ],
            [
                "O tráfego SSH entre duas VMs de sub-redes distintas dentro do perímetro",
                false
            ],
            [
                "As concessões de papéis IAM feitas por admins dentro do perímetro",
                false
            ],
            [
                "As consultas DNS das VMs ao resolvedor interno da VPC",
                false
            ]
        ]
    },
    {
        "statement": "Uma processadora de imagens de satélite roda um cluster em VMs sem IP externo e precisa, sem receber endereço público, baixar pacotes de repositórios públicos na internet e chamar as APIs do Google Cloud do projeto. Quais DOIS serviços completam esse desenho com o mínimo de componentes? (Selecione DUAS opções.)",
        "explanation": "O Cloud NAT fornece a saída para a internet sem IP externo nas VMs, e o Private Google Access, habilitado por sub-rede, leva as chamadas às APIs do Google pelo caminho privado, sem internet pública. O IP externo temporário reintroduz a exposição que o desenho nega. A VPN para um provedor de updates é sobreposição cara e sem sentido aqui. O Secure Web Proxy filtra o tráfego web de saída, e não atende as chamadas às APIs do Google.",
        "topic": "Private Google Access",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Cloud NAT para a saída destinada à internet pública",
                true
            ],
            [
                "Um IP externo efêmero ativado só durante as janelas de atualização",
                false
            ],
            [
                "Private Google Access habilitado na sub-rede das VMs",
                true
            ],
            [
                "HA VPN com um par de túneis para um provedor de updates",
                false
            ],
            [
                "Secure Web Proxy com inspeção TLS das chamadas de API",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança de uma universidade avalia o Certificate Authority Service para a PKI interna e pergunta quais recursos fazem parte do serviço. Quais DOIS itens pertencem ao Certificate Authority Service? (Selecione DUAS opções.)",
        "explanation": "O serviço organiza as autoridades em CA pools, que definem a política de emissão e o nível da hierarquia, e usa certificate templates para padronizar extensões, algoritmos e tempo de vida na emissão. Os certificados gerenciados de HTTPS pertencem ao Certificate Manager. Os anéis de chaves são do Cloud KMS, e os security profiles de IPS e URL filtering são do Cloud NGFW Enterprise.",
        "topic": "Certificate Authority Service",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "CA pools que agrupam autoridades certificadoras por política de emissão",
                true
            ],
            [
                "Certificate templates que definem extensões e vida útil dos certificados",
                true
            ],
            [
                "Certificados gerenciados de HTTPS para o balanceador externo público",
                false
            ],
            [
                "Anéis de chaves e chaves de encriptação simétrica para os serviços",
                false
            ],
            [
                "Security profiles de IPS e URL filtering do firewall endpoint do Cloud NGFW",
                false
            ]
        ]
    },
    {
        "statement": "O arquiteto de uma fintech definiu como requisito que nenhum tráfego de integração entre o ambiente e os serviços do Google passe pela internet pública. Quais TRÊS opções usam caminho privado? (Selecione TRÊS opções.)",
        "explanation": "O Private Google Access usa VIPs privados para as APIs, o Private Service Connect cria endpoints com IP interno para APIs e serviços publicados, e o Dedicated Interconnect é um circuito físico privado entre o datacenter e a VPC: os três eliminam a internet pública do caminho. O Cloud NAT provê saída, mas o caminho até o destino atravessa a internet. O HA VPN cifra o tráfego, porém ele continua atravessando a internet pública.",
        "topic": "Private Google Access",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "O Private Google Access para as VMs alcançarem as APIs",
                true
            ],
            [
                "O Private Service Connect com endpoints privados para os serviços",
                true
            ],
            [
                "O Cloud NAT com endereços externos reservados nas sub-redes da VPC",
                false
            ],
            [
                "O Dedicated Interconnect ligando o datacenter à VPC de produção",
                true
            ],
            [
                "O HA VPN com dois túneis cifrados sobre a internet pública",
                false
            ]
        ]
    },
    {
        "statement": "Um conglomerado de varejo recebe, de filiais que ainda rodam em data center próprio, lotes de cadastros enviados a uma API no Google Cloud. O dado não reside em BigQuery, Cloud Storage nem Datastore, e o time quer varrer esses lotes com um job que registre os achados de PII no projeto. Qual capacidade do Sensitive Data Protection atende?",
        "explanation": "O job de inspeção híbrido existe justamente para examinar payloads enviados de qualquer fonte, como os lotes das filiais, gerando findings persistidos como qualquer job de inspeção. A descoberta só perfila repositórios suportados, como BigQuery e Cloud Storage, e o job convencional também exige um alvo desses. A content.inspect responde no mesmo request, mas não registra os achados no projeto, o que a exigência de persistência elimina.",
        "topic": "Sensitive Data Protection",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Job de inspeção híbrido, que examina payloads enviados de qualquer fonte",
                true
            ],
            [
                "Descoberta com perfis de dados no nível da organização, cobrindo repositórios suportados",
                false
            ],
            [
                "Job de inspeção convencional apontado para um bucket ou tabela do BigQuery da filial",
                false
            ],
            [
                "Chamada síncrona content.inspect para cada lote recebido, sem persistir os achados",
                false
            ]
        ]
    },
    {
        "statement": "Uma operadora de planos de saúde percebeu que o código interno do beneficiário, no padrão de três letras, hífen, quatro dígitos e duas letras, aparece em textos de atendimento sem ser detectado pelos detectores embutidos do Sensitive Data Protection. O código deve passar a ser encontrado e redigido nas inspeções junto com CPF e e-mail. Qual recurso configurar?",
        "explanation": "Detectores embutidos cobrem tipos conhecidos como CPF e e-mail, e padrões próprios de negócio exigem um infoType customizado, criado com expressão regular ou dicionário, que passa a ser tratado como qualquer outro infoType em templates e jobs. O template de desidentificação define transformações sobre o que já foi detectado, o job adicional não ensina o serviço a reconhecer o formato e a análise de risco mede reidentificação, não detecção.",
        "topic": "Sensitive Data Protection",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Um infoType customizado baseado em expressão regular para o padrão do código",
                true
            ],
            [
                "Um novo template de desidentificação com transformação de bucketing",
                false
            ],
            [
                "Um job de inspeção adicional executado apenas sobre os textos de atendimento",
                false
            ],
            [
                "Uma análise de risco com k-anonymity sobre os registros de atendimento",
                false
            ]
        ]
    },
    {
        "statement": "Um banco precisa entregar logs de atendimento a uma auditoria externa. A política do comitê de privacidade é categórica: e-mails e telefones devem sair dos logs de forma irreversível, sem que qualquer parte, inclusive o próprio banco, guarde chave capaz de reconstruir os valores. Qual transformação do Sensitive Data Protection usar?",
        "explanation": "A redação destrói o valor original ao trocá-lo pelo marcador do infoType, e a irreversibilidade vale para todos, sem chave a custodiar. Tokenização e FPE são reversíveis para quem tem a chave, exatamente o que a política proíbe, e o masking preserva parte do valor, mantendo material para reidentificação. Por isso a exigência de nenhuma parte guardar segredo aponta para a redação.",
        "topic": "Sensitive Data Protection",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Redação, substituindo cada valor pelo nome do infoType correspondente",
                true
            ],
            [
                "Tokenização determinística com chave criptográfica guardada em cofre do banco",
                false
            ],
            [
                "Format-preserving encryption com chave simétrica do Cloud KMS do projeto",
                false
            ],
            [
                "Masking parcial, ocultando apenas alguns caracteres mantendo o resto do valor",
                false
            ]
        ]
    },
    {
        "statement": "Um hospital pseudonimizou nomes e CPFs de um dataset de exames antes de compartilhar com uma universidade. Na revisão, o time percebeu que a combinação de CEP, idade e profissão identifica unicamente boa parte dos registros, e o termo exige risco de reidentificação baixo e comprovado. Qual recurso do serviço mede esse risco antes do compartilhamento?",
        "explanation": "A análise de risco quantifica a chance de reidentificação de dados estruturados no BigQuery usando métricas como k-anonymity, que expõe exatamente o problema de combinações únicas de quasi-identificadores como CEP, idade e profissão. A inspeção acha valores sensíveis, os perfis de descoberta inventariam repositórios e o date shifting desloca datas sem endereçar a unicidade de combinações. Comprovado o risco, o caminho é generalizar esses campos com bucketing.",
        "topic": "Sensitive Data Protection",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Análise de risco com métrica de k-anonymity sobre quasi-identificadores",
                true
            ],
            [
                "Um novo job de inspeção com detector customizado para o par de CEP e idade",
                false
            ],
            [
                "Perfis de descoberta contínuos sobre todos os datasets do projeto de pesquisa",
                false
            ],
            [
                "A reexecução da desidentificação com date shifting em todas as datas do exame",
                false
            ]
        ]
    },
    {
        "statement": "O time de auditoria de uma fintech deve conferir trimestralmente a configuração e a lista de identidades com acesso a um segredo de produção que guarda a chave de um provedor de pagamentos. Os auditores não podem, em nenhuma hipótese, ler o valor do segredo. Qual concessão no Secret Manager atende?",
        "explanation": "O papel viewer sobre o segredo permite ver metadados, versões e a política IAM dele, o suficiente para auditar configuração e quem tem acesso, sem conceder leitura do payload, que exige secretAccessor. Conceder secretAccessor viola a regra de não ler o valor, e o papel admin amplia demais, permitindo inclusive acessar o conteúdo das versões. O privateLogViewer mostra acessos passados registrados, não a configuração atual do segredo.",
        "topic": "Secret Manager",
        "domain": "Ensuring data protection",
        "options": [
            [
                "roles/secretmanager.viewer sobre o segredo, sem acesso ao payload",
                true
            ],
            [
                "roles/secretmanager.secretAccessor sobre o segredo apenas em leitura",
                false
            ],
            [
                "roles/secretmanager.admin no projeto, com proibição de acessar versões",
                false
            ],
            [
                "roles/logging.privateLogViewer para ler os acessos já realizados",
                false
            ]
        ]
    },
    {
        "statement": "Um teste de intrusão demonstrou que uma falha de SSRF na aplicação de uma VM do Compute Engine obtém o token da conta de serviço pelo endpoint v1 do metadata server, já que o ataque controla os headers do pedido. A correção da falha está em andamento e o time quer reduzir já o dano de um eventual token vazado. Qual medida atende?",
        "explanation": "O token obtido vale para a conta de serviço attachada e para os escopos dela, então reduzir o dano é reduzir o que essa identidade pode fazer: conta dedicada com apenas os papéis necessários e OAuth scopes mínimos. O firewall da VPC não filtra o tráfego para o metadata server, que não passa pela rede da VPC, criar chave JSON agrava o problema com credencial longa em disco e o disable-endpoints desliga os endpoints legados, sem efeito sobre o v1 explorado.",
        "topic": "Metadata server",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Trocar a conta de serviço da VM por uma dedicada com papéis e scopes mínimos",
                true
            ],
            [
                "Bloquear a faixa link-local 169.254.0.0/16 com regra de deny no firewall da VPC",
                false
            ],
            [
                "Criar uma chave JSON para a conta e guardar em cofre fora da VM",
                false
            ],
            [
                "Definir o atributo de metadados disable-endpoints=TRUE na instância da aplicação",
                false
            ]
        ]
    },
    {
        "statement": "Um bucket de data lake guarda objetos cifrados com CSEK gerada pela empresa, e o novo pipeline de ingestão em Dataflow precisa lê-los como fonte. O time descobriu que o serviço não opera objetos com CSEK, os dados podem ser regravados e a chave deve seguir sob controle do cliente no Google Cloud. Qual caminho atende?",
        "explanation": "O Dataflow não lê objetos com CSEK, e a saída compatível com controle de chave pelo cliente é a CMEK: regravar os objetos com chave do Cloud KMS mantém o ciclo de chave sob controle da empresa nos serviços integrados. Passar a CSEK nas opções do job não é suportado pelo serviço, conceder papel ao service agent é o mecanismo da CMEK, que não se aplica à CSEK, e o GMEK abre mão do controle exigido.",
        "topic": "CSEK",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Copiar os objetos regravando com CMEK de chave do Cloud KMS do projeto",
                true
            ],
            [
                "Passar a CSEK nas opções do pipeline Dataflow a cada execução do job",
                false
            ],
            [
                "Conceder ao service agent do Dataflow o papel cryptoKeyEncrypterDecrypter",
                false
            ],
            [
                "Migrar os objetos para um bucket novo com a criptografia GMEK padrão",
                false
            ]
        ]
    },
    {
        "statement": "Um dataset do BigQuery passou a usar CMEK com uma chave de outro projeto da organização, e as consultas falham com erro de permissão do Cloud KMS sobre a chave. A chave existe, está habilitada, e o time que criou o dataset tem papel de dataViewer. Qual é a causa e a correção?",
        "explanation": "Em um dataset com CMEK quem cifra e decifra é o service agent do BigQuery do projeto, e ele precisa de roles/cloudkms.cryptoKeyEncrypterDecrypter na chave, mesmo que ela more em outro projeto da organização. Conceder papel ao usuário final não resolve, pois a operação criptográfica não roda em nome dele, e chave e dataset em projetos distintos são suportados sem mover nada nem recriar dataset ou keyring.",
        "topic": "CMEK",
        "domain": "Ensuring data protection",
        "options": [
            [
                "O service agent do BigQuery precisa de cryptoKeyEncrypterDecrypter na chave",
                true
            ],
            [
                "O usuário que executa a consulta precisa de cryptoKeyDecrypter na chave do KMS",
                false
            ],
            [
                "A chave precisa ser movida para o mesmo projeto onde vive o dataset",
                false
            ],
            [
                "O dataset precisa ser recriado com chave no mesmo keyring do projeto",
                false
            ]
        ]
    },
    {
        "statement": "Uma instituição regulada executa um exercício de revogação do Cloud EKM: o material da chave vive em provedor externo e é usado como CMEK em datasets do BigQuery e buckets do Cloud Storage. No simulado, a equipe revogou no provedor externo a permissão do projeto do Google Cloud sobre a chave. O que acontece com os dados?",
        "explanation": "Com a permissão revogada no EKM, o Cloud KMS não conclui as operações criptográficas e leituras e escritas nos serviços falham, com os dados intactos em repouso. Não há fallback para GMEK nem período de carência, porque a dependência do provedor externo é justamente o trade-off do Cloud EKM, e restabelecer a permissão devolve o acesso na hora.",
        "topic": "Cloud EKM",
        "domain": "Ensuring data protection",
        "options": [
            [
                "As operações falham e o acesso volta quando a permissão for restabelecida",
                true
            ],
            [
                "Os dados são apagados dos datasets do BigQuery e dos buckets pelo serviço",
                false
            ],
            [
                "Os dados migram para criptografia GMEK e seguem acessíveis sem interrupção",
                false
            ],
            [
                "O BigQuery notifica o administrador e mantém o acesso por um período de carência",
                false
            ]
        ]
    },
    {
        "statement": "Uma chave simétrica do Cloud KMS com rotação automática mensal completa quatro anos, acumulando dezenas de versões habilitadas, e o financeiro questiona o custo crescente. A rotação nunca recriptografou os dados antigos. Qual ação reduz a fatura sem risco de perder dados?",
        "explanation": "Versões habilitadas geram custo enquanto existem, e destruir é o corte real da fatura, mas só depois de confirmar que nenhum dado cifrado ainda depende da versão, porque a destruição é irrecuperável após o período de espera. Destruir em massa cega dados antigos que a rotação nunca recriptografou, desabilitar versões preserva o material porém derruba o acesso do mesmo jeito, e congelar a rotação não reduz as versões que já existem.",
        "topic": "Cloud KMS",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Destruir as versões antigas após confirmar que nenhum dado ainda depende delas",
                true
            ],
            [
                "Destruir todas as versões anteriores à primária imediatamente após a auditoria",
                false
            ],
            [
                "Desabilitar em massa as versões antigas, mantendo o material intacto",
                false
            ],
            [
                "Desabilitar a rotação automática para congelar a criação de novas versões",
                false
            ]
        ]
    },
    {
        "statement": "Ao fim de um contrato, o cliente de um processador de pagamentos exige que seus dados se tornem irrecuperáveis. Os objetos ficam em um bucket com CMEK e, por determinação judicial, devem permanecer armazenados por mais dois anos, sem acesso a ninguém. Como tornar os dados irrecuperáveis sem apagá-los?",
        "explanation": "Destruir a versão da chave que cifrou os objetos torna o conteúdo ilegível de forma definitiva, o crypto-shredding, atendendo a irrecuperabilidade sem apagar nada, como a retenção judicial exige. Desabilitar a versão e retirar o service agent do Storage do papel são medidas reversíveis, então os dados seguem recuperáveis por quem restabelecer o acesso, e a regra de lifecycle com Delete apaga os objetos, violando a ordem de mantê-los guardados.",
        "topic": "Cloud KMS",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Destruir a versão da chave do KMS que cifrou aqueles objetos",
                true
            ],
            [
                "Desabilitar a versão da chave até o término do prazo judicial",
                false
            ],
            [
                "Retirar o service agent do Storage do papel na chave do KMS",
                false
            ],
            [
                "Aplicar regra de lifecycle com Delete no fim do contrato",
                false
            ]
        ]
    },
    {
        "statement": "Um bucket do Cloud Storage recebe uploads grandes de vídeos via multipart upload para uma plataforma de mídia. Uploads abandonados pelo cliente deixam partes órfãs que continuam cobradas como armazenamento, e o time quer descartá-las automaticamente sete dias após a interrupção. Qual configuração resolve?",
        "explanation": "A ação AbortIncompleteMultipartUpload é dedicada às partes de uploads multipart incompletos e, com a condição age em dias, descarta automaticamente o que ficou órfão no prazo definido. Delete com numNewerVersions atua sobre versões de objetos completos, SetStorageClass apenas muda a classe de armazenamento e segue cobrando, e a exportação agendada para outro bucket duplica dados em vez de limpar as partes órfãs.",
        "topic": "Cloud Storage lifecycle",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Regra de lifecycle com ação AbortIncompleteMultipartUpload e age 7",
                true
            ],
            [
                "Regra de lifecycle com ação Delete e condição numNewerVersions 7",
                false
            ],
            [
                "Regra de lifecycle com ação SetStorageClass para Archive após 7 dias",
                false
            ],
            [
                "Exportação agendada do bucket para outro bucket com limpeza semanal",
                false
            ]
        ]
    },
    {
        "statement": "Um processador de cartões deve rodar uma validação antifraude em VM do Compute Engine, e o programa de compliance do adquirente exige que os dados do portador fiquem protegidos, durante o processamento, até de administradores do hipervisor e do projeto. A aplicação é legada e não pode ser reescrita. Qual recurso usar?",
        "explanation": "A VM Confidential criptografa a memória durante o processamento, com chaves guardadas no processador pela tecnologia AMD SEV-SNP, protegendo o dado em uso até de admins do host e do projeto, bastando marcar a opção na criação, sem mudar código. A CSEK protege o disco em repouso, a Shielded VM garante integridade de boot e firmware sem cifrar memória, e o TLS mútuo protege o tráfego na rede; nenhuma cobre o processamento.",
        "topic": "Confidential Computing",
        "domain": "Ensuring data protection",
        "options": [
            [
                "VMs Confidential com criptografia de memória inline e AMD SEV-SNP",
                true
            ],
            [
                "Discos persistentes cifrados com CSEK gerada pela equipe de segurança",
                false
            ],
            [
                "Shielded VM com verificação de integridade de boot e firmware",
                false
            ],
            [
                "TLS mútuo entre a VM e o endpoint do adquirente com Certificate Manager",
                false
            ]
        ]
    },
    {
        "statement": "Um banco vai ajustar um modelo de linguagem em transcrições de atendimento no Gemini Enterprise Agent Platform. As transcrições contêm PII, e a política exige que o dataset de treino seja desidentificado antes de entrar no pipeline e que datasets, buckets de artefatos e endpoints fiquem cifrados com chave sob controle do banco. Quais dois controles compõem o desenho? (Selecione DUAS opções.)",
        "explanation": "Os dois requisitos pedem exatamente o par clássico de proteção de pipeline de IA: desidentificação de PII com o Sensitive Data Protection antes do treino e CMEK com chave do banco cifrando datasets, buckets de artefatos e os recursos da plataforma. O VPC Service Controls é camada de perímetro contra exfiltração, útil porém não atende nem a desidentificação nem a criptografia pedidas, o Confidential Matching casa dados de anúncios e o Secret Manager guarda credenciais, não datasets.",
        "topic": "Workloads de IA",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Sensitive Data Protection com template de desidentificação no dataset",
                true
            ],
            [
                "CMEK com chave do Cloud KMS do banco nos recursos da plataforma",
                true
            ],
            [
                "VPC Service Controls criando perímetro em volta dos endpoints privados",
                false
            ],
            [
                "Confidential Matching para casar as transcrições com dados do Google",
                false
            ],
            [
                "Secret Manager versionando o dataset entre as etapas do pipeline",
                false
            ]
        ]
    },
    {
        "statement": "Uma consultoria de defesa vai armazenar documentos de um projeto sigiloso em um bucket do Cloud Storage e escolheu CSEK, com a chave AES-256 gerada e mantida no HSM do cliente. Quais duas afirmações descrevem corretamente as implicações dessa escolha? (Selecione DUAS opções.)",
        "explanation": "Na CSEK a chave acompanha a requisição e o material é descartado dos servidores ao fim da operação, restando apenas o hash SHA-256 para reconhecer a chave nas chamadas seguintes, e hash não descriptografa nada. Por isso a perda da chave é a perda do acesso aos objetos, sem recuperação possível. Replicar chave em keyring é comportamento da CMEK, a rotação exige reescrever os objetos e o Storage Transfer Service não opera objetos com CSEK.",
        "topic": "CSEK",
        "domain": "Ensuring data protection",
        "options": [
            [
                "O Google guarda apenas o hash SHA-256 da chave após cada operação",
                true
            ],
            [
                "A perda da chave implica perda definitiva do acesso aos objetos",
                true
            ],
            [
                "O Google replica a chave em keyrings gerenciados para durabilidade",
                false
            ],
            [
                "A rotação automática da chave é feita pelo serviço em 90 dias",
                false
            ],
            [
                "O Storage Transfer Service pode copiar esses objetos entre buckets",
                false
            ]
        ]
    },
    {
        "statement": "Uma fintech deve trocar a senha do banco de dados de produção a cada 30 dias sem redeploy das aplicações, que leem a versão latest do segredo. O time quer entender o mecanismo de rotação do Secret Manager antes de implementar. Quais duas afirmações estão corretas? (Selecione DUAS opções.)",
        "explanation": "O Secret Manager agenda a rotação com rotation period e next rotation time e, na data, publica a mensagem SECRET_ROTATE no tópico Pub/Sub do segredo e remarca o próximo ciclo. O novo valor nasce do seu código, tipicamente uma função do Cloud Run assinando o tópico, que gera a credencial no banco e cria a nova versão do segredo. O serviço não inventa valor sozinho, recriar o segredo perde o histórico de versões e quem lê latest não precisa de redeploy.",
        "topic": "Secret Manager",
        "domain": "Ensuring data protection",
        "options": [
            [
                "O serviço publica SECRET_ROTATE no tópico Pub/Sub do segredo na data",
                true
            ],
            [
                "Um assinante do tópico cria a nova versão e atualiza o banco de dados",
                true
            ],
            [
                "O próprio serviço gera o novo valor da senha e grava a versão sozinho",
                false
            ],
            [
                "Cada rotação exige recriar o segredo com outro nome e novas permissões",
                false
            ],
            [
                "As aplicações precisam de redeploy para buscar a nova versão do valor",
                false
            ]
        ]
    },
    {
        "statement": "O cluster GKE de produção de uma varejista usa Binary Authorization com attestors, e o time de segurança nota que as attestations são sempre vinculadas ao digest SHA-256 da imagem, nunca à tag. Um desenvolvedor novo pergunta o porquê do desenho. Qual é a razão?",
        "explanation": "A tag é um ponteiro que pode ser repontado para qualquer imagem, então uma attestation sobre tag aprovaria conteúdo diferente do validado caso a tag mudasse depois da aprovação. O digest SHA-256 identifica o conteúdo exato da imagem de forma imutável, amarrando a assinatura ao binário que passou pelas validações. Tamanho da assinatura, tipo de chave e escopo de projeto não entram na razão do desenho.",
        "topic": "Binary Authorization",
        "domain": "Managing operations",
        "options": [
            [
                "Tags podem ser repontadas; o digest identifica o conteúdo de forma única",
                true
            ],
            [
                "Digests são menores que tags e reduzem o tamanho da assinatura da attestation",
                false
            ],
            [
                "Tags exigem uma chave assimétrica dedicada no Cloud KMS para serem assinadas",
                false
            ],
            [
                "Digests permitem reutilizar a mesma attestation em projetos diferentes do cluster",
                false
            ]
        ]
    },
    {
        "statement": "Durante uma pane grave de madrugada, o time de plantão de uma bolsa de valores precisa subir uma imagem de hotfix no GKE, e a política de Binary Authorization em modo ENFORCED exige attestation do attestor de QA, indisponível por horas. O processo precisa ficar registrado e revisável. Qual caminho?",
        "explanation": "O break glass é o processo pensado para emergência: uma exceção explícita, registrada e revisada depois, que libera o deploy pontual sem attestation sem diluir a política para o resto da frota. Trocar o modo para dry run desliga a proteção do cluster inteiro, conceder cloudkms.admin ao plantonista para atestar a própria imagem quebra least privilege, e promover imagem de staging contorna o controle sem o registro de exceção.",
        "topic": "Binary Authorization",
        "domain": "Managing operations",
        "options": [
            [
                "Usar o procedimento de break glass, exceção explícita e auditada",
                true
            ],
            [
                "Trocar a política para DRY_RUN_AUDIT_LOG_ONLY durante a emergência",
                false
            ],
            [
                "Conceder papel de cloudkms.admin ao plantonista para atestar a imagem",
                false
            ],
            [
                "Subir a imagem em cluster de staging e promover com gcloud depois",
                false
            ]
        ]
    },
    {
        "statement": "Um incidente em uma fintech mostrou um atacante repontando a tag app:stable para uma imagem com mineradora de criptomoedas, e o cluster puxou a tag maliciosa no rollout seguinte. O time quer que os manifests apontem para o artefato exato aprovado no Artifact Registry. Qual prática adotar?",
        "explanation": "O digest identifica de forma imutável o artefato aprovado, então o manifest pinado por digest puxa exatamente aquele conteúdo mesmo que a tag seja repontada depois. A regra de retenção não congela ponteiros, assinar a tag continua apontando um alvo móvel e o repositório remoto espelhado não muda a semântica da tag. O pin por digest, combinado ao scan de vulnerabilidade do push, fecha a cadeia.",
        "topic": "Artifact Registry",
        "domain": "Managing operations",
        "options": [
            [
                "Referenciar as imagens por digest SHA-256 nos manifests do cluster",
                true
            ],
            [
                "Congelar a tag stable com uma regra de retenção no Artifact Registry",
                false
            ],
            [
                "Assinar as tags com a chave do attestor a cada push do pipeline",
                false
            ],
            [
                "Migrar as imagens para um repositório remoto espelhado por região",
                false
            ]
        ]
    },
    {
        "statement": "Uma seguradora aplica patches do sistema operacional em janela mensal nas VMs do grupo legado, que roda um sistema que não pode reiniciar nessa janela. Os patches devem ser aplicados e o reinício adiado para uma janela posterior combinada. Qual configuração do OS Patch Management atende?",
        "explanation": "O rebootConfig NEVER aplica os patches e evita o reinício mesmo quando o patch solicita, deixando a reinicialização para a janela combinada depois, o que a restrição do sistema legado exige. O rebootConfig ALWAYS reinicia na própria janela e o DEFAULT reinicia quando o patch requer, ambos violando a restrição, e desligar o agente do OS Config apenas adia o patch sem nenhum controle sobre a execução.",
        "topic": "OS Config",
        "domain": "Managing operations",
        "options": [
            [
                "Patch deployment com rebootConfig NEVER na janela mensal",
                true
            ],
            [
                "Patch deployment com rebootConfig ALWAYS na janela mensal",
                false
            ],
            [
                "Patch job com rebootConfig DEFAULT para as VMs do grupo",
                false
            ],
            [
                "OS policy que desliga o agente de atualização nas VMs legadas",
                false
            ]
        ]
    },
    {
        "statement": "O CSIRT de um e-commerce recebeu a notificação de que um IP externo malicioso se comunicou com a rede. Para triar, precisa listar, dos últimos 30 dias, quais VMs e sub-redes trocaram fluxos com esse IP, com origem, destino, porta e bytes, exportável para consulta em SQL. Qual fonte de telemetria atende?",
        "explanation": "Os VPC Flow Logs registram amostras dos fluxos por sub-rede com origem, destino, porta, protocolo e bytes, e podem ser exportados para um dataset do BigQuery onde a triagem roda em SQL. O Packet Mirroring entrega pacotes crus a um colecionador, custo e complexidade desnecessários para inventário de fluxos, o Cloud IDS entrega veredito de intrusão e o Firewall Rules Logging só registra conexões que casaram regra, não o panorama dos fluxos.",
        "topic": "VPC Flow Logs",
        "domain": "Managing operations",
        "options": [
            [
                "VPC Flow Logs exportados para um dataset do BigQuery",
                true
            ],
            [
                "Packet Mirroring das sub-redes para o colecionador do CSIRT",
                false
            ],
            [
                "Cloud IDS com endpoint de severidade INFORMATIONAL na VPC",
                false
            ],
            [
                "Regras de logging do firewall com regra de allow para o IP",
                false
            ]
        ]
    },
    {
        "statement": "Um auditor de dados pergunta ao time de plataforma quem leu as tabelas de um dataset sensível do BigQuery nas últimas semanas. O time não habilitou nenhuma configuração de audit logging para o serviço e precisa responder com os registros existentes. Qual afirmação sustenta a resposta?",
        "explanation": "O BigQuery é a exceção clássica dos Data Access audit logs: o serviço os grava por padrão, sem bloco de audit config na política IAM, então o histórico de leituras já existe para consulta e exportação. Para os demais serviços os Data Access logs precisam ser habilitados por serviço, o bucket _Required não guarda essa família de logs e a log-based metric cria alerta sobre o que já foi logado, não a fonte do registro.",
        "topic": "Cloud Logging",
        "domain": "Managing operations",
        "options": [
            [
                "O BigQuery grava Data Access audit logs por padrão, sem configuração",
                true
            ],
            [
                "Data Access logs do BigQuery só existem se habilitados na IAM policy",
                false
            ],
            [
                "As leituras aparecem no bucket _Required apenas com sink agregado",
                false
            ],
            [
                "É preciso criar log-based metric para registrar cada leitura de tabela",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança criou um sink no projeto de pagamentos para rotear os audit logs a um dataset do BigQuery do projeto de auditoria. O sink aparece como ativo, o filtro foi testado com sucesso, mas nenhuma linha chega ao dataset. O que falta fazer?",
        "explanation": "Todo sink escreve no destino com uma service account própria, o writer identity, e sem a permissão dela no dataset as entradas simplesmente não são entregues, mesmo com o filtro correto e o sink ativo. Habilitar Data Access logs muda o que é gerado, não a entrega, recriar o sink dentro do projeto de auditoria o limitaria aos logs daquele projeto e trocar o destino de BigQuery por Storage não resolve permissão de gravação.",
        "topic": "Cloud Logging",
        "domain": "Managing operations",
        "options": [
            [
                "Conceder ao writer identity do sink acesso de escrita no dataset",
                true
            ],
            [
                "Habilitar Data Access logs do BigQuery no projeto de pagamentos",
                false
            ],
            [
                "Recriar o sink dentro do projeto de auditoria com o mesmo filtro",
                false
            ],
            [
                "Trocar o destino do sink para um bucket do Cloud Storage",
                false
            ]
        ]
    },
    {
        "statement": "O projeto de uma aplicação de delivery ingere milhões de entradas por dia de health checks e logs de acesso HTTP de baixo valor, encarecendo o Cloud Logging. Os audit logs e os logs de segurança precisam continuar ingeridos integralmente. Qual recurso reduz o custo?",
        "explanation": "Os exclusion filters descartam, na ingestão, as entradas que casam o filtro, cortando o custo dos logs ruidosos sem tocar nos audit logs, que seguem roteados normalmente. A retenção do _Required é fixa e não pode ser reduzida, desabilitar Data Access logs cegaria justamente a auditoria que o requisito preserva, e as log views controlam o que cada equipe lê, não o volume ingerido.",
        "topic": "Cloud Logging",
        "domain": "Managing operations",
        "options": [
            [
                "Exclusion filters sobre os logs ruidosos na ingestão do _Default",
                true
            ],
            [
                "Reduzir a retenção do bucket _Required para o mínimo de sete dias",
                false
            ],
            [
                "Desabilitar os Data Access logs de todos os serviços do projeto",
                false
            ],
            [
                "Criar log views limitando o que cada equipe consegue consultar",
                false
            ]
        ]
    },
    {
        "statement": "A política de uma cooperativa exige que os logs de segurança fiquem retidos por um ano no próprio Cloud Logging, com acesso restrito ao time de SOC, enquanto o bucket _Default retém 30 dias. Quais dois passos compõem a solução? (Selecione DUAS opções.)",
        "explanation": "A retenção estendida mora em um bucket de logs próprio, criado com 365 dias de retenção, e um sink com filtro roteia para lá os logs de segurança; o acesso fica restrito ao SOC com log views ou papéis adequados. O _Required tem retenção fixa e não aceita alteração, o _Default não pode ser recriado com outra configuração e conceder privateLogViewer a todos viola o acesso restrito, além de não tocar em retenção nenhuma.",
        "topic": "Cloud Logging",
        "domain": "Managing operations",
        "options": [
            [
                "Criar bucket de logs próprio com retenção de 365 dias",
                true
            ],
            [
                "Criar sink que roteia os logs de segurança para esse bucket",
                true
            ],
            [
                "Aumentar a retenção do bucket _Required para 365 dias",
                false
            ],
            [
                "Recriar o bucket _Default com retenção maior e menos logs",
                false
            ],
            [
                "Conceder privateLogViewer a todos os engenheiros da cooperativa",
                false
            ]
        ]
    },
    {
        "statement": "Uma indústria quer garantir que só chegue ao GKE imagem construída pelo pipeline oficial do Cloud Build e sem CVE crítica conhecida. O repositório é o Artifact Registry. Quais dois controles compõem a exigência? (Selecione DUAS opções.)",
        "explanation": "O scan on-push do Artifact Analysis, com uma etapa da build falhando quando encontra CVE crítica, impede o artefato vulnerável de progredir, e o Binary Authorization exigindo a attestation do attestor do pipeline bloqueia no cluster qualquer imagem fora do fluxo oficial. A provenance consultada manualmente não é enforcement, o Deployment Manager foi encerrado e o Container Registry também, então nenhum dos dois provisiona controle vivo na entrega.",
        "topic": "Artifact Analysis",
        "domain": "Managing operations",
        "options": [
            [
                "Artifact Analysis escaneando no push e a build falhando em CVE crítica",
                true
            ],
            [
                "Binary Authorization exigindo attestation do attestor do pipeline",
                true
            ],
            [
                "Provenance assinada consultada manualmente por um revisor antes de cada deploy",
                false
            ],
            [
                "Deployment Manager validando o template do cluster a cada novo rollout",
                false
            ],
            [
                "Container Registry como repositório único oficial das imagens aprovadas",
                false
            ]
        ]
    },
    {
        "statement": "O CISO de um grupo de varejo quer, no Security Command Center, detecção gerenciada contínua de má configuração, como bucket público e conta de serviço com papel amplo, e de ameaça em tempo real, como credencial exposta publicamente e cryptomining. Quais dois detectores entregam essas capacidades? (Selecione DUAS opções.)",
        "explanation": "O Security Health Analytics é o detector gerenciado de misconfiguration do SCC, com regras para bucket público e IAM amplo, e o Event Threat Detection analisa os logs da organização e abre findings em tempo real para credenciais expostas e cryptomining. O Web Security Scanner testa aplicações web, o Cloud IDS inspeciona tráfego de rede e o Artifact Analysis varre imagens, camadas diferentes das pedidas pelo CISO.",
        "topic": "Security Command Center",
        "domain": "Managing operations",
        "options": [
            [
                "Security Health Analytics para as má configurações",
                true
            ],
            [
                "Event Threat Detection para as ameaças em tempo real",
                true
            ],
            [
                "Web Security Scanner varrendo as aplicações web publicadas do grupo",
                false
            ],
            [
                "Cloud IDS com endpoints de inspeção em cada VPC do grupo",
                false
            ],
            [
                "Artifact Analysis analisando as imagens dos clusters do grupo",
                false
            ]
        ]
    },
    {
        "statement": "O Event Threat Detection abriu um finding de cryptomining em uma VM de renderização do estúdio de animação, com uso de CPU em 100% e conexão a uma pool conhecida. O CSIRT está de plantão e precisa agir na sequência correta. Qual é o primeiro passo?",
        "explanation": "O playbook manda conter antes de investigar: cada minuto de mineração é lucro e presença do atacante na rede, e os sinais que sustentam a investigação vivem nos logs do Cloud Logging, não na VM, então isolar a máquina não destrói evidência. Coletar memória antes de conter inverte a prioridade, abrir caso e aguardar orientação deixa o ataque correr e adiar a contenção até a janela do snapshot prolonga o incidente.",
        "topic": "Resposta a incidentes",
        "domain": "Managing operations",
        "options": [
            [
                "Isolar a VM da rede para conter a atividade e então investigar",
                true
            ],
            [
                "Coletar memória da VM para análise antes de qualquer contenção",
                false
            ],
            [
                "Abrir caso no suporte da Google e aguardar orientação do plantão",
                false
            ],
            [
                "Agendar o snapshot forense e manter a mineração até a próxima janela",
                false
            ]
        ]
    },
    {
        "statement": "Depois de um incidente de ransomware contido sem pagamento, o conselho de um hospital aprovou verba para criar playbooks de resposta, definir plantonistas e revisar a cobertura de audit logs e alertas antes do próximo evento. No ciclo do NIST SP 800-61, em qual fase esses investimentos se enquadram?",
        "explanation": "Playbooks prontos, escala de plantão e cobertura de logs e alertas são atividades da fase de Preparação, que acontece antes do incidente e define a velocidade de todo o ciclo. Detecção e análise confirma e classifica eventos em curso, Erradicação remove a causa raiz durante o tratamento e a atividade pós-incidente consolida lições aprendidas depois do encerramento, nenhuma delas descreve investimento preventivo de prontidão.",
        "topic": "NIST SP 800-61",
        "domain": "Managing operations",
        "options": [
            [
                "Preparação, a fase que acontece antes do incidente ocorrer",
                true
            ],
            [
                "Detecção e análise, a fase que confirma e classifica o evento",
                false
            ],
            [
                "Erradicação, a fase que remove a causa raiz identificada",
                false
            ],
            [
                "Atividade pós-incidente, a fase que consolida as lições",
                false
            ]
        ]
    },
    {
        "statement": "O bastion host de uma operadora foi comprometido por credential stuffing, e o CSIRT precisa examinar o disco preservando a evidência para eventual processo judicial. Quais três práticas compõem o procedimento forense correto? (Selecione TRÊS opções.)",
        "explanation": "O snapshot congela o estado do disco no momento da coleta e inicia a cadeia de custódia, a análise roda em uma VM isolada e sem IP externo a partir de uma cópia, e o disco de análise segue anexado em modo somente leitura para que nenhum artefato seja alterado. Logar por SSH muda timestamps e arquivos, e rodar antivírus no original grava no disco comprometido, ambos contaminando a evidência que o processo exige íntegra.",
        "topic": "Resposta a incidentes",
        "domain": "Managing operations",
        "options": [
            [
                "Criar snapshot do disco antes de qualquer interação com a VM",
                true
            ],
            [
                "Analisar uma cópia do snapshot em VM isolada e sem IP externo",
                true
            ],
            [
                "Anexar o disco de análise em modo somente leitura na VM de análise",
                true
            ],
            [
                "Logar por SSH na VM para coletar processos em execução primeiro",
                false
            ],
            [
                "Rodar antivírus na VM original e salvar o relatório no próprio disco",
                false
            ]
        ]
    },
    {
        "statement": "Uma fabricante aeroespacial criou a pasta de workload ITAR no Assured Workloads para os projetos de engenharia. O time de segurança agora precisa provisionar as chaves CMEK exigidas pelo pacote. Onde as chaves devem ser geridas?",
        "explanation": "O pacote do ITAR exige CMEK e separa o gerenciamento de chaves em um projeto próprio, com key ring único na localidade de conformidade. Colocar a chave no projeto do serviço mistura o ciclo de vida do dado com o da chave e facilita erro de escopo. Projeto fora da pasta escapa dos guardrails do workload. A restrição de localidade das chaves é parte do regime, não escolha livre do time.",
        "topic": "Assured Workloads",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "Em projeto separado de gerenciamento de chaves, com key ring na localidade de conformidade",
                true
            ],
            [
                "No mesmo projeto do BigQuery, com key ring regional criado junto de cada dataset do warehouse",
                false
            ],
            [
                "Em um projeto fora da pasta de workload, com key ring na região escolhida pelo time de segurança",
                false
            ],
            [
                "Em qualquer projeto da organização, porque o regime do ITAR não restringe o local das chaves",
                false
            ]
        ]
    },
    {
        "statement": "Uma rede de laboratórios clínicos está migrando para o Google Cloud sem nenhum framework regulatório específico no contrato. A direção quer impedir que novos recursos sejam criados fora de southamerica-east1, com o menor custo de operação possível; recursos que já existem em us-central1 permanecem por ora. O que você recomenda?",
        "explanation": "Sem framework regulatório no enunciado, a regionalização de criação de recursos se resolve com a org policy gcp.resourceLocations, que restringe onde novos recursos nascem sem custo adicional de serviço. O Assured Workloads empacota controles para exigência regulatória e é operação desproporcional para esse pedido. Recriar manualmente não impede criações futuras fora da região. O Security Health Analytics detecta configuração de risco, não bloqueia criação de recurso em região.",
        "topic": "Organization policies",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "Org policy com a constraint gcp.resourceLocations e o grupo in:south-america-locations",
                true
            ],
            [
                "Assured Workloads com o control package do Brazil Data Boundary na pasta de produção",
                false
            ],
            [
                "Recriar manualmente cada recurso de us-central1 na região aprovada e congelar o projeto antigo",
                false
            ],
            [
                "Security Health Analytics com notificação por e-mail para cada recurso criado fora da região aprovada",
                false
            ]
        ]
    },
    {
        "statement": "O escritório de dados de um tribunal precisa provar em auditoria que nenhum funcionário do Google acessou o conteúdo armazenado sem consentimento prévio do cliente, e que todo acesso realizado ficou registrado com justificativa. Quais dois serviços compõem essa prova? (Selecione DUAS opções.)",
        "explanation": "O Access Approval exige consentimento explícito do cliente antes de o pessoal do Google acessar o conteúdo, com requisições assinadas e aprovações limitadas no tempo. O Access Transparency registra cada acesso realizado com justificativa, localização e cargo, e o papel Private Logs Viewer permite à auditoria ler o conteúdo dessas entradas. O Key Access Justifications aplica justificativa ao uso de chaves, não ao acesso de suporte. Os Data Access logs cobrem identidades da própria organização, e o CJIS é framework de justiça criminal dos EUA, não mecanismo de prova de acesso.",
        "topic": "Access Approval",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "Access Approval habilitado na organização para exigir aprovação antes do acesso",
                true
            ],
            [
                "Access Transparency, garantindo à auditoria o papel Private Logs Viewer para ler as entradas",
                true
            ],
            [
                "Key Access Justifications ativado em todos os key rings de CMEK do projeto de dados do tribunal",
                false
            ],
            [
                "Cloud Audit Logs de Data Access habilitados e exportados por sink em todos os projetos",
                false
            ],
            [
                "Assured Workloads com o control package do CJIS aplicado à pasta que concentra os processos",
                false
            ]
        ]
    },
    {
        "statement": "Uma instituição financeira criptografa o data warehouse com CMEK e quer revisar cada requisição de uso da chave que envolva o pessoal do Google, podendo negar o uso antes que a operação aconteça. Qual serviço entrega esse controle sobre a chave?",
        "explanation": "O Key Access Justifications leva o modelo de consentimento ao uso da chave: cada requisição de operação com chave do Cloud KMS chega com uma justificativa que o cliente aprova ou nega antes do uso. O Access Approval condiciona o acesso do pessoal do Google ao conteúdo, não o uso de chaves. O Access Transparency registra o acesso depois de ele ocorrer e não permite negar. O Cloud EKM muda onde a chave vive, mas sem o KAJ não entrega revisão por uso.",
        "topic": "Key Access Justifications",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "Key Access Justifications associado às chaves do Cloud KMS",
                true
            ],
            [
                "Access Approval configurado no projeto onde vive o data warehouse",
                false
            ],
            [
                "Access Transparency com alerta disparado por métrica baseada em log",
                false
            ],
            [
                "Cloud EKM com a chave mantida no HSM da própria instituição",
                false
            ]
        ]
    },
    {
        "statement": "Uma fintech roda o principal sistema de pagamentos em um cluster GKE Standard. Após a divulgação de uma CVE no runtime dos nós, o auditor perguntou quem é responsável por aplicar o patch do sistema operacional dos nós e do control plane. Como responder corretamente?",
        "explanation": "No GKE o Google opera o control plane, incluindo patch e versão, enquanto o sistema operacional dos nós é fatia do cliente, que controla upgrade e janela nos node pools. Dizer que o Google cuida das duas camadas ignora o sistema convidado dos nós, e dizer que o cliente cuida das duas ignora o serviço gerenciado. O plano de suporte muda o canal de atendimento, não a fronteira de responsabilidade.",
        "topic": "Responsabilidade compartilhada",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "O cliente responde pelo patch dos nós e o Google pelo control plane",
                true
            ],
            [
                "O Google responde pelas duas camadas em qualquer cluster GKE",
                false
            ],
            [
                "O cliente responde pelas duas por ter escolhido o GKE Standard",
                false
            ],
            [
                "A responsabilidade de cada camada depende do plano de suporte contratado",
                false
            ]
        ]
    },
    {
        "statement": "Um processador de pagamentos recebeu da auditoria PCI DSS uma lista de requisitos que precisa mapear para controles do Google Cloud. Quais mapeamentos estão corretos? (Selecione TRÊS opções.)",
        "explanation": "O perímetro do VPC Service Controls impede a cópia via API para fora do escopo mesmo com papel legítimo; os Data Access logs registram a leitura de dado sensível e o sink garante retenção; o CMEK deixa o ciclo de vida e a trilha de uso da chave sob controle do cliente. A org policy gcp.resourceLocations vale para criação de recursos novos e não remove nem sinaliza o que já existe. Bloquear países na borda é papel do Cloud Armor com política de geolocalização, não do VPC Service Controls.",
        "topic": "Mapeamento de controles de compliance",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "Impedir cópia de datasets para projetos fora da organização: VPC Service Controls",
                true
            ],
            [
                "Trilha de quem leu objetos sensíveis: Data Access logs exportados por sink",
                true
            ],
            [
                "Chave de criptografia sob controle do cliente com trilha de uso: CMEK no Cloud KMS",
                true
            ],
            [
                "Remover recursos existentes criados fora das regiões aprovadas: org policy gcp.resourceLocations",
                false
            ],
            [
                "Bloquear tráfego de países não atendidos na borda da aplicação: VPC Service Controls",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança de uma contratante de defesa recebeu um e-mail do Assured Workloads apontando um recurso criado em desacordo com as org policies da pasta de workload ITAR, com link para o audit log. O recurso está em uso em um projeto de engenharia. Qual é a próxima ação correta?",
        "explanation": "O Assured Workloads monitora continuamente a pasta contra o descumprimento das org policies aplicadas e notifica por e-mail com link para os audit logs; a tratativa é do cliente: investigar a origem, corrigir o recurso e documentar o desvio. Recriar a pasta não resolve o recurso fora da política nem apaga o histórico. A configuração de recursos do cliente é responsabilidade do cliente, não do suporte do Google. Remover a org policy da pasta derruba o guardrail do regime ITAR.",
        "topic": "Assured Workloads",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "Abrir o audit log indicado, corrigir o recurso e registrar a tratativa do desvio",
                true
            ],
            [
                "Recriar a pasta de workload com o mesmo pacote para zerar o histórico de violações",
                false
            ],
            [
                "Abrir um caso exigindo que o Google corrija a configuração do recurso do cliente",
                false
            ],
            [
                "Remover a org policy de localização da pasta até o fim do projeto de engenharia",
                false
            ]
        ]
    },
    {
        "statement": "Um departamento de polícia estadual dos Estados Unidos vai hospedar sistemas de informação de justiça criminal no Google Cloud e precisa do pacote de controles voltado ao CJIS, com residência e restrições de pessoal apropriadas. Qual control package criar?",
        "explanation": "O CJIS tem control package próprio no Assured Workloads, com org policies de residência nos EUA e controles de pessoal alinhados à justiça criminal. O ITAR atende dado técnico de defesa, que é outro regime regulatório. O US Data Boundary fixa residência sem os controles específicos do CJIS. O Impact Level 5 atende cargas do Departamento de Defesa dos EUA, exigência superior à de um departamento de polícia estadual.",
        "topic": "Assured Workloads",
        "domain": "Supporting compliance requirements",
        "options": [
            [
                "Pasta de workload com o control package do CJIS",
                true
            ],
            [
                "Pasta de workload com o control package do ITAR",
                false
            ],
            [
                "Control package do US Data Boundary com Access Approval obrigatório",
                false
            ],
            [
                "Pasta de workload com o control package do Impact Level 5",
                false
            ]
        ]
    },
    {
        "statement": "Uma consultoria protege com o Identity-Aware Proxy o painel administrativo de um app no Compute Engine. O grupo staff@consultoria.com acessa normalmente, mas nenhum membro de contractors@consultoria.com consegue: todos recebem erro 403 do IAP. O access level exige apenas IP corporativo, comum aos dois grupos. O que verificar primeiro?",
        "explanation": "O IAP autoriza por IAM: o erro 403 para um grupo inteiro com autenticação funcionando aponta para o binding do papel IAP-secured Web App User sem aquele grupo. O consent screen trata consentimento de aplicativo, não autorização do IAP. O papel Project Viewer não concede acesso por IAP. O access level de IP é atendido por todos segundo o cenário, então resta o binding do grupo.",
        "topic": "Identity-Aware Proxy",
        "domain": "Configuring access",
        "options": [
            [
                "Se o grupo contractors@consultoria.com está no binding do papel IAP-secured Web App User",
                true
            ],
            [
                "Se o OAuth consent screen do projeto de destino permite contas fora do domínio verificado",
                false
            ],
            [
                "Se os membros de contractors@consultoria.com receberam o papel Project Viewer no projeto da aplicação",
                false
            ],
            [
                "Se a regra de firewall do backend libera o range de IP da VPN para a porta do serviço",
                false
            ]
        ]
    },
    {
        "statement": "Um parceiro de analytics roda o pipeline no próprio data center e precisa consultar datasets do BigQuery de um projeto que fica dentro de um perímetro de VPC Service Controls. A política da empresa proíbe chave de conta de serviço de longa duração e exige que a identidade do parceiro seja explicitamente autorizada pelo perímetro. Quais duas ações montam o acesso? (Selecione DUAS opções.)",
        "explanation": "A Workload Identity Federation autentica o pipeline pela identidade que ele já tem no provedor externo e emite credenciais de curta duração, eliminando a chave longa. A regra de ingress do VPC Service Controls autoriza de forma explícita e limitada quem está fora pode consumir a API dentro do perímetro, sem abrir o escopo para qualquer projeto. A chave JSON viola a política de credenciais. A regra de egress trata saída de dados do perímetro, não entrada de identidade, e a cópia para bucket fora do perímetro é exfiltração consentida, o contrário do desenho.",
        "topic": "Workload Identity Federation",
        "domain": "Configuring access",
        "options": [
            [
                "Configurar Workload Identity Federation com o provedor OIDC do parceiro",
                true
            ],
            [
                "Criar uma regra de ingress do perímetro autorizando a identidade do parceiro",
                true
            ],
            [
                "Emitir chave JSON da conta de serviço com rotação trimestral guardada em cofre",
                false
            ],
            [
                "Estender o perímetro com uma regra de egress liberando o bloco de IP do data center do parceiro",
                false
            ],
            [
                "Publicar uma cópia dos datasets em um bucket fora do perímetro para consulta diária do parceiro",
                false
            ]
        ]
    },
    {
        "statement": "O time de operações de um banco digital precisa acessar ferramentas internas na VPC sem VPN e sem expor IP público, exigindo que o acesso venha de dispositivo gerenciado e de países onde o banco atua. Qual desenho atende?",
        "explanation": "O IAP autentica a identidade Google e tunela o acesso sem expor a ferramenta, e o access level do Access Context Manager restringe por atributos como dispositivo gerenciado e país de origem. O Cloud Armor filtra na borda, mas não autentica identidade nem avalia dispositivo. O bastion expõe superfície e cria chaves SSH para gerir. A firewall por range de escritório não cobre país nem dispositivo e casa mal com trabalho remoto.",
        "topic": "Identity-Aware Proxy",
        "domain": "Configuring access",
        "options": [
            [
                "IAP com access level do Access Context Manager por dispositivo e geografia",
                true
            ],
            [
                "Cloud Armor com allowlist de países e validação de header secreto no balanceador externo",
                false
            ],
            [
                "Bastion host com chave SSH por usuário e IP público filtrado por firewall",
                false
            ],
            [
                "Regra de firewall que libera os ranges de IP dos escritórios do banco",
                false
            ]
        ]
    },
    {
        "statement": "Uma auditoria externa trimestral exige que os auditores recebam acesso de leitura a quatro projetos por 15 dias, com aprovação registrada do dono da área, revogação automática ao fim e trilha completa do que foi acessado. Quais dois mecanismos compõem a concessão? (Selecione DUAS opções.)",
        "explanation": "O Privileged Access Manager formaliza o acesso temporário com aprovadores, justificativa e duração máxima, revogando ao expirar sem intervenção manual. Os Data Access logs com sink entregam a trilha do que o auditor leu e sustentam a evidência da auditoria. A conta permanente depende de remoção manual e sobrevive ao prazo se esquecida. O papel no domínio da organização é amplo demais para quatro projetos, e chave de conta de serviço é a prática que a própria auditoria moderna reprova.",
        "topic": "Privileged Access Manager",
        "domain": "Configuring access",
        "options": [
            [
                "Entitlement do Privileged Access Manager com aprovação e expiração em 15 dias",
                true
            ],
            [
                "Cloud Audit Logs de Data Access exportados por sink para o dataset de evidências",
                true
            ],
            [
                "Conta de usuário permanente com papel Viewer e remoção manual ao fim da auditoria",
                false
            ],
            [
                "Papel básico de Project Viewer concedido ao domínio da auditoria na organização",
                false
            ],
            [
                "Chave de conta de serviço dedicada entregue à equipe de auditoria com cofre",
                false
            ]
        ]
    },
    {
        "statement": "Uma cientista de dados do projeto lab-dados não consegue consultar um dataset do projeto dw-prod, ambos da mesma organização: a API do BigQuery retorna erro de VPC Service Controls, e o papel BigQuery Data Viewer está concedido corretamente. O projeto dw-prod fica dentro de um perímetro e o lab-dados fora. O time não pode ampliar o perímetro. Como liberar o acesso legítimo?",
        "explanation": "Erro de VPC Service Controls com papel IAM correto indica bloqueio de perímetro, e a regra de ingress autoriza de forma explícita e limitada qual identidade ou projeto de fora pode consumir a API dentro do perímetro. Papel mais alto não sobreponha o perímetro, que é controle independente do IAM. A regra de egress trata saída de dados do perímetro, não entrada de identidade externa. Mover o dataset para fora retira o dado da proteção para resolver um problema de acesso.",
        "topic": "VPC Service Controls",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Criar regra de ingress no perímetro autorizando o projeto ou a identidade de origem",
                true
            ],
            [
                "Conceder o papel de Project Owner do dw-prod à cientista para que o IAM sobreponha o perímetro",
                false
            ],
            [
                "Criar regra de egress no perímetro liberando o projeto lab-dados como destino",
                false
            ],
            [
                "Migrar o dataset do dw-prod para um projeto fora do perímetro durante a análise",
                false
            ]
        ]
    },
    {
        "statement": "Uma plataforma de streaming processa vídeos com 400 VMs sem IP externo em três VPCs. Hoje todo o tráfego para as APIs do Google, como BigQuery e Cloud Storage, sai pelo Cloud NAT, e a fatura cresceu 40% no último trimestre por causa do processamento de egress. Qual mudança reduz o custo sem abrir o tráfego para a internet?",
        "explanation": "O endpoint de serviço do Private Service Connect dá às VMs um endpoint interno para as APIs do Google, e o tráfego de API deixa de ser processado pelo Cloud NAT, cortando o custo por gigabyte processado e mantendo as VMs sem saída para a internet pública. Aumentar o pool do NAT agrava o custo por volume. IP externo nas VMs cria superfície de ataque e muda o modelo de segurança. O Interconnect conecta data center à VPC e não é veículo para consumo das APIs do Google.",
        "topic": "Private Service Connect",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Endpoint de serviço do Private Service Connect para as APIs nas sub-redes usadas",
                true
            ],
            [
                "Aumentar o pool de endereços do Cloud NAT e manter as rotas default atuais da plataforma",
                false
            ],
            [
                "Atribuir IP externo estático às VMs e filtrar a saída com regras de firewall",
                false
            ],
            [
                "Contratar Dedicated Interconnect para carregar o tráfego das APIs do Google a partir das VMs",
                false
            ]
        ]
    },
    {
        "statement": "O time de segurança de uma operadora quer detectar exploração e malware no tráfego interno entre duas VPCs de produção. O time de rede propôs Packet Mirroring com IDS próprio em VMs geridas; a segurança prefere não operar appliances nem manter assinaturas atualizadas. Qual opção atende com o menor esforço operacional?",
        "explanation": "O Cloud IDS é serviço gerenciado que espelha o tráfego das VPCs e entrega detecção de malware e exploração sem operar appliances nem atualizar assinaturas. O Packet Mirroring entrega o espelho do tráfego, mas o IDS, a escala e a atualização de regras ficam com o cliente. O Cloud Armor protege a borda HTTP do balanceador e não enxerga tráfego entre VPCs. Os VPC Flow Logs são metadados de fluxo, sem inspeção de payload.",
        "topic": "Cloud IDS",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Cloud IDS com endpoints de espelhamento nas VPCs monitoradas",
                true
            ],
            [
                "Packet Mirroring com Suricata em grupo de instâncias gerenciado pelo time",
                false
            ],
            [
                "Cloud Armor com regras OWASP no balanceador entre as VPCs",
                false
            ],
            [
                "VPC Flow Logs analisados por regras de correlação no SIEM da operadora",
                false
            ]
        ]
    },
    {
        "statement": "Um e-commerce recebe ataques de injeção SQL contra a vitrine e quer bloquear países onde não atua, além de exigir identidade corporativa para o painel de administração, que não pode ter IP público. Quais dois controles compõem o desenho? (Selecione DUAS opções.)",
        "explanation": "O Cloud Armor entrega as regras WAF pré-configuradas contra injeção e a política de geolocalização na borda do balanceador, antes de o tráfego alcançar a origem. O IAP autentica a identidade do grupo correto no painel administrativo sem IP público nem VPN. O VPC Service Controls cerca APIs de serviço e não filtra tráfego HTTP do visitante. O Cloud IDS atua em tráfego interno de VPC, e o Certificate Authority Service resolve identidade de máquina com mTLS, não do comprador.",
        "topic": "Cloud Armor",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Cloud Armor com regras WAF pré-configuradas e política de geolocalização no LB",
                true
            ],
            [
                "IAP no balanceador do painel administrativo com papel por grupo do Workspace",
                true
            ],
            [
                "VPC Service Controls em volta do projeto que hospeda a vitrine pública do site",
                false
            ],
            [
                "Cloud IDS com endpoint inspecionando o tráfego que chega ao balanceador externo",
                false
            ],
            [
                "Certificate Authority Service emitindo certificados mTLS para autenticar os clientes do site",
                false
            ]
        ]
    },
    {
        "statement": "Uma healthtech com 12 projetos de produto precisa de rede centralizada: os times administram seus recursos, mas a equipe de plataforma controla sub-redes, rotas e firewalls, sem que os times ganhem poder sobre a rede. Qual desenho atende?",
        "explanation": "O Shared VPC centraliza a rede no projeto host, onde a plataforma detém sub-redes, rotas e firewalls, e os service projects usam a rede com papéis limitados de acesso, sem receber permissão de administração da rede. O peering aos pares com 12 projetos é malha de gestão cara e sem política central. Uma VPC única com todos como editores mistura responsabilidade e amplia o blast radius. A malha de VPN é legada, cara de manter e não oferece o controle fino de papéis do projeto host.",
        "topic": "Shared VPC",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "Shared VPC com projeto host da plataforma e os demais projetos como service projects",
                true
            ],
            [
                "VPC peering entre todos os projetos aos pares, com firewall por projeto",
                false
            ],
            [
                "Uma única VPC em um projeto compartilhado com todos os times como editores",
                false
            ],
            [
                "Malha de Cloud VPN entre todos os projetos com rotas estáticas mantidas pela equipe de plataforma",
                false
            ]
        ]
    },
    {
        "statement": "Depois de migrar os key rings para um novo projeto do Cloud KMS, todas as gravações em um bucket do Cloud Storage com CMEK falham com AccessDenied, embora a chave esteja habilitada e o IAM do projeto do bucket esteja inalterado. Qual é a causa mais provável?",
        "explanation": "Com CMEK, o serviço usa uma conta de serviço própria para chamar o KMS, e a permissão Cloud KMS CryptoKey Encrypter/Decrypter é avaliada no projeto da chave: migrar o key ring sem refazer o binding quebra toda gravação. A rotação cria nova versão para novas operações e não impede a leitura do que já foi gravado. O bucket aceita reconfigurar a chave sem recriação. Não há exigência de mesmo projeto, e sim de permissão concedida no projeto da chave.",
        "topic": "CMEK",
        "domain": "Ensuring data protection",
        "options": [
            [
                "A conta de serviço do Cloud Storage perdeu o papel de encrypter/decrypter no projeto do KMS",
                true
            ],
            [
                "A chave sofreu rotação automática e os objetos gravados antes não podem mais ser lidos sem reescrita",
                false
            ],
            [
                "O bucket precisa ser recriado para apontar para o key ring do novo projeto",
                false
            ],
            [
                "O CMEK exige que o KMS e o Storage fiquem no mesmo projeto da organização",
                false
            ]
        ]
    },
    {
        "statement": "O regulador de uma cooperativa de crédito aceita chave gerida pelo cliente dentro do Google Cloud, desde que haja controle central e trilha de uso. A consultoria propôs Cloud EKM por soar mais seguro, mas a cooperativa não tem HSM próprio e o time de nuvem tem duas pessoas. O que recomendar?",
        "explanation": "O requisito do regulador pede controle central e trilha, exatamente o que o CMEK entrega com a chave no Cloud KMS e o ciclo de vida sob gestão do cliente. O Cloud EKM serve à restrição de a chave nunca sair do HSM próprio, que não é o caso, e adiciona a operação de um sistema externo que o time pequeno não sustenta. O CSEK não escala para serviços gerenciados. O GMEK abre mão do controle de chave que o regulador exige.",
        "topic": "Cloud EKM",
        "domain": "Ensuring data protection",
        "options": [
            [
                "CMEK no Cloud KMS, que entrega controle e trilha de uso sem operar HSM externo",
                true
            ],
            [
                "Cloud EKM com HSM alugado de um terceiro, para tirar a chave do alcance do Google Cloud",
                false
            ],
            [
                "CSEK com chave entregue manualmente a cada job que criptografa dados",
                false
            ],
            [
                "GMEK com Access Transparency habilitado, delegando a chave ao serviço",
                false
            ]
        ]
    },
    {
        "statement": "Um convênio de processamento de genômica exige que os dados de pacientes estejam protegidos mesmo durante o processamento, com memória criptografada em execução, em VMs do Compute Engine. Qual recurso atende a essa camada?",
        "explanation": "As VMs confidenciais do Confidential Computing criptografam a memória durante a execução, protegendo o dado em processamento contra acesso no nível do host. O CMEK cobre dado em repouso nos discos e não a memória em uso. As Shielded VMs atestam integridade de boot e firmware, sem criptografar memória. O VPC Service Controls cerca chamadas de API e não altera a execução da carga.",
        "topic": "Confidential Computing",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Confidential Computing com VMs confidenciais de memória criptografada",
                true
            ],
            [
                "CMEK nos discos de boot e nos discos persistentes das VMs de processamento do genoma",
                false
            ],
            [
                "Shielded VMs com secure boot e monitoramento de integridade do firmware ativados",
                false
            ],
            [
                "VPC Service Controls em volta do projeto que roda o processamento",
                false
            ]
        ]
    },
    {
        "statement": "Uma operadora de saúde constrói o pipeline de ingestão: objetos chegam ao Cloud Storage, um job do Dataflow limpa os dados e um dataset do BigQuery serve os analistas. O regulador exige que dados de pacientes sejam desidentificados antes do warehouse e que nenhuma cópia saia dos projetos do pipeline por API. Quais dois controles compõem o desenho? (Selecione DUAS opções.)",
        "explanation": "O Sensitive Data Protection inspeciona e desidentifica em escala com templates reutilizáveis, entrando no fluxo do Dataflow antes da carga no warehouse. O perímetro do VPC Service Controls impede a cópia via API dos dados do pipeline para fora do escopo, mesmo com credenciais válidas. O Cloud IDS inspeciona tráfego de rede e não o conteúdo dos arquivos. O Access Approval governa o acesso do pessoal do Google, não a exfiltração por identidade interna, e o Cloud Armor filtra tráfego HTTP na borda do balanceador.",
        "topic": "Sensitive Data Protection",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Sensitive Data Protection com templates de inspeção e desidentificação no Dataflow",
                true
            ],
            [
                "VPC Service Controls com perímetro cobrindo os projetos do pipeline de ponta a ponta",
                true
            ],
            [
                "Cloud IDS com endpoints nas sub-redes onde os workers do Dataflow executam o processamento",
                false
            ],
            [
                "Access Approval na pasta do pipeline para consentir previamente qualquer acesso de suporte do Google",
                false
            ],
            [
                "Cloud Armor com regras WAF no endpoint que recebe os arquivos dos laboratórios parceiros",
                false
            ]
        ]
    },
    {
        "statement": "Um banco precisa publicar um dataset analítico com CPF para o time de ciência de dados, mas o time de fraude deve conseguir reidentificar o cliente apenas em investigação autorizada. Qual recurso do Sensitive Data Protection usar?",
        "explanation": "A tokenização com infoType CPF substitui o valor por um token que só volta ao original com a chave de criptografia do banco, permitindo ao time de fraude reidentificar sob autorização formal. A máscara parcial e o hash são de mão única: o dado original se perde para a investigação. Remover a coluna e reconciliar fora da nuvem quebra a linha de auditoria e não escala. O Sensitive Data Protection entrega classificação e desidentificação com evidência de cobertura.",
        "topic": "Sensitive Data Protection",
        "domain": "Ensuring data protection",
        "options": [
            [
                "Tokenização por infoType CPF com chave de criptografia guardada pelo banco",
                true
            ],
            [
                "Máscara parcial fixa do CPF aplicada por view do BigQuery com função de regex",
                false
            ],
            [
                "Remoção da coluna de CPF e junção posterior com tabela mantida fora da nuvem",
                false
            ],
            [
                "Hash SHA-256 do CPF calculado por job do Dataflow antes da publicação do dataset",
                false
            ]
        ]
    },
    {
        "statement": "A política de criptografia de uma seguradora exige rotação anual das chaves de dados, sem interromper a leitura do que foi gravado com versões anteriores e sem trabalho manual por serviço. Como configurar?",
        "explanation": "O CMEK permite agendar a rotação no Cloud KMS: a nova versão passa a ser usada nas novas operações e as versões anteriores continuam descriptografando o que já foi gravado, sem reescrita nem interrupção. Reescrever objetos por script é custo e risco sem necessidade. O GMEK delega a chave ao serviço e não satisfaz a política de controle de chave do cliente. O CSEK exige o manejo manual da chave a cada operação e não escala para serviços de dados.",
        "topic": "Cloud KMS",
        "domain": "Ensuring data protection",
        "options": [
            [
                "CMEK com rotation schedule automático no Cloud KMS, mantendo versões anteriores",
                true
            ],
            [
                "Criação anual de chave nova por script, com reescrita completa dos objetos de cada bucket do projeto",
                false
            ],
            [
                "GMEK nos serviços, porque a rotação passa a ser responsabilidade do Google",
                false
            ],
            [
                "CSEK com uma chave nova enviada a cada job de leitura e gravação",
                false
            ]
        ]
    },
    {
        "statement": "Um pipeline do Cloud Build publicou uma imagem nova no Artifact Registry, mas o deploy no GKE falha com erro do Binary Authorization informando que a imagem não passou na validação de atestados. A política do cluster exige o atestado do time de release. Qual é a causa mais provável?",
        "explanation": "O Binary Authorization só libera imagens que cumprem a política de atestados; se o job de release não assinou a imagem nova com a chave do atestador exigido, o deploy é negado. A política não depende de tag imutável nem de indexação do registry. O modo dry run registra a violação sem bloquear o deploy, então um bloqueio real indica política em enforce. A correção está no passo de assinatura do pipeline, não no cluster.",
        "topic": "Binary Authorization",
        "domain": "Managing operations",
        "options": [
            [
                "O pipeline publicou sem gerar o atestado do atestador exigido pela política do cluster",
                true
            ],
            [
                "A imagem foi publicada com a tag latest e o Binary Authorization só valida tags imutáveis no projeto",
                false
            ],
            [
                "O cluster está com a política do Binary Authorization em dry run e bloqueia por engano",
                false
            ],
            [
                "O Artifact Registry ainda não terminou de indexar a imagem para o GKE",
                false
            ]
        ]
    },
    {
        "statement": "O time de SOC exporta logs de toda a organização para um dataset do BigQuery usando um sink agregado na organização. Um projeto novo, criado fora da pasta padrão, nunca teve logs no dataset, embora gere tráfego intenso de admin activity. O sink tem permissão de escrita no destino. O que verificar?",
        "explanation": "O sink agregado exporta apenas o que o filtro abrange; um projeto criado fora das pastas cobertas pelo filtro fica invisível para o SOC, mesmo com o destino e as permissões íntegros. Um sink no projeto novo não impede o sink da organização, que lê no nível da org. Os Data Access logs são opt-in, mas o cenário cita ausência total, inclusive do admin activity, que existe por padrão. A região do dataset não exclui projetos da exportação.",
        "topic": "Cloud Logging",
        "domain": "Managing operations",
        "options": [
            [
                "Se o filtro do sink agregado inclui a pasta ou o projeto novo no escopo exportado",
                true
            ],
            [
                "Se um sink no projeto novo captura os logs antes do sink agregado da organização exportar",
                false
            ],
            [
                "Se os Data Access logs do projeto novo foram habilitados um a um por serviço",
                false
            ],
            [
                "Se o dataset do BigQuery está na mesma região do projeto novo",
                false
            ]
        ]
    },
    {
        "statement": "O Security Command Center vem gerando findings de configuração insegura espalhados por dezenas de projetos, e vários ficam semanas abertos porque nenhum time se reconhece como dono. O time de segurança quer que cada finding chegue ao time responsável no momento da detecção. O que configurar?",
        "explanation": "As notificações do Security Command Center entregam cada finding em tempo real por Pub/Sub, e o filtro por projeto ou pasta permite rotear ao plantão responsável assim que a detecção nasce. O CSV semanal atrasa a triagem e mantém a dependência de distribuição manual. Ampliar Security Admin para os líderes cria superfície de risco sem resolver o roteamento. Silenciar findings esconde o risco em vez de atribuí-lo a um dono.",
        "topic": "Security Command Center",
        "domain": "Managing operations",
        "options": [
            [
                "Notificações do SCC para Pub/Sub filtrando por projeto, com roteamento ao plantão de cada pasta",
                true
            ],
            [
                "Exportação semanal dos findings em CSV por pasta, para o líder de cada área distribuir manualmente as pendências",
                false
            ],
            [
                "Conceder o papel de Security Admin a todos os líderes para que acompanhem os próprios findings",
                false
            ],
            [
                "Silenciar findings sem dono conhecido até o inventário de recursos ser concluído",
                false
            ]
        ]
    },
    {
        "statement": "Uma varejista avaliou o Security Command Center para a frota de projetos. Ela precisa de findings de configuração do Security Health Analytics e de detecção de ameaças em tempo real nas contas e nas VMs, e não vê valor em attack path simulation nem nos recursos avançados do tier superior. Qual assinatura atende com o menor custo?",
        "explanation": "O tier Premium entrega os findings de configuração do Security Health Analytics e a detecção de ameaças do Event Threat Detection que o cenário pede, sem pagar pelos recursos avançados do Enterprise. O Standard cobre o essencial de configuração, mas deixa de fora a detecção de ameaças em tempo real. O Enterprise atende e custa mais por capacidade que a varejista declarou não usar. O Google Security Operations é plataforma de operação de segurança, não substituto do tier do SCC.",
        "topic": "Security Command Center",
        "domain": "Managing operations",
        "options": [
            [
                "Security Command Center Premium, com SHA e Event Threat Detection ativos",
                true
            ],
            [
                "Security Command Center Standard, porque os findings de configuração já bastam",
                false
            ],
            [
                "Security Command Center Enterprise, para garantir toda a cobertura disponível",
                false
            ],
            [
                "Google Security Operations, substituindo o SCC como fonte de detecção",
                false
            ]
        ]
    },
    {
        "statement": "O time de resposta a incidentes detectou, em tempo real, uma conta de serviço de um projeto de workload copiando objetos de um bucket sensível para um projeto desconhecido fora da organização. A cópia continua acontecendo. Quais duas ações contêm o dano primeiro? (Selecione DUAS opções.)",
        "explanation": "Desabilitar a conta de serviço corta na hora as credenciais em uso, e revogar os papéis IAM remove o acesso mesmo que exista token vivo, contendo a exfiltração em andamento. A forense com snapshot preserva evidência, mas não interrompe a cópia. O caso com o Google é caminho de investigação, não de contenção imediata. Esperar a janela de mudança enquanto o dado sai é o oposto de resposta a incidente; o perímetro é desenho preventivo para depois da contenção.",
        "topic": "Resposta a incidentes",
        "domain": "Managing operations",
        "options": [
            [
                "Desabilitar a conta de serviço e revogar as chaves e tokens em uso imediatamente",
                true
            ],
            [
                "Revogar os papéis IAM da conta de serviço no bucket e no projeto de origem",
                true
            ],
            [
                "Coletar snapshot de disco das VMs do projeto para análise forense posterior",
                false
            ],
            [
                "Abrir um caso de suporte crítico com o Google para rastrear o projeto de destino da cópia",
                false
            ],
            [
                "Aguardar a janela de mudança aprovada para aplicar o perímetro de VPC Service Controls no projeto",
                false
            ]
        ]
    },
    {
        "statement": "Uma consultoria de risco precisa acessar, por 30 dias, apenas dois datasets específicos de um projeto de dados do cliente. O acesso não pode valer para os demais datasets nem depois do prazo, e a concessão deve acabar sozinha ao fim do contrato. Como conceder?",
        "explanation": "A IAM Condition limita o papel BigQuery Data Viewer aos recursos dos dois datasets e define a data de expiração, revogando sozinha ao fim do prazo sem passo manual. O papel no projeto expõe os demais datasets e depende de revogação manual. O entitlement do Privileged Access Manager resolve prazo e aprovação, mas com papel de projeto mantém o escopo largo demais. Views autorizadas com domínio externo abrem o dado sem prazo nem trilha de concessão.",
        "topic": "IAM Conditions",
        "domain": "Configuring access",
        "options": [
            [
                "Papel BigQuery Data Viewer com IAM Condition por dataset e data de expiração",
                true
            ],
            [
                "Papel BigQuery Data Viewer no projeto, revogado manualmente ao fim do contrato",
                false
            ],
            [
                "Entitlement do Privileged Access Manager com papel de Job User em todo o projeto",
                false
            ],
            [
                "View autorizada por dataset, compartilhada com o domínio da consultoria",
                false
            ]
        ]
    },
    {
        "statement": "Um banco com data center conectado por Cloud Interconnect quer que servidores on-premises consumam as APIs do Google Cloud apenas por caminho privado, e o time de segurança pretende cercar em seguida esses serviços com VPC Service Controls. Qual VIP configurar como destino das rotas?",
        "explanation": "O VIP restricted.googleapis.com expõe somente as APIs compatíveis com VPC Service Controls, e com a rota anunciada pelo Cloud Router o host on-premises alcança as APIs por caminho privado, pronto para o perímetro. O private.googleapis.com dá acesso privado, mas não filtra os serviços incompatíveis com o perímetro, quebrando a intenção do VPC-SC. O VIP público atravessa a internet. O proxy no data center complica o caminho e não participa do perímetro.",
        "topic": "VPC Service Controls",
        "domain": "Securing communications and establishing boundary protection",
        "options": [
            [
                "restricted.googleapis.com, anunciado pelo Cloud Router, com saída para a internet negada",
                true
            ],
            [
                "private.googleapis.com, porque o VIP privado já basta para o perímetro do VPC Service Controls",
                false
            ],
            [
                "O VIP público das APIs, protegido por firewall do data center do banco",
                false
            ],
            [
                "googleapis.com com DNS condicional e inspeção por proxy no data center",
                false
            ]
        ]
    }
];
