// Seed da trilha Google Cloud Professional Security Engineer. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-gcp-security-engineer.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "Google Cloud Professional Security Engineer";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "avancado";
const DESCRICAO = "Trilha para a certificação Professional Cloud Security Engineer: identidade com Cloud Identity, SSO e Workforce Identity Federation, contas de serviço e chaves, autorização com IAM e organization policies, rede e perímetro com Cloud NGFW, Cloud Armor e VPC Service Controls, proteção de dados com SDP, KMS e Confidential Computing, operações com Security Command Center e compliance com Assured Workloads. Alinhada às 5 seções oficiais da prova.";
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
        "titulo": "Módulo 1 - Identidade na nuvem",
        "aulas": [
            {
                "titulo": "Cloud Identity e o diretório",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud Identity e o diretório\n\nA seção **Configuring access** responde por 25% do exame e começa antes de qualquer papel IAM: começa no diretório de identidades. Nesta aula você entende onde nascem as contas que acessam o Google Cloud, como ligar o Active Directory da empresa a esse diretório e por que a conta super admin é o ativo mais sensível de todo o desenho."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três pontos: **Cloud Identity** como fonte das identidades mesmo sem Workspace, o **GCDS** sincronizando do Active Directory e o **super admin** protegido. Linha de raciocínio: diretório primeiro, papel IAM depois."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Cloud Identity: o diretório das identidades\n\nO **Cloud Identity** é o serviço de identidade do Google (IDaaS, Identity as a Service): um diretório de usuários e grupos gerenciado pelo Admin console, que serve de fonte para login nos serviços Google e no Google Cloud.\n\nEle existe **com ou sem o Google Workspace**. Sem Workspace, a empresa não tem Gmail corporativo, mas tem contas `nome@empresa.com.br` capazes de autenticar no Google Cloud, receber papéis IAM e entrar em grupos. É a resposta para o cenário clássico: a empresa só tem nuvem, não tem e-mail do Google, e ainda precisa de identidade gerenciada.\n\nSobre edições, o essencial para a prova: a edição gratuita cobre o diretório e o controle de acesso; a edição gratuita já cobre o endpoint management fundamental; a Premium acrescenta o endpoint management avançado, políticas de segurança de dispositivo e acesso contextual. Não precisa decorar a lista de recursos, e sim qual camada é o diretório em si."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Domínio verificado e a organização\n\nA conta do Cloud Identity nasce da **verificação de domínio**: a empresa prova que é dona de `empresa.com.br`, tipicamente com um registro DNS (TXT) que o Google consulta. Só quem controla o DNS do domínio consegue criar a conta.\n\nA verificação importa porque a **organização** do Google Cloud fica ligada a esse domínio. Criada a conta, existe o nó de organização dentro do qual os projetos nascem, as organization policies herdam e os papéis se aplicam às identidades do diretório. Sem diretório com domínio verificado, os projetos ficam soltos, sem dono de política, e as pessoas acessam com contas fora do controle da empresa."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# A organização nasce do domínio verificado no Cloud Identity\ngcloud organizations list\n\n# Quem administra a organização (papéis no nó raiz)\ngcloud organizations get-iam-policy organizations/123456789012\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O super admin e sua proteção\n\nO **super admin** é a conta com controle total do diretório no Admin console: cria e apaga usuários, define a política de senha e de 2SV, administra grupos. Com o diretório comprometido, o atacante apaga ou sequestra identidades e, em cascata, toma o controle da organização do Google Cloud.\n\nAs práticas que a prova espera:\n\n1. **Conta separada, sem uso diário**: o super admin existe para emergência (break glass), guardada com credenciais em cofre.\n2. **2SV forte desde a criação**: security key, não SMS.\n3. **Poucos super admins**: o resto da administração é delegada com papéis administrativos menores.\n4. **Monitoramento**: ações do super admin aparecem nos audit logs do Admin console."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o super admin não é um papel IAM como `roles/owner`. Ele vive no diretório, e a proteção dele é 2SV com security key e conta de emergência, não uma política IAM no projeto."
                    },
                    {
                        "type": "text",
                        "value": "## 4. GCDS: sincronizando do Active Directory\n\nO **Google Cloud Directory Sync (GCDS)** é a ferramenta que sincroniza usuários, grupos e perfis de um **Active Directory ou LDAP** para o Cloud Identity. O AD continua sendo a fonte de verdade; a sincronização é **unidirecional**, o Google nunca escreve de volta.\n\nO que ele faz:\n\n- **Regras de mapeamento**: cada atributo LDAP vira um campo Google (por exemplo, `userPrincipalName` vira o e-mail da conta).\n- **Filtros**: sincronizar só uma OU, excluir contas de serviço ou de terceiros.\n- **Provisionamento e desprovisionamento**: funcionário desativado no AD é suspenso ou apagado no Google na sincronização seguinte, conforme a regra configurada.\n\nO que ele não faz: **não sincroniza senhas**. O GCDS replica identidades, não credenciais. Quem valida a senha do usuário é o SSO com SAML, assunto da próxima aula. A ferramenta roda agendada, de hora em hora ou no ritmo que a empresa definir, em uma máquina sua."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"O que é\",\"Papel na arquitetura\"],[\"Cloud Identity\",\"diretório de usuários e grupos (IDaaS)\",\"fonte das identidades do Google Cloud\"],[\"Domínio verificado\",\"prova de posse por registro DNS\",\"amarra a organização ao domínio da empresa\"],[\"Super admin\",\"conta com controle total do diretório\",\"uso de emergência, 2SV com security key\"],[\"GCDS\",\"sincronização unidirecional do AD/LDAP\",\"provisiona e desprovisiona identidades\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Cloud Identity é o diretório, com ou sem Workspace; sem ele, não há identidade corporativa no Google Cloud.\n- O domínio verificado cria a amarra entre empresa, diretório e organização.\n- Super admin: conta de emergência, separada, com security key; quanto menos, melhor.\n- GCDS sincroniza AD/LDAP para o Google em mão única, sem senha; desprovisionamento automático no desligamento."
                    }
                ],
                "questions": [
                    {
                        "statement": "A empresa quer contas corporativas para acessar o Google Cloud, mas não usa o Google Workspace. Qual serviço fornece o diretório dessas identidades?",
                        "difficulty": "facil",
                        "explanation": "O Cloud Identity existe sem o Workspace e já entrega o diretório de usuários e grupos para login no Google Cloud. Workspace seria necessário para e-mail corporativo, e contas pessoais ou servidores próprios fogem do controle centralizado que o cenário pede.",
                        "options": [
                            {
                                "text": "Cloud Identity, que existe sem o Workspace",
                                "isCorrect": true
                            },
                            {
                                "text": "Compute Engine com um servidor LDAP próprio",
                                "isCorrect": false
                            },
                            {
                                "text": "Gmail com as contas pessoais dos funcionários",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma organização sem domínio verificado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o Google Cloud Directory Sync (GCDS) faz?",
                        "difficulty": "facil",
                        "explanation": "O GCDS sincroniza usuários, grupos e perfis do Active Directory ou LDAP para o Cloud Identity, em mão única. Ele não transporta senhas e não participa da autenticação, que fica com o SSO SAML.",
                        "options": [
                            {
                                "text": "Sincroniza as senhas dos usuários do Google para o Active Directory",
                                "isCorrect": false
                            },
                            {
                                "text": "Sincroniza usuários e grupos do AD/LDAP para o Cloud Identity",
                                "isCorrect": true
                            },
                            {
                                "text": "Substitui o IdP na autenticação SAML do domínio",
                                "isCorrect": false
                            },
                            {
                                "text": "Replica as políticas IAM da organização para o AD",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o papel da verificação de domínio na criação da organização do Google Cloud?",
                        "difficulty": "medio",
                        "explanation": "Verificar o domínio prova a posse dele e cria a amarra entre a empresa, o diretório do Cloud Identity e o nó de organização. Faturamento e contas Gmail não dependem dessa verificação para existir.",
                        "options": [
                            {
                                "text": "Ligar a organização ao domínio e às identidades do diretório",
                                "isCorrect": true
                            },
                            {
                                "text": "Habilitar o faturamento consolidado dos projetos da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Liberar o acesso anônimo aos recursos públicos da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Transformar contas gmail.com em contas corporativas automáticas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual conjunto de práticas protege a conta super admin do diretório?",
                        "difficulty": "medio",
                        "explanation": "O super admin deve ser uma conta separada, usada só em emergência, com 2SV por security key. Uso diário, compartilhamento de senha ou ausência de segundo fator ampliam a superfície de sequestro do diretório inteiro.",
                        "options": [
                            {
                                "text": "Conta separada, uso só de emergência e 2SV com security key",
                                "isCorrect": true
                            },
                            {
                                "text": "Uso diário pela equipe de suporte com senha rotativa",
                                "isCorrect": false
                            },
                            {
                                "text": "Compartilhamento controlado da senha entre administradores",
                                "isCorrect": false
                            },
                            {
                                "text": "Login liberado só de IPs internos, sem segundo fator",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa usa Active Directory como fonte de verdade: quer todos os funcionários no diretório do Cloud Identity, com e-mail e grupos, e a senha validada apenas no AD. Qual desenho atende?",
                        "difficulty": "dificil",
                        "explanation": "O GCDS provisiona as identidades no diretório e o SSO SAML delega a autenticação ao AD, o par clássico. A Workforce Identity Federation não cria usuário no diretório, então não atende quem precisa de e-mail e grupos Google, e o GCDS não replica senha nenhuma.",
                        "options": [
                            {
                                "text": "GCDS provisiona as identidades e o SSO SAML autentica no AD",
                                "isCorrect": true
                            },
                            {
                                "text": "Workforce Identity Federation com workforce pool apontando ao AD",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicar os hashes de senha do AD com o GCDS",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar contas manuais com troca de senha obrigatória",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "SSO com SAML e Workforce Identity Federation",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# SSO com SAML e Workforce Identity Federation\n\nDuas formas de levar a autenticação da empresa para o Google Cloud: espelhar as identidades no diretório e autenticar por SAML, ou federar direto, sem criar usuário nem credencial no Google. A prova alterna entre as duas o tempo todo, e escolher errado é perder a questão inteira."
                    },
                    {
                        "type": "quote",
                        "value": "A pista está no requisito: precisa de e-mail e grupos Google é **GCDS + SSO SAML**; basta acesso ao Google Cloud sem duplicar identidade é **Workforce Identity Federation**, com credenciais de curta duração."
                    },
                    {
                        "type": "text",
                        "value": "## 1. SSO com SAML 2.0: o Google como service provider\n\nNo SSO com SAML, o Google entra como **service provider (SP)** e o provedor de identidade da empresa (**AD FS, Okta, Ping, Azure AD**) valida a senha. O perfil de SSO é configurado por domínio no Admin console: você cadastra o certificado do IdP, a URL de destino e o Entity ID; o lado do IdP recebe a ACS URL e o Entity ID do Google.\n\nO fluxo: o usuário pede login, o Google redireciona para o IdP, o IdP autentica e devolve uma assertion SAML assinada, o Google valida a assinatura e abre a sessão. A senha corporativa nunca passa pelo Google.\n\nPonto que fecha o desenho: os usuários continuam existindo no diretório do Cloud Identity, provisionados pelo GCDS. O SAML substitui a senha Google no momento do login; a identidade em si é espelhada."
                    },
                    {
                        "type": "quote",
                        "value": "O par clássico cobrado em prova: **GCDS cria a identidade, SSO SAML cuida do login**. Se o enunciado menciona e-mail corporativo, grupos do diretório ou licenças Workspace, a resposta vive nesse mundo."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Workforce Identity Federation\n\nA **Workforce Identity Federation** inverte a lógica: funcionários acessam o Google Cloud **direto pelo IdP externo** (Okta, Azure AD, qualquer provedor OIDC ou SAML 2.0), **sem sincronizar usuários** com GCDS e **sem criar credencial no Google**, ou seja, sem senha Google nenhuma.\n\nA estrutura tem duas peças:\n\n- O **workforce pool**, criado dentro da organização, que agrupa as identidades federadas.\n- Os **providers**, um por IdP, com o emissor OIDC ou o metadata SAML e o mapeamento de atributos.\n\nNo login federado, seja pelo console específico do workforce pool, seja pela CLI, o Google emite **credenciais de curta duração** para a pessoa trabalhar. Do lado IAM, as identidades federadas recebem papéis como qualquer outra: o que muda é de onde elas vêm e quanto tempo a credencial dura."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Atributos e mapeamento\n\nO IdP entrega uma assertion (OIDC chama de claim set) com atributos: `sub`, grupos, departamento, e-mail. O **attribute mapping** liga cada um a um atributo Google:\n\n- `google.subject`: o identificador único da identidade federada.\n- `google.groups`: os grupos, que permitem conceder papel ao conjunto.\n\nÉ possível ainda declarar atributos próprios e usar uma **attribute condition** para restringir o acesso, por exemplo, só entra quem tem `department` igual a Engenharia. Papel para o grupo federado usa o formato `principalSet://goog/group/`, apontando ao valor do claim de grupo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Criar o pool na organização\ngcloud iam workforce-pools create corp \\\n  --organization=organizations/123456789012 \\\n  --location=global \\\n  --display-name=\"Funcionarios\"\n\n# Provedor OIDC apontando ao Okta com mapeamento de atributos\ngcloud iam workforce-pools providers create-oidc okta \\\n  --workforce-pool=corp --location=global \\\n  --issuer-uri=\"https://exemplo.okta.com/oauth2/default\" \\\n  --attribute-mapping=\"google.subject=assertion.sub,google.groups=assertion.groups\"\n\n# Papel para o grupo que chega no claim de grupos\ngcloud projects add-iam-policy-binding proj-dados \\\n  --member=\"principalSet://goog/group/eng-dados\" \\\n  --role=\"roles/bigquery.dataViewer\"\n```"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"sub\": \"ana@empresa.com.br\",\n  \"groups\": [\"eng-dados\", \"plantao-dados\"],\n  \"department\": \"Engenharia de Dados\"\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "Na assertion acima, `assertion.sub` alimenta o `google.subject` e `assertion.groups` alimenta o `google.groups`. O grupo `eng-dados` do claim é o mesmo valor usado no `principalSet` do exemplo anterior."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Requisito do cenário\",\"Conceito\",\"Caminho\"],[\"E-mail e grupos Google para todos\",\"identidade espelhada no diretório\",\"GCDS + SSO SAML\"],[\"Acesso ao Google Cloud sem duplicar identidade\",\"federação direta\",\"Workforce Identity Federation\"],[\"Senha validada sempre no IdP com diretório espelhado\",\"autenticação delegada\",\"SSO SAML\"],[\"Credenciais curtas para pessoas\",\"tokens de curta duração\",\"Workforce Identity Federation\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Resumo da aula\n\n- SSO SAML: Google é service provider, o IdP valida a senha, identidades espelhadas por GCDS.\n- Workforce Identity Federation: pool e provider na organização, sem GCDS e sem senha Google.\n- Attribute mapping liga claims do IdP a `google.subject` e `google.groups`; condition restringe por atributo.\n- Grupos federados recebem papéis via `principalSet://goog/group/`."
                    }
                ],
                "questions": [
                    {
                        "statement": "No SSO com SAML 2.0 para os serviços Google, quem valida a senha do funcionário?",
                        "difficulty": "facil",
                        "explanation": "No SAML, o Google é o service provider e o IdP da empresa valida a senha. O GCDS sincroniza identidades e o navegador apenas transporta a assertion assinada.",
                        "options": [
                            {
                                "text": "O IdP da empresa, como Okta ou AD FS",
                                "isCorrect": true
                            },
                            {
                                "text": "O Google, como service provider do fluxo",
                                "isCorrect": false
                            },
                            {
                                "text": "O GCDS, no momento da sincronização",
                                "isCorrect": false
                            },
                            {
                                "text": "O navegador, com um certificado local do usuário",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que a Workforce Identity Federation elimina no acesso de funcionários ao Google Cloud?",
                        "difficulty": "facil",
                        "explanation": "A federação de força de trabalho dispensa o espelhamento de usuários no diretório e a criação de credencial no Google. Papéis IAM continuam existindo e a autenticação segue no provedor externo.",
                        "options": [
                            {
                                "text": "Sincronizar usuários e criar credenciais no Google",
                                "isCorrect": true
                            },
                            {
                                "text": "Conceder papéis IAM a grupos vindos do IdP",
                                "isCorrect": false
                            },
                            {
                                "text": "Autenticar o usuário no provedor de identidade",
                                "isCorrect": false
                            },
                            {
                                "text": "Exigir MFA configurado no provedor externo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O papel de leitor de dados foi concedido ao conjunto de identidades do grupo eng-dados, que chega como claim de grupo do Okta em um workforce pool. O que sustenta essa concessão?",
                        "difficulty": "medio",
                        "explanation": "O mapeamento `google.groups` a partir do claim de grupos do IdP transforma o atributo em conjunto autorizável, endereçado por `principalSet://goog/group/`. Firewall, GCDS ou senha não participam de concessão IAM federada.",
                        "options": [
                            {
                                "text": "O mapeamento google.groups a partir do claim de grupos",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma allowlist de firewall da organização liberando o Okta",
                                "isCorrect": false
                            },
                            {
                                "text": "O GCDS espelhando o grupo no Cloud Identity",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma senha dedicada criada para o grupo federado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa usa Azure AD e quer acesso ao Google Cloud para os engenheiros sem espelhar usuários no diretório do Cloud Identity. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "Workforce Identity Federation com um provedor OIDC no pool dá acesso ao Google Cloud direto pelo Azure AD, sem conta espelhada. GCDS e SSO SAML pressupõem identidade no diretório, que o cenário descarta.",
                        "options": [
                            {
                                "text": "Workforce Identity Federation com provedor OIDC no pool",
                                "isCorrect": true
                            },
                            {
                                "text": "GCDS sincronizando os usuários vindos do Azure AD",
                                "isCorrect": false
                            },
                            {
                                "text": "SSO SAML com perfil de login por domínio no Admin console",
                                "isCorrect": false
                            },
                            {
                                "text": "Contas manuais com senha forte e troca trimestral",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A auditoria exige que nenhum humano tenha credencial de longa duração no Google Cloud; login e MFA continuam no Okta. Qual mudança atende?",
                        "difficulty": "dificil",
                        "explanation": "Federar por workforce pool emite credenciais de curta duração a cada acesso, com autenticação e MFA no Okta. Senhas rotativas continuam sendo credencial longa, e chave de conta de serviço é para aplicações, não para pessoas.",
                        "options": [
                            {
                                "text": "Federar por workforce pool com tokens de curta duração",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar senhas longas com expiração de 90 dias por usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar as senhas por chaves de conta de serviço por pessoa",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter as senhas e exigir TOTP obrigatório para todos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Ciclo de vida de usuários e grupos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Ciclo de vida de usuários e grupos\n\nIdentidade mal gerida apodrece: conta de quem saiu ainda loga, papel concedido a pessoa que trocou de área, grupo que ninguém sabe para que serve. A prova cobra o ciclo de vida como automação: entrar, mover e sair da empresa sem toque manual, e conceder acesso por grupo."
                    },
                    {
                        "type": "quote",
                        "value": "Três verbos: **criar** (joiner), **mover** (troca de função muda membresia, não política IAM) e **desligar** (leaver suspende a conta). E uma regra de ouro: **papel para grupo, nunca para pessoa**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Joiner, mover, leaver\n\nO ciclo clássico de identidade aplica-se ao diretório do Cloud Identity como a qualquer outro:\n\n- **Joiner**: a conta nasce no AD (ou no IdP), o GCDS ou o SCIM provisiona no Google, e a pessoa entra nos grupos da sua função.\n- **Mover**: mudou de área, sai dos grupos antigos e entra nos novos; as permissões acompanham os grupos, sem ninguém editar política IAM.\n- **Leaver**: a conta é suspensa; o acesso morre na mesma hora em que a fonte de verdade desativa o usuário.\n\nA regra operacional que a prova testa: o diretório é a fonte, o provisionamento é automático, e nenhuma etapa depende de alguém lembrar de remover acesso na mão."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Evento\",\"Ação no diretório\",\"Efeito no acesso\"],[\"Joiner\",\"criar usuário e membresias por sincronização\",\"acesso nasce junto com a conta\"],[\"Mover\",\"trocar grupos conforme a nova função\",\"permissões seguem os grupos\"],[\"Leaver\",\"suspender a conta na saída\",\"login bloqueado, dados preservados\"],[\"Retenção cumprida\",\"apagar a conta após política interna\",\"identidade removida do diretório\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Suspender x apagar\n\nSuspender a conta bloqueia o login imediatamente e preserva tudo: e-mails, arquivos, membresias, histórico de auditoria. Apagar remove a identidade e, com ela, a possibilidade de investigar o que aquela conta fez.\n\nEm incidente, a sequência é suspender primeiro, investigar depois, apagar por último, quando a política de retenção permitir. Suspender também é reversível: férias longas, licença médica, investigação arquivada."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Automação com a API Directory\n\nA **API Directory do Admin SDK** automatiza o ciclo: criar usuário, suspender, reativar, apagar, gerenciar membresias. É ela que os sistemas de RH e os scripts de desligamento chamam. O mesmo endpoint `users.update` também carrega o campo `changePasswordAtNextLogin`, que força a troca de senha no próximo acesso e reaparece na aula de autenticação."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Suspender a conta de um desligado pela API Directory\ncurl -X PUT \\\n  \"https://admin.googleapis.com/admin/directory/v1/users/ana@empresa.com.br\" \\\n  -H \"Authorization: Bearer $TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"suspended\": true}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Provisionamento com SCIM\n\nQuando a fonte de verdade é um IdP moderno como Okta ou Azure AD, o provisionamento usa **SCIM**: o IdP envia criação, atualização e desligamento por protocolo padrão, sem GCDS, que nasceu para AD e LDAP.\n\nO efeito é o mesmo do GCDS, com sinal invertido de origem: o desligamento no IdP derruba a conta no Google na mesma sincronização. Na prova, GCDS aparece ligado a AD/LDAP; SCIM aparece ligado a IdP em nuvem."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de decisão: a empresa não tem AD, as identidades vivem no Okta, e tudo deve ser automático. A resposta é provisionamento SCIM, não GCDS, e nunca conta manual."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Grupos como unidade de concessão\n\nConceder papel IAM a uma pessoa amarra a política à identidade de quem um dia sai; conceder ao grupo transfere o problema para o diretório, onde nasce a membresia. Mover alguém de função passa a ser edição de grupo, e a revisão de acesso vira revisão de membresia.\n\nOs grupos do Cloud Identity são identidades IAM de pleno direito: entram em políticas de projeto, pasta e organização com `group:` no membro."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Grupo pelo gcloud (Cloud Identity)\ngcloud identity groups create time-dados@empresa.com.br \\\n  --organization=organizations/123456789012 \\\n  --display-name=\"Time de Dados\"\n\n# Membro no grupo\ngcloud identity groups memberships add \\\n  --group-email=time-dados@empresa.com.br \\\n  --member-email=ana@empresa.com.br\n\n# O papel vai para o grupo, não para a pessoa\ngcloud projects add-iam-policy-binding proj-dados \\\n  --member=\"group:time-dados@empresa.com.br\" \\\n  --role=\"roles/bigquery.dataViewer\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Joiner cria, mover troca grupo, leaver suspende; a fonte de verdade comanda tudo.\n- Suspender preserva e bloqueia; apagar é o último passo, depois da retenção.\n- API Directory automatiza; SCIM provisiona a partir de IdPs em nuvem, GCDS a partir de AD/LDAP.\n- Papel para grupo: mover pessoa é editar membresia, não política IAM."
                    }
                ],
                "questions": [
                    {
                        "statement": "Por que a concessão de papéis IAM deve mirar grupos, e não pessoas?",
                        "difficulty": "facil",
                        "explanation": "Com papel no grupo, mover alguém é editar membresia no diretório e a política IAM fica estável. Pessoas podem receber papéis normalmente, e grupos não carregam permissão menor por serem grupos.",
                        "options": [
                            {
                                "text": "A membresia muda no diretório, sem editar a política IAM",
                                "isCorrect": true
                            },
                            {
                                "text": "Grupos recebem automaticamente menos permissões que pessoas",
                                "isCorrect": false
                            },
                            {
                                "text": "Contas de pessoa não podem receber papéis em projetos",
                                "isCorrect": false
                            },
                            {
                                "text": "O IAM só aceita grupos como membros de uma política",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um colaborador desligado teve a conta desativada no Active Directory, e o GCDS roda a cada hora. O que acontece com o acesso dele no Google Cloud?",
                        "difficulty": "medio",
                        "explanation": "Como o AD é a fonte de verdade, a próxima sincronização suspende ou apaga a conta no Google, conforme a regra configurada. O GCDS altera contas sim, e não espera expiração de senha.",
                        "options": [
                            {
                                "text": "A conta é suspensa ou apagada na próxima sincronização",
                                "isCorrect": true
                            },
                            {
                                "text": "Nada muda, porque o GCDS não altera contas existentes",
                                "isCorrect": false
                            },
                            {
                                "text": "O acesso continua válido até a senha corporativa expirar",
                                "isCorrect": false
                            },
                            {
                                "text": "O GCDS arquiva a conta em uma OU de leitura",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em uma investigação de incidente, o time precisa cortar o acesso de um suspeito preservando os dados da conta. Qual ação atende?",
                        "difficulty": "medio",
                        "explanation": "Suspender bloqueia o login na hora e preserva dados, membresias e trilha de auditoria. Apagar destrói a evidência, e trocar senha ou remover de grupos não corta sessões e acessos existentes de forma imediata.",
                        "options": [
                            {
                                "text": "Suspender a conta: bloqueia o login e preserva os dados",
                                "isCorrect": true
                            },
                            {
                                "text": "Apagar a conta para cortar o acesso imediatamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a senha da conta e avisar o usuário por e-mail",
                                "isCorrect": false
                            },
                            {
                                "text": "Remover o usuário de todos os grupos do diretório",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual comando cria um grupo no Cloud Identity pela CLI?",
                        "difficulty": "facil",
                        "explanation": "O grupo de identidade nasce com `gcloud identity groups create`, apontando a organização. O grupo só recebe papel depois, com `add-iam-policy-binding`, e não existe `gcloud iam groups`.",
                        "options": [
                            {
                                "text": "gcloud identity groups create com o e-mail do grupo",
                                "isCorrect": true
                            },
                            {
                                "text": "gcloud iam groups create com o id da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud services enable identity.googleapis.com",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud projects add-iam-policy-binding no projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa não tem Active Directory: as identidades vivem no Okta, que deve provisionar e desprovisionar contas no Cloud Identity automaticamente. Qual mecanismo?",
                        "difficulty": "dificil",
                        "explanation": "O provisionamento SCIM do Okta cria, atualiza e desativa contas no diretório do Google de forma automática. O GCDS serve para AD e LDAP, e o SSO SAML autentica, mas não provisiona identidade nenhuma.",
                        "options": [
                            {
                                "text": "Provisionamento SCIM do Okta para o diretório Google",
                                "isCorrect": true
                            },
                            {
                                "text": "GCDS instalado em uma VM apontando para o Okta",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação agendada de CSV com script de carga",
                                "isCorrect": false
                            },
                            {
                                "text": "SSO SAML com criação de usuário no primeiro login",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Autenticação: 2SV, senhas e sessões",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Autenticação: 2SV, senhas e sessões\n\nCom o diretório pronto, a prova pergunta como as credenciais humanas são protegidas: segundo fator, política de senha e duração de sessão. São controles do Admin console aplicados por unidade organizacional, e o exame gosta de cenários de phishing e de computador compartilhado."
                    },
                    {
                        "type": "quote",
                        "value": "Hierarquia que o Google defende: **security key resiste a phishing**, TOTP e SMS não. E o enforcement de 2SV é gradual: permitir inscrição, aplicar por unidade, com período de graça."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os fatores de 2SV\n\nA **2-Step Verification (2SV)** soma um segundo fator à senha. Os métodos que importam na prova:\n\n- **TOTP**: código de 6 dígitos gerado no app autenticador, válido por janela curta.\n- **Security key (FIDO2)**: o desafio criptográfico fica amarrado ao domínio real do login; a página falsa do phishing não consegue reproduzir.\n- **Prompt no celular** e **SMS**: convenientes, porém capturáveis por engenharia social.\n\nA distinção decisiva é a resistência a phishing: security key tem, os métodos baseados em código digitável não. Quando o enunciado descreve página clonada capturando o código TOTP, a resposta é migrar o segundo fator para security key, não alongar o código."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Método\",\"Como funciona\",\"Resistente a phishing\"],[\"Security key (FIDO2)\",\"desafio criptográfico amarrado ao domínio\",\"sim\"],[\"TOTP\",\"código de 6 dígitos do app autenticador\",\"não\"],[\"Prompt no celular\",\"aprovação em dispositivo pareado\",\"não\"],[\"SMS ou voz\",\"código enviado pela operadora\",\"não\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Enforcement pela política\n\nA 2SV é imposta pelo Admin console, **por unidade organizacional (OU)**, e o desenho de implantação é cobrado:\n\n1. Primeiro, **permitir que os usuários ativem** a verificação em duas etapas e cadastrar os métodos.\n2. Depois, **obrigar**, escolhendo os métodos aceitos (exigir security key para administradores).\n3. Usar o **período de graça** para que quem não terminou o cadastro não perca o acesso de supetão.\n\nAplicar primeiro a uma OU piloto e depois ao domínio inteiro é o caminho de menor impacto. Para super admins, a régua é mais alta: security key obrigatória desde a criação da conta."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: 2SV protege o login, não substitui política de senha nem sessão. Enunciado que mistura os três controles cobra a combinação, e não um único recurso."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Política de senha\n\nNo Admin console, a política de senha define comprimento mínimo, exigências de complexidade, expiração e proibição de reuso. A direção moderna, e que a prova respeita, é senha longa em vez de troca compulsória: expiração curta gera senha fraca derivada da anterior.\n\nPara o caso pontual de senha suspeita, a API Directory força a troca no próximo login com `changePasswordAtNextLogin`, sem esperar a expiração da política."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Forçar troca de senha no próximo login (API Directory)\ncurl -X PUT \\\n  \"https://admin.googleapis.com/admin/directory/v1/users/ana@empresa.com.br\" \\\n  -H \"Authorization: Bearer $TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"changePasswordAtNextLogin\": true}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Sessões e reautenticação\n\nO **session length control** define por serviço, no Admin console, quanto tempo a sessão dura antes de novo login. É o controle para computadores compartilhados e estações de atendimento: sessão curta reduz a janela em que uma aba aberta expõe dados.\n\nA **reautenticação** complementa: ações sensíveis pedem confirmação da senha mesmo com a sessão viva, por exemplo ao visualizar os códigos de backup da 2SV. Sessão curta é atrito calculado; equilibre com o risco do ambiente, e nunca a use como desculpa para dispensar o segundo fator."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Security key (FIDO2) é o único fator listado resistente a phishing; TOTP, prompt e SMS não são.\n- Enforcement de 2SV é por OU, com período de graça; super admin exige security key.\n- Política de senha favorece comprimento; troca pontual via `changePasswordAtNextLogin`.\n- Session length control encurta a sessão por serviço; reautenticação protege ações sensíveis."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual método de segundo fator é resistente a phishing?",
                        "difficulty": "facil",
                        "explanation": "A security key com FIDO2 amarra o desafio criptográfico ao domínio real, então a página clonada não serve. TOTP, SMS e perguntas de segurança são todos digitáveis e capturáveis.",
                        "options": [
                            {
                                "text": "Security key com FIDO2",
                                "isCorrect": true
                            },
                            {
                                "text": "Código TOTP de seis dígitos",
                                "isCorrect": false
                            },
                            {
                                "text": "Código de uso único recebido por SMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Pergunta de segurança complementar",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como implantar a 2SV obrigatória para todo o domínio com o menor impacto?",
                        "difficulty": "facil",
                        "explanation": "O caminho de menor impacto é gradual: liberar o cadastro, aplicar por unidade organizacional e usar o período de graça antes de bloquear. Obrigar de supetão tranca fora quem ainda não cadastrou o método.",
                        "options": [
                            {
                                "text": "Permitir a inscrição, aplicar por OU e usar período de graça",
                                "isCorrect": true
                            },
                            {
                                "text": "Obrigar para todos no mesmo instante, sem período de aviso",
                                "isCorrect": false
                            },
                            {
                                "text": "Deixar a 2SV opcional e auditar quem ativou por mês",
                                "isCorrect": false
                            },
                            {
                                "text": "Exigir 2SV apenas para as contas de serviço críticas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma senha corporativa vazou em um vazamento externo e a equipe quer forçar a troca no próximo login. Qual recurso faz isso?",
                        "difficulty": "medio",
                        "explanation": "O campo `changePasswordAtNextLogin` da API Directory força a troca no próximo acesso, sem esperar a expiração. Organization policy e gcloud auth não controlam senha do diretório.",
                        "options": [
                            {
                                "text": "O campo changePasswordAtNextLogin da API Directory",
                                "isCorrect": true
                            },
                            {
                                "text": "A flag reset-password do comando gcloud auth login",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma organization policy de força de senha",
                                "isCorrect": false
                            },
                            {
                                "text": "O reinício da sessão no Admin console",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Computadores compartilhados em uma fábrica acessam painéis internos, e a empresa quer reduzir a janela de sessão aberta. Qual controle aplica?",
                        "difficulty": "medio",
                        "explanation": "O session length control encurta a duração da sessão por serviço, reduzindo a exposição em máquinas compartilhadas. Firewall, rate limit e política de senha não fecham uma sessão já aberta.",
                        "options": [
                            {
                                "text": "Session length control por serviço no Admin console",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de firewall negando o acesso fora do horário",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor com rate limit por IP no balanceador",
                                "isCorrect": false
                            },
                            {
                                "text": "Política de senha mínima de 20 caracteres",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Executivos sofrem phishing que clona a página de login e captura o código TOTP digitado na página falsa. Qual evolução do segundo fator resolve?",
                        "difficulty": "dificil",
                        "explanation": "A security key FIDO2 amarra o desafio ao domínio legítimo, então o site clonado não consegue relay do código. Alongar TOTP, SMS ou perguntas de segurança mantém o fator digitável, que é exatamente o que o ataque captura.",
                        "options": [
                            {
                                "text": "Security keys FIDO2, com desafio amarrado ao domínio",
                                "isCorrect": true
                            },
                            {
                                "text": "TOTP com oito dígitos e rotação a cada quinze segundos",
                                "isCorrect": false
                            },
                            {
                                "text": "Código SMS de uso único com validade de um minuto",
                                "isCorrect": false
                            },
                            {
                                "text": "Perguntas de segurança somadas ao código TOTP",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "OAuth e consentimento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# OAuth e consentimento\n\nOAuth 2.0 é o protocolo por trás de todo app que pede acesso a dados do usuário no Google: escopos, tela de consentimento, access e refresh token. Para o Security Engineer, OAuth é superfície de ataque: um consentimento descuidado entrega a caixa de e-mail sem passar pela senha."
                    },
                    {
                        "type": "quote",
                        "value": "Guarde a divisão de trabalho: **SAML autentica quem é você; OAuth autoriza o que o app pode fazer**. E na prova, escopo pedido é sempre julgado pelo mínimo necessário."
                    },
                    {
                        "type": "text",
                        "value": "## 1. OAuth 2.0: delegação de autorização\n\nQuando um app de terceiros pede acesso aos seus dados do Google, o fluxo é OAuth 2.0:\n\n1. O app pede autorização com uma lista de **escopos** (o que ele quer acessar).\n2. O usuário vê a **tela de consentimento** com app, domínio e escopos, e aprova.\n3. O Google emite um **access token** de vida curta; para continuar depois, o app guarda um **refresh token** de vida longa.\n\nA senha do usuário nunca chega ao app. O que chega é um direito de uso limitado pelos escopos aprovados, e é por isso que a revogação é tão eficaz quanto trocar senha, sem o incômodo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Termo\",\"O que é\",\"Vida típica\"],[\"Escopo\",\"o que o app pode acessar\",\"vale até revogar\"],[\"Access token\",\"credencial que o app apresenta\",\"curta\"],[\"Refresh token\",\"troca por access tokens novos\",\"longa, até revogar\"],[\"Consentimento\",\"usuário aprova os escopos pedidos\",\"por escopo autorizado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Escopos: o mínimo necessário\n\nO escopo define o perímetro do consentimento, e a leitura de prova é sempre a mesma: o app precisa de leitura? Então o escopo `readonly` serve, e o escopo de escrita é excesso. App de agenda pedindo acesso a e-mail inteiro é bandeira vermelha.\n\nO Google classifica alguns escopos como **sensíveis** (e-mail, agenda, contatos) e **restritos** (Gmail, Drive): apps que os pedem passam por verificação e, na prática, aparecem com aviso na tela de consentimento quando não verificados. É o vocabulário que o exame usa para julgar risco de app."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Consentimento e revogação\n\nO consentimento é duradouro: aprovado uma vez, o refresh token segue válido até o usuário revogar. Mudança de escopo pede nova autorização; enquanto os escopos não mudam, o app renova access tokens em silêncio.\n\nO ataque que explora isso é o **illicit consent grant**: o phishing não clona página de senha, apenas convence a vítima a clicar em Autorizar num app do atacante. A senha nem é tocada, e o acesso persiste por semanas. A contenção é revogar o token do app, e a prevenção é restringir quais apps o domínio pode autorizar."
                    },
                    {
                        "type": "quote",
                        "value": "Em cenário de app malicioso consentido, trocar senha não resolve: o refresh token sobrevive. A ação certa é revogar o consentimento ou o token do app para os usuários afetados."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O admin e os apps de terceiros\n\nO administrador controla o que o domínio pode autorizar no Admin console, em API Controls: a política de acesso a apps OAuth bloqueia apps de terceiros, cria allowlist de confiáveis e restringe por escopo sensível. O domínio inteiro para de consentir o que a política proíbe.\n\nPontualmente, a API Directory lista e revoga os tokens concedidos por um usuário, o instrumento de resposta a incidente do illicit consent grant."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Apps de terceiros que um usuário autorizou (API Directory)\ncurl -H \"Authorization: Bearer $TOKEN\" \\\n  \"https://admin.googleapis.com/admin/directory/v1/users/ana@empresa.com.br/tokens\"\n\n# Revogar um app específico pelo clientId\ncurl -X DELETE -H \"Authorization: Bearer $TOKEN\" \\\n  \"https://admin.googleapis.com/admin/directory/v1/users/ana@empresa.com.br/tokens/1234-apps.googleusercontent.com\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. OAuth x SAML na prova\n\nAs duas siglas dividem o trabalho e o exame confere se você mistura:\n\n- **SAML 2.0**: autenticação, o SSO da empresa, o IdP atesta quem é o usuário.\n- **OAuth 2.0**: autorização, o usuário delega a um app o acesso a dados por escopos.\n\nUm cenário pode ter os dois: a pessoa entra por SAML e, dentro do serviço, autoriza um app por OAuth. São camadas independentes, e a questão cobra a distinção."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- OAuth delega acesso por escopos, sem entregar a senha; access token é curto, refresh token é longo.\n- Escopo julgado pelo mínimo: `readonly` quando basta leitura; escopos sensíveis e restritos pedem verificação.\n- Illicit consent grant: revogar token do app é a contenção; política de apps OAuth do domínio é a prevenção.\n- SAML autentica, OAuth autoriza; a prova cobra a fronteira entre as duas."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um app precisa apenas ler a agenda do usuário. Qual escopo segue o princípio do mínimo necessário?",
                        "difficulty": "facil",
                        "explanation": "Leitura pede escopo readonly de agenda: é o menor privilégio que atende. Escopos de escrita, de e-mail ou de administração concedem mais do que a função do app precisa.",
                        "options": [
                            {
                                "text": "O escopo readonly, somente leitura da agenda",
                                "isCorrect": true
                            },
                            {
                                "text": "O escopo completo de agenda, com permissão de escrita",
                                "isCorrect": false
                            },
                            {
                                "text": "O escopo de e-mail inteiro da conta do usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "O escopo de administração com delegação do domínio",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No OAuth 2.0, o que o refresh token permite ao aplicativo?",
                        "difficulty": "facil",
                        "explanation": "O refresh token troca por access tokens novos sem repetir o consentimento, e vale até ser revogado. Ele não lê senha nem amplia escopos por conta própria.",
                        "options": [
                            {
                                "text": "Obter novos access tokens sem repetir o consentimento",
                                "isCorrect": true
                            },
                            {
                                "text": "Ler a senha do usuário guardada pelo provedor Google",
                                "isCorrect": false
                            },
                            {
                                "text": "Acessar a conta mesmo sem consentimento prévio do usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Ampliar os escopos autorizados para outros serviços",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um ataque enganou usuários até aprovarem o consentimento OAuth de um app malicioso com escopo de e-mail. Qual contenção imediata?",
                        "difficulty": "medio",
                        "explanation": "Revogar os tokens desse app corta o acesso concedido, que é o que o ataque obteve. Trocar senha não derruba refresh token, e firewall ou 2SV não alcançam um consentimento já aprovado.",
                        "options": [
                            {
                                "text": "Revogar os tokens desse app para os usuários afetados",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a senha das vítimas e encerrar as sessões web",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloquear o endereço IP de origem do app no firewall",
                                "isCorrect": false
                            },
                            {
                                "text": "Exigir 2SV com TOTP para todo o domínio da empresa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual diferença entre SAML 2.0 e OAuth 2.0 a prova cobra?",
                        "difficulty": "medio",
                        "explanation": "SAML resolve autenticação no SSO, o IdP atesta a identidade; OAuth resolve autorização, o usuário delega acesso a dados por escopos. Dizer que uma substitui a outra ignora essa fronteira.",
                        "options": [
                            {
                                "text": "SAML autentica o usuário; OAuth autoriza o app",
                                "isCorrect": true
                            },
                            {
                                "text": "SAML autoriza apps; OAuth autentica o login único",
                                "isCorrect": false
                            },
                            {
                                "text": "SAML serve só para APIs; OAuth só para navegadores",
                                "isCorrect": false
                            },
                            {
                                "text": "As duas fazem o mesmo papel com formatos distintos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer bloquear apps de terceiros que pedem escopos sensíveis de e-mail no domínio. Qual controle atende?",
                        "difficulty": "dificil",
                        "explanation": "A política de apps OAuth do domínio, no Admin console, bloqueia ou aprova apps por identidade e por escopo antes de qualquer consentimento. VPC Service Controls e Cloud Armor agem na rede, não na tela de consentimento do usuário.",
                        "options": [
                            {
                                "text": "Política de apps OAuth do domínio, por app e por escopo",
                                "isCorrect": true
                            },
                            {
                                "text": "Organization policy de restrição de domínios autorizados",
                                "isCorrect": false
                            },
                            {
                                "text": "VPC Service Controls cercando o acesso ao Gmail",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor bloqueando o tráfego dos apps suspeitos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - Contas de serviço",
        "aulas": [
            {
                "titulo": "Quando usar uma conta de serviço",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Quando usar uma conta de serviço\n\nA primeira fatia do exame, Configuring access, trata contas de serviço como a ferramenta central de identidade de workload. Esta aula fixa o princípio que organiza tudo: conta de serviço é identidade de software, cada aplicação merece a sua e os papéis concedidos são o mínimo pra funcionar."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o princípio e a aplicação: **conta de serviço é pra aplicação, não pra pessoa**. Cenário com VM, Cloud Run, funções do Cloud Run ou GKE pedindo acesso a outro serviço pede conta de serviço dedicada com least privilege."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Identidade de workload, não de pessoa\n\nNo Google Cloud existem dois mundos de identidade. A **conta de usuário** (Google Workspace ou Cloud Identity) representa uma pessoa: faz login com senha e verificação em duas etapas, acessa console e gcloud. A **conta de serviço** representa um workload: não tem senha nem 2SV, tem um email como `app@projeto.iam.gserviceaccount.com` e autentica pelo que a plataforma anexa a ela.\n\nNa prova, essa separação vem pronta no enunciado: se o sujeito que precisa de acesso é um software, a resposta é conta de serviço. Se é uma pessoa, a resposta é conta de usuário ou grupo, e quando a pessoa precisa agir COMO a aplicação, entra o impersonation da aula 4."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Identidade\",\"Representa\",\"Como autentica\",\"Uso típico\"],[\"Conta de usuário\",\"uma pessoa\",\"senha com 2SV\",\"console e gcloud do time\"],[\"Conta de serviço\",\"um workload\",\"token da plataforma ou credencial curta\",\"VM, Cloud Run, GKE\"],[\"Grupo\",\"um conjunto de pessoas\",\"herda dos membros\",\"conceder papéis em lote\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Onde a conta de serviço entra em cena\n\nCada serviço de computação roda com uma identidade:\n\n- **Compute Engine**: a conta é anexada à VM na criação (`--service-account`). A aplicação busca token no **metadata server** da instância, sem arquivo de credencial em disco.\n- **Cloud Run**: serviços e **funções do Cloud Run** têm uma conta de runtime por revisão (`--service-account` no deploy).\n- **GKE**: cada nó tem uma conta e, sem configuração extra, todo pod herda essa conta de nó. A aula 5 mostra como ligar cada pod à sua própria conta.\n\nO padrão é sempre o mesmo: a plataforma entrega o token pra aplicação, e o papel concedido à conta define o que a aplicação pode fazer."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Conta dedicada da aplicação de pagamentos\ngcloud iam service-accounts create pagamento-api \\\n  --display-name=\"API de pagamentos\"\n\n# Papel da aplicação, concedido só no bucket que ela usa\ngcloud storage buckets add-iam-policy-binding gs://dados-pagamentos \\\n  --member=\"serviceAccount:pagamento-api@meu-projeto.iam.gserviceaccount.com\" \\\n  --role=\"roles/storage.objectAdmin\"\n\n# VM nasce com a conta dedicada, sem chave em disco\ngcloud compute instances create api-prod \\\n  --service-account=pagamento-api@meu-projeto.iam.gserviceaccount.com \\\n  --scopes=cloud-platform\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A conta é identidade e recurso ao mesmo tempo\n\nUma conta de serviço recebe papéis (quando você concede `roles/storage.objectAdmin` a ela) e também é um **recurso IAM**, que recebe papéis **sobre si mesma**. Essa segunda face é a mais cobrada:\n\n- `roles/iam.serviceAccountUser`: anexar a conta a um recurso e rodar como ela (criar VM com a conta, job, revisão do Cloud Run).\n- `roles/iam.serviceAccountTokenCreator`: gerar tokens e assinaturas em nome da conta (impersonation).\n\nEsses papéis podem ser concedidos na conta específica, no projeto, na pasta ou na organização. Conceder no nível alto vale pra todas as contas de baixo e é o que o auditor caça: cada binding amplo é caminho de escalada."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Uma conta por aplicação\n\nO anti-padrão clássico é a conta de serviço única do time, com uma pilha de papéis, usada por tudo. O problema é o **blast radius**: quando qualquer aplicação é comprometida, o invasor herda a soma de todas as permissões, e os audit logs misturam ações de workloads diferentes.\n\nA prática cobrada na prova: **uma conta dedicada por aplicação**, nomeada pelo papel que exerce, com os papéis mínimos de que precisa. A política vira legível: quem lê sabe exatamente o que cada software pode."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o enunciado põe um humano que precisa executar algo com a identidade da aplicação. A resposta certa NÃO é entregar a chave JSON pra pessoa: é impersonation com Token Creator, assunto da aula 4."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Conta de serviço é identidade de workload; pessoa usa conta de usuário ou grupo.\n- VM, Cloud Run, funções do Cloud Run e GKE rodam com uma conta anexada, sem senha.\n- A conta recebe papéis e também é recurso: serviceAccountUser anexa, tokenCreator gera token.\n- Uma conta por aplicação, com papéis mínimos, reduz blast radius e clareia a auditoria."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação roda numa VM do Compute Engine e precisa gravar num bucket do Cloud Storage. Qual identidade ela deve usar?",
                        "difficulty": "facil",
                        "explanation": "Resolução: workload usa conta de serviço, e a dedicada carrega só o papel necessário no bucket. A conta do desenvolvedor é identidade de pessoa, e a conta default do projeto vem com papel amplo, o oposto de least privilege.",
                        "options": [
                            {
                                "text": "A conta de usuário Google do desenvolvedor",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma conta de serviço dedicada com papel no bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Um grupo do Cloud Identity com todos os devs",
                                "isCorrect": false
                            },
                            {
                                "text": "A conta de serviço default compartilhada do projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual frase define corretamente uma conta de serviço no Google Cloud?",
                        "difficulty": "facil",
                        "explanation": "Resolução: conta de serviço é identidade de workload, sem senha nem verificação em duas etapas. A segunda opção descreve conta de usuário, a terceira descreve grupo, e a quarta descreve papel básico legado, que se concede a membros.",
                        "options": [
                            {
                                "text": "Identidade atribuída a uma aplicação, não a uma pessoa",
                                "isCorrect": true
                            },
                            {
                                "text": "Identidade de pessoa usada no console e no gcloud",
                                "isCorrect": false
                            },
                            {
                                "text": "Grupo que concede papéis a vários usuários de uma vez",
                                "isCorrect": false
                            },
                            {
                                "text": "Papel básico legado aplicado no nível do projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O papel roles/iam.serviceAccountUser permite qual ação?",
                        "difficulty": "medio",
                        "explanation": "Resolução: serviceAccountUser autoriza usar a conta como identidade de execução em VMs, jobs e serviços. Gerar tokens é do Token Creator, baixar chave envolve Key Admin, e criar contas é administração de service accounts.",
                        "options": [
                            {
                                "text": "Anexar a conta de serviço a recursos e rodar como ela",
                                "isCorrect": true
                            },
                            {
                                "text": "Baixar a chave JSON de longa vida da conta de serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar tokens de acesso em nome da conta de serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar, renomear e excluir contas de serviço no projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cinco aplicações compartilham uma única conta de serviço com papel Editor no projeto. O auditor exige least privilege. Qual ação atende?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o problema é o compartilhamento e a amplitude, então cada aplicação ganha conta própria com só os papéis que usa. Viewer segue amplo pra todas, rotação de chave não reduz permissões, e segunda conta compartilhada repete o erro.",
                        "options": [
                            {
                                "text": "Criar uma conta de serviço por aplicação com papéis mínimos",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar o papel Editor pelo papel Viewer no projeto para todas",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter a conta única e trocar a chave JSON a cada semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma segunda conta compartilhada só para leitura",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um engenheiro precisa executar alguns comandos gcloud com a identidade da conta da aplicação, sem deixar credencial salva na estação. Qual caminho a prova considera correto?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: impersonation emite token curto em nome da conta sem entregar material de segredo, e a concessão de Token Creator é auditada e revogável. Chave baixada, mesmo apagada depois, é segredo de longa vida que saiu da plataforma, e o cofre do time perpetua o risco.",
                        "options": [
                            {
                                "text": "Impersonation com o papel Service Account Token Creator",
                                "isCorrect": true
                            },
                            {
                                "text": "Baixar a chave JSON e apagar o arquivo depois do uso",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma VM só pra rodar os comandos com a conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Compartilhar a chave pelo cofre do time durante o dia",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Contas padrão e o perigo das chaves",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Contas padrão e o perigo das chaves\n\nTodo projeto do Google Cloud ganha contas de serviço automáticas, e elas vêm com um histórico perigoso: o papel básico Editor. A prova cobra o diagnóstico e o remédio moderno: desligar os grants automáticos e mover cada workload pra uma conta dedicada com least privilege."
                    },
                    {
                        "type": "quote",
                        "value": "Decore as duas contas padrão e o que elas recebem: **Compute Engine default** e **App Engine default**, ambas com o papel básico legado **Editor** quando os grants automáticos estão ligados. A resposta moderna é desabilitar o grant, não conviver com ele."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As contas que o projeto ganha sem pedir\n\nDuas contas aparecem sozinhas:\n\n- **Compute Engine default service account**: nasce quando a API do Compute Engine é habilitada, com email `NUMERO-DO-PROJETO-compute@developer.gserviceaccount.com`.\n- **App Engine default service account**: nasce quando o app do App Engine é criado, com email `projeto@appspot.gserviceaccount.com`.\n\nElas existem pra que o serviço não pare sem configuração, e por isso recebem papel generoso por padrão. O problema é o que vem junto."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Conta padrão\",\"Quando nasce\",\"Papel histórico\"],[\"Compute Engine default\",\"ao habilitar a API do Compute Engine\",\"Editor\"],[\"App Engine default\",\"ao criar o app do App Engine\",\"Editor\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Por que o Editor é o problema\n\n**Editor é papel básico legado**: dá leitura e escrita em praticamente todo recurso do projeto. Combinado com a conta padrão, o efeito é duplo:\n\n1. **Amplitude**: qualquer workload que use a conta default pode criar, alterar e apagar quase tudo no projeto.\n2. **Compartilhamento**: a mesma conta serve a todas as VMs, jobs e serviços que não configurarem conta própria, então o blast radius é o projeto inteiro.\n\nOs papéis básicos seguem na documentação como legacy e a orientação é usar papéis predefinidos ou personalizados por serviço. Na prova, alternativa que propõe Editor pra simplificar é quase sempre a errada."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Automatic IAM Grants: o interruptor moderno\n\nO comportamento de conceder Editor às contas padrão é controlado pela configuração **Automatic IAM grants to default service accounts**. Desligada, a conta padrão continua existindo, mas nasce **sem papéis**, e cada workload precisa declarar o que usa.\n\nA organização impõe isso pra todos os projetos com a org policy `iam.automaticIamGrantsForDefaultServiceAccounts`. Duas precisões que a prova testa: a política impede o grant **na criação** da conta, então grants antigos precisam ser revogados na mão; e projetos recentes podem já nascer com o grant desligado, então confira o estado atual."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Org policy que corta o grant automático de Editor nas defaults\ncat > desliga-grants.yaml <<'EOF'\nname: organizations/ORG_ID/policies/iam.automaticIamGrantsForDefaultServiceAccounts\nspec:\n  rules:\n    - enforce: true\nEOF\n\ngcloud org-policies set-policy desliga-grants.yaml\n\n# Ver as contas do projeto e o estado delas\ngcloud iam service-accounts list \\\n  --format=\"table(email,displayName,disabled)\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Migrar os workloads pra contas dedicadas\n\nA sequência segura de sair da conta padrão:\n\n1. Criar a conta dedicada e conceder só os papéis predefinidos que o serviço usa.\n2. Apontar os recursos pra ela: VM nova com `--service-account`, deploy do Cloud Run com `--service-account`, job com a conta configurada.\n3. Testar a aplicação e observar os erros de permissão.\n4. Revogar o papel Editor da conta padrão e, se nada mais usar, **desabilitar** a conta com `gcloud iam service-accounts disable`.\n\nDeletar a conta padrão antes de migrar quebra workload que ainda a usa: a ordem é o gabarito da questão."
                    },
                    {
                        "type": "quote",
                        "value": "A prova moderna cobra o caminho atual: desabilitar os IAM grants automáticos e dar a cada serviço uma conta dedicada. Alternativa que só troca Editor por Viewer, ou que deleta a default sem migrar, é a pegadinha."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Compute Engine default e App Engine default nascem sem você pedir, historicamente com papel Editor.\n- Automatic IAM grants controla isso; a org policy iam.automaticIamGrantsForDefaultServiceAccounts impede o grant.\n- A migração é conta dedicada, apontar recursos, testar, revogar e desabilitar a default.\n- Papéis básicos são legados: least privilege vem de papéis predefinidos por serviço."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual papel a Compute Engine default service account recebe historicamente no projeto, quando os grants automáticos estão ativos?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a conta padrão do Compute Engine ganha Editor, papel básico legado com leitura e escrita em quase tudo do projeto. Owner incluiria gerenciar o próprio IAM, Viewer só lê, e Storage Admin é papel predefinido de um serviço só.",
                        "options": [
                            {
                                "text": "Editor, o papel básico legado",
                                "isCorrect": true
                            },
                            {
                                "text": "Owner, o papel básico legado",
                                "isCorrect": false
                            },
                            {
                                "text": "Viewer, o papel básico legado",
                                "isCorrect": false
                            },
                            {
                                "text": "Storage Admin no projeto inteiro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o principal risco de segurança de deixar os workloads na conta de serviço padrão do projeto?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a default carrega Editor e todos que a usam dividem essa permissão ampla, o maior blast radius possível. Conta de serviço não expira, a default pode ser anexada a vários serviços, e todas as ações aparecem nos audit logs.",
                        "options": [
                            {
                                "text": "Papel Editor amplo compartilhado por todos os workloads",
                                "isCorrect": true
                            },
                            {
                                "text": "Expira em 90 dias e derruba as aplicações do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Só pode ser usada por VMs do Compute Engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Fica invisível nos logs de auditoria do projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A organização quer impedir que NOVAS contas padrão recebam o papel Editor automaticamente. Qual medida aplica?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a org policy iam.automaticIamGrantsForDefaultServiceAccounts corta exatamente o grant automático nas contas padrão. A política de chaves ataca outro problema, Viewer não é o papel concedido, e deletar contas antes de habilitar APIs não impede o grant posterior.",
                        "options": [
                            {
                                "text": "A org policy iam.automaticIamGrantsForDefaultServiceAccounts",
                                "isCorrect": true
                            },
                            {
                                "text": "Desabilitar a criação de chaves com org policy dedicada",
                                "isCorrect": false
                            },
                            {
                                "text": "Revogar o papel Viewer de cada conta padrão no projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Deletar as contas padrão antes de habilitar qualquer API",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time decidiu tirar as VMs de produção da conta de serviço padrão. Qual sequência a prova considera correta?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a migração segura vai da conta nova até a revogação, com teste no meio. Revogar antes de migrar quebra workload em produção, deletar a padrão remove a identidade que as VMs ainda usam, e renomear não muda permissão nenhuma.",
                        "options": [
                            {
                                "text": "Criar conta dedicada, anexar às VMs e só então revogar o Editor",
                                "isCorrect": true
                            },
                            {
                                "text": "Revogar o Editor da padrão e ver quais VMs param de funcionar",
                                "isCorrect": false
                            },
                            {
                                "text": "Deletar a conta padrão e recriar as VMs com ela desabilitada",
                                "isCorrect": false
                            },
                            {
                                "text": "Renomear a conta padrão pra indicar que é de uso restrito",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Nova organização, primeiro projeto ainda sem nenhuma API habilitada. O time quer garantir que nenhuma conta padrão nasça com papel amplo. O que fazer antes de habilitar as APIs?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: aplicar a org policy antes de habilitar as APIs garante que o grant automático nunca aconteça, porque a conta padrão nasce junto com a API do Compute Engine. Revogar depois é correção tardia, contas dedicadas não impedem o grant da default, e não usar a API não é controle de segurança.",
                        "options": [
                            {
                                "text": "Aplicar iam.automaticIamGrantsForDefaultServiceAccounts na org",
                                "isCorrect": true
                            },
                            {
                                "text": "Habilitar as APIs e depois revogar o Editor de cada default",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar contas dedicadas e deixar as defaults intactas",
                                "isCorrect": false
                            },
                            {
                                "text": "Não habilitar a API do Compute Engine em produção",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Chaves: auditar, mitigar, credenciais curtas",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Chaves: auditar, mitigar, credenciais curtas\n\nA chave JSON de conta de serviço é o maior vetor de vazamento do Google Cloud: um arquivo que não expira sozinho e vale tudo que a conta vale. A prova cobra o ciclo completo: descobrir as chaves existentes, apertar a organização pra não criarem mais e substituir a chave por credencial curta."
                    },
                    {
                        "type": "quote",
                        "value": "Guarde o trio: auditar com `gcloud iam service-accounts keys list`, prevenir com a org policy `iam.disableServiceAccountKeyCreation` e substituir com `generateAccessToken` e `signBlob`. Quase toda questão de chave da prova cai num desses três."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A chave JSON de longa vida\n\nExistem dois tipos de chave numa conta de serviço:\n\n- **Google-managed**: usadas internamente pelo Google, rotacionadas sem sua ação e nunca exportadas.\n- **User-managed**: o famoso arquivo JSON com a chave privada, criado por você com `keys create` e **sem expiração automática**: vale até alguém deletar.\n\nO perigo é estrutural: a chave é uma cópia portátil de todo o poder da conta. Ela não concede nada novo, mas transforma o que a conta pode fazer em um arquivo que vai pra repositório, pipeline de CI, imagem de container, notebook e backup. Vazou o arquivo, vazou a identidade inteira."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Chaves da conta, com origem e datas de validade\ngcloud iam service-accounts keys list \\\n  --iam-account=pagamento-api@meu-projeto.iam.gserviceaccount.com\n\n# Só as user-managed, o tipo que alguém baixou\ngcloud iam service-accounts keys list \\\n  --iam-account=pagamento-api@meu-projeto.iam.gserviceaccount.com \\\n  --managed-by=user \\\n  --format=\"table(name,validAfterTime,validBeforeTime)\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Auditar o que existe\n\nA auditoria começa pela lista: `validAfterTime` mostra chaves criadas anos atrás, `keyOrigin` distingue `USER_MANAGED` de `SYSTEM_MANAGED`, e o nome da chave leva ao **Cloud Audit Log** do `CreateServiceAccountKey`, que registra quem criou, quando e de onde.\n\nNa ponta de detecção, o **Event Threat Detection** do Security Command Center sinaliza credenciais do Google Cloud expostas publicamente. Na ponta de detecção, o Security Command Center sinaliza chaves expostas, e chaves antigas sem nenhum uso nos logs são candidatas diretas à exclusão."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Mitigar: apertar a organização\n\nA defesa em profundidade tem três camadas:\n\n1. **Não baixar por padrão**: dentro do Google Cloud a plataforma entrega token; chave só em legado que exige arquivo.\n2. **Org policy `iam.disableServiceAccountKeyCreation`**: proíbe criar chaves user-managed novas em toda a hierarquia abaixo. A `iam.disableServiceAccountKeyUpload` fecha a porta de subir chave externa.\n3. **Excluir o estoque**: chave sem uso se deleta, não se guarda. Com `keys delete` a chave deixa de valer na hora."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Proibir a criação de chaves user-managed na organização\ncat > sem-chaves.yaml <<'EOF'\nname: organizations/ORG_ID/policies/iam.disableServiceAccountKeyCreation\nspec:\n  rules:\n    - enforce: true\nEOF\n\ngcloud org-policies set-policy sem-chaves.yaml\n\n# Excluir uma chave existente pelo id\ngcloud iam service-accounts keys delete KEY_ID \\\n  --iam-account=pagamento-api@meu-projeto.iam.gserviceaccount.com\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Credenciais curtas no lugar da chave\n\nQuando algo precisa agir como a conta, o caminho moderno é pedir à **IAM Credentials API** uma credencial que nasce curta:\n\n- `generateAccessToken`: token OAuth de acesso, com vida útil típica de uma hora.\n- `generateIdToken`: token de identidade pra chamar serviços que validam audience, como Cloud Run e IAP.\n- `signBlob` e `signJwt`: assinam conteúdo com a chave da conta **sem que a chave privada saia do Google**.\n\nTodas exigem que o chamador tenha Token Creator na conta, ficam registradas nos audit logs e expiram sozinhas: vazar um token de uma hora não é vazar a identidade."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Credencial\",\"Vida útil\",\"Segredo em disco\",\"Como se revoga\"],[\"Chave JSON\",\"longa, sem expiração automática\",\"sim, arquivo baixado\",\"deletar e trocar em todo lugar\"],[\"Access token\",\"curta, cerca de uma hora\",\"não\",\"esperar expirar ou remover papel\"],[\"ID token\",\"curta, atrelada ao audience\",\"não\",\"esperar expirar\"],[\"Assinatura signBlob\",\"por operação\",\"não\",\"remover papel de quem assina\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Se o cenário não exige segredo persistente FORA do Google Cloud, a resposta é credencial curta, nunca arquivo JSON. E quando a pergunta é org policy, o nome exato é iam.disableServiceAccountKeyCreation."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Chave user-managed é cópia de longa vida do poder da conta e não expira sozinha.\n- Audite com keys list e audit logs de criação; o Event Threat Detection sinaliza credenciais expostas.\n- A org policy disableServiceAccountKeyCreation trava a criação; o estoque antigo se exclui.\n- generateAccessToken, generateIdToken e signBlob entregam credencial curta e auditável."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual comando lista as chaves de uma conta de serviço?",
                        "difficulty": "facil",
                        "explanation": "Resolução: keys list é o comando de inventário de chaves e recebe a conta em --iam-account. describe mostra dados da conta, não das chaves, e get-iam-policy traz papéis, não chaves.",
                        "options": [
                            {
                                "text": "gcloud iam service-accounts keys list --iam-account=SA",
                                "isCorrect": true
                            },
                            {
                                "text": "gcloud iam service-accounts keys list --project=SA",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud iam service-accounts describe --iam-account=SA",
                                "isCorrect": false
                            },
                            {
                                "text": "gcloud projects get-iam-policy SA --format=json",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual org policy impede a criação de novas chaves de conta de serviço gerenciadas pelo usuário?",
                        "difficulty": "facil",
                        "explanation": "Resolução: iam.disableServiceAccountKeyCreation proíbe criar chaves user-managed novas. A variante KeyUpload barra subir material de chave externa, a de grants trata das contas padrão, e disableServiceAccountCreation impede criar contas, não chaves.",
                        "options": [
                            {
                                "text": "iam.disableServiceAccountKeyCreation",
                                "isCorrect": true
                            },
                            {
                                "text": "iam.disableServiceAccountKeyUpload",
                                "isCorrect": false
                            },
                            {
                                "text": "iam.automaticIamGrantsForDefaultServiceAccounts",
                                "isCorrect": false
                            },
                            {
                                "text": "iam.disableServiceAccountCreation",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A auditoria achou uma chave user-managed criada há dois anos numa conta cuja aplicação roda em VM e autentica pelo metadata server. O que fazer?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a VM busca token pelo metadata server e nunca lê a chave, então ela é risco puro e se exclui. Rotacionar ou guardar em cofre mantém um segredo de longa vida em circulação, e a ausência de vazamento conhecido não é controle.",
                        "options": [
                            {
                                "text": "Excluir a chave: nenhum workload depende dela",
                                "isCorrect": true
                            },
                            {
                                "text": "Rotacionar a chave a cada 90 dias por política",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover a chave pro Secret Manager da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Deixar como está, pois ninguém vazou ainda",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um sistema fora da plataforma precisa assinar um payload com a identidade da conta de serviço, sem receber a chave privada. Qual recurso usa?",
                        "difficulty": "medio",
                        "explanation": "Resolução: signBlob assina o conteúdo com a chave da conta dentro do Google e devolve só a assinatura, exigindo Token Creator do chamador. Baixar a chave reproduz o risco de vazamento, o metadata server só serve dentro do Google Cloud, e conta extra não atende o requisito.",
                        "options": [
                            {
                                "text": "signBlob da IAM Credentials API gera a assinatura",
                                "isCorrect": true
                            },
                            {
                                "text": "Baixar a chave e assinar com a biblioteca local",
                                "isCorrect": false
                            },
                            {
                                "text": "Usar a chave do metadata server da instância",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma segunda conta só pra assinar conteúdo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma chave JSON de conta de serviço foi commitada num repositório público e detectada dias depois. Qual resposta imediata e estrutural a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: a chave vazou, então ela deixa de existir, os audit logs dizem o que foi feito com ela e a org policy impede a próxima. Conta de serviço não tem senha pra trocar, mover o repositório não revoga nada, e cofre não muda o fato de o segredo ser público.",
                        "options": [
                            {
                                "text": "Excluir a chave, vasculhar audit logs e ligar a org policy",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a senha da conta de serviço e mantê-la em segredo",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar o repositório em privado e avisar o time do commit",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar a chave no Secret Manager e rotacionar a cada 90 dias",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Impersonation em vez de chave",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Impersonation em vez de chave\n\nImpersonation é pedir ao Google Cloud um token curto em nome de uma conta de serviço, em vez de possuir a credencial dela. É a resposta da prova pra quase todo cenário em que alguém precisa agir como a aplicação: nada de segredo em trânsito, tudo auditado e revogável."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a dupla: `--impersonate-service-account` no gcloud e o papel **Service Account Token Creator** (`roles/iam.serviceAccountTokenCreator`) na conta alvo. Sem os dois, não há impersonation."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O mecanismo\n\nEm vez de copiar a credencial pra quem chama, o fluxo inverte: o chamador autentica com a identidade dele e pede à **IAM Credentials API** que emita um token **como** a conta de serviço. O token nasce com vida curta, tipicamente de uma hora, e a chamada de emissão fica no Cloud Audit Log com a identidade de quem pediu.\n\nA conta nunca entrega material de segredo. Revogar o acesso é remover o papel do chamador, sem rotacionar chave nenhuma."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Rodar um comando com a identidade da conta da aplicação\ngcloud storage ls gs://relatorios-fiscais \\\n  --impersonate-service-account=pagamento-api@meu-projeto.iam.gserviceaccount.com\n\n# Imprimir um access token curto emitido como a conta\ngcloud auth print-access-token \\\n  --impersonate-service-account=pagamento-api@meu-projeto.iam.gserviceaccount.com\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os papéis que habilitam\n\nO imposto do impersonation é o papel **Service Account Token Creator**, concedido **na conta alvo** a quem pode impersoná-la: uma pessoa, um grupo ou outra conta de serviço. Ele cobre `generateAccessToken`, `generateIdToken`, `signBlob` e `signJwt`. Existem variações mais granulares, como `roles/iam.serviceAccountOpenIdTokenCreator` e `roles/iam.serviceAccountJwtCreator`, pra dividir esses poderes.\n\nO vizinho que a prova usa de isca é o **Service Account User** (`roles/iam.serviceAccountUser`): ele autoriza **anexar** a conta a um recurso e rodar como ela, não gerar token. Um permite executar, o outro permite emitir credencial."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Papel\",\"O que permite\",\"Uso típico\"],[\"roles/iam.serviceAccountTokenCreator\",\"gerar tokens e assinaturas como a conta\",\"impersonation por pessoas e pipelines\"],[\"roles/iam.serviceAccountUser\",\"anexar a conta a recursos e rodar como ela\",\"criar VM, job ou serviço com a conta\"],[\"roles/iam.serviceAccountKeyAdmin\",\"criar, rotacionar e excluir chaves\",\"administração pontual de chaves legadas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cadeias de delegação\n\nO gcloud aceita uma cadeia em `--impersonate-service-account=conta-a,conta-b`: sua identidade impersona a conta A, que impersona a conta B. O caso clássico é o pipeline de CI: a conta do pipeline recebe Token Creator na conta de deploy, e só ela.\n\nA regra de ouro é **cadeia curta**. Cada salto adiciona latência, amplia o caminho de auditoria que o investigador precisa reconstruir e cria mais um elo em que um papel mal concedido vira escalada. Um salto resolve a maioria dos cenários; dois é o teto saudável."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Auditar quem pode impersonar\n\nToken Creator numa conta equivale a poder agir com todas as permissões dela, então a concessão desses papéis é objeto de auditoria constante:\n\n- **Policy Analyzer** (`gcloud asset analyze-iam-policy`) responde quem tem determinado papel sobre a conta, inclusive por herança de projeto, pasta e organização.\n- **Cloud Audit Logs** registram cada geração de token com a identidade do chamador.\n- A revisão periódica olha bindings concedidos no projeto inteiro, porque papel em nível alto vale pra todas as contas abaixo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Quem tem papéis sobre a conta de serviço da aplicação\ngcloud asset analyze-iam-policy \\\n  --organization=ORG_ID \\\n  --full-resource-name=\"//iam.googleapis.com/projects/MEU-PROJETO/serviceAccounts/pagamento-api@meu-projeto.iam.gserviceaccount.com\"\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha número um da aula: Service Account USER anexa, Token CREATOR emite token. A prova troca um pelo outro nas alternativas; leia o verbo da ação pedida."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Impersonation emite token curto como a conta, sem entregar segredo, com emissão auditada.\n- Exige Token Creator na conta alvo; serviceAccountUser é pra anexar e rodar.\n- Cadeia de delegação resolve CI e deploy, e deve ser curta.\n- Policy Analyzer e audit logs mostram quem pode e quem usou."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual flag do gcloud executa um comando com a identidade de uma conta de serviço, sem baixar credencial?",
                        "difficulty": "facil",
                        "explanation": "Resolução: --impersonate-service-account pede à IAM Credentials API um token curto como a conta alvo, sem material de credencial. As outras flags não existem no gcloud pra esse propósito.",
                        "options": [
                            {
                                "text": "--impersonate-service-account",
                                "isCorrect": true
                            },
                            {
                                "text": "--impersonate-user",
                                "isCorrect": false
                            },
                            {
                                "text": "--as-service-account",
                                "isCorrect": false
                            },
                            {
                                "text": "--service-account-credentials",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual papel o chamador precisa ter, na conta de serviço, para gerar tokens em nome dela?",
                        "difficulty": "facil",
                        "explanation": "Resolução: Token Creator é o papel que habilita generateAccessToken, generateIdToken e signBlob na conta. User anexa a conta a recursos, Key Admin administra chaves, e Editor é legado e amplo demais.",
                        "options": [
                            {
                                "text": "Service Account Token Creator na conta de serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Service Account User na própria conta de serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Service Account Key Admin no projeto da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Editor no projeto onde a conta de serviço vive",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença entre roles/iam.serviceAccountUser e roles/iam.serviceAccountTokenCreator?",
                        "difficulty": "medio",
                        "explanation": "Resolução: User autoriza usar a conta como identidade de execução em VMs e jobs; Token Creator autoriza emitir credencial e assinar em nome dela. Nenhum cria chave ou conta, e os papéis não são sinônimos: a prova troca os verbos pra pegar quem decorou errado.",
                        "options": [
                            {
                                "text": "User anexa a conta a recursos; Token Creator emite tokens",
                                "isCorrect": true
                            },
                            {
                                "text": "Token Creator anexa recursos; User cria chaves de conta",
                                "isCorrect": false
                            },
                            {
                                "text": "User administra chaves; Token Creator cria contas novas",
                                "isCorrect": false
                            },
                            {
                                "text": "Os dois papéis são sinônimos no IAM atual",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O auditor quer saber quem pode gerar tokens como uma conta de serviço específica, incluindo bindings herdados do projeto e da pasta. Qual ferramenta?",
                        "difficulty": "medio",
                        "explanation": "Resolução: o Policy Analyzer avalia a hierarquia inteira e mostra quem tem o papel sobre a conta, mesmo por herança. get-iam-policy do projeto não desce ao recurso conta, logs mostram uso e não direito, e keys list é inventário de chaves.",
                        "options": [
                            {
                                "text": "Policy Analyzer com gcloud asset analyze-iam-policy",
                                "isCorrect": true
                            },
                            {
                                "text": "Ver os membros Editor com get-iam-policy do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultar os audit logs de acesso a dados da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Listar as chaves com keys list da conta de serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O pipeline de CI roda numa conta de serviço própria e precisa publicar revisões do Cloud Run usando a conta de deploy, sem nenhum segredo salvo no provedor de CI. Qual desenho?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: com Token Creator, a conta do CI emite token curto como a conta de deploy e nada sensível fica salvo no provedor; revogar é remover o binding. Chave como segredo é o vetor de vazamento que o desenho evita, rotação por execução multiplica chaves, e a conta padrão vem com papel amplo.",
                        "options": [
                            {
                                "text": "Token Creator na conta de deploy concedido à conta do CI",
                                "isCorrect": true
                            },
                            {
                                "text": "Chave JSON da conta de deploy como segredo do provedor de CI",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma chave por pipeline e rotacionar a cada execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodar o CI com a conta padrão do projeto do Cloud Run",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Workload Identity Federation fora da nuvem",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Workload Identity Federation fora da nuvem\n\nQuando o workload roda FORA do Google Cloud, na AWS, no Microsoft Entra ID, num provedor OIDC ou SAML on-prem, a tentação histórica é exportar uma chave JSON. A resposta da prova é Workload Identity Federation: trocar a credencial nativa do ambiente por tokens curtos do Google, sem chave nenhuma."
                    },
                    {
                        "type": "quote",
                        "value": "Guarde a estrutura: **pool** agrupa identidades externas, **provider** configura o IdP dentro do pool, **attribute mapping** traduz o token externo e **attribute condition** restringe quem federa. Prova que diz workload externo sem chave aponta praqui."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Federar em vez de exportar chave\n\nO mecanismo é uma troca de credencial: o workload apresenta o token que já tem do ambiente dele (IAM da AWS, token OIDC, asserção SAML) e recebe **tokens de curta duração** do Google Cloud. Nenhum segredo do Google é exportado, nada fica salvo em cofre, e a vida curta limita qualquer vazamento.\n\nNão confunda com **Workforce Identity Federation**, que é pra funcionários humanos entrarem com o IdP corporativo (aula 2 do Módulo 1). Aqui a identidade é de workload."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Cenário\",\"Ferramenta certa\",\"Origem da identidade\"],[\"Workload fora do Google Cloud\",\"Workload Identity Federation\",\"AWS, Entra ID, OIDC, SAML\"],[\"Funcionário humano\",\"Workforce Identity Federation\",\"IdP corporativo com SSO\"],[\"Pod dentro do GKE\",\"WIF for GKE\",\"KSA anotada pra conta Google\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Pool, provider, mapping e condition\n\n- **Workload Identity Pool**: o recipiente que agrupa identidades externas de um mesmo contexto.\n- **Workload Identity Provider**: a configuração de um IdP externo dentro do pool, dos tipos AWS, OIDC ou SAML.\n- **Attribute mapping**: a tradução dos atributos do token externo pra atributos Google, como `google.subject=assertion.sub`.\n- **Attribute condition**: expressão CEL que decide quais tokens podem federar, restringindo por audience, emissor ou atributo do workload.\n\nO mapeamento define como a identidade externa aparece no IAM, como `principal` ou `principalSet`, e é nessa forma que você concede papéis."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Pool pra workloads da empresa fora do Google Cloud\ngcloud iam workload-identity-pools create pool-externa \\\n  --location=global --display-name=\"Workloads externas\"\n\n# Provider OIDC do IdP on-prem, com mapping e condition\ngcloud iam workload-identity-pools providers create-oidc idp-interno \\\n  --location=global --workload-identity-pool=pool-externa \\\n  --issuer-uri=\"https://idp.empresa.example\" \\\n  --attribute-mapping=\"google.subject=assertion.sub\" \\\n  --attribute-condition=\"assertion.aud == 'app-financeiro'\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Conceder acesso à identidade federada\n\nDuas formas de autorizar, e a prova aceita as duas com nuances:\n\n1. **Papel direto na identidade do pool**: concede IAM ao `principalSet://iam.googleapis.com/...` que o mapping produziu.\n2. **Federar até uma conta de serviço** (recomendado): concede `roles/iam.workloadIdentityUser` **na conta de serviço** ao principal externo. A conta concentra as permissões e a identidade federada só pode usar aquela conta.\n\nA segunda mantém o modelo mental do módulo: permissões vivem na conta de serviço, e quem federa recebe o direito de usá-la."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# A workload federada pode usar a conta da aplicação\ngcloud iam service-accounts add-iam-policy-binding \\\n  app-externa@meu-projeto.iam.gserviceaccount.com \\\n  --role=\"roles/iam.workloadIdentityUser\" \\\n  --member=\"principalSet://iam.googleapis.com/projects/123/locations/global/workloadIdentityPools/pool-externa/subject/app-financeiro\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Consumir as credenciais sem segredo\n\nO workload configura as bibliotecas de cliente com um arquivo de **credential configuration** gerado pelo `create-cred-config`, apontando a fonte de credencial do ambiente, como o token OIDC montado no container. Na primeira chamada, a biblioteca troca o token externo por credencial Google de curta duração e renova sozinha.\n\nCom a variável `GOOGLE_APPLICATION_CREDENTIALS` apontando esse arquivo, o Application Default Credentials cuida de tudo: nenhuma chave JSON no processo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Arquivo de configuração pras bibliotecas de cliente\ngcloud iam workload-identity-pools create-cred-config \\\n  projects/123/locations/global/workloadIdentityPools/pool-externa/providers/idp-interno \\\n  --service-account=app-externa@meu-projeto.iam.gserviceaccount.com \\\n  --credential-source-file=/var/run/secrets/tokens/token \\\n  --output-file=credenciais.json\n\nexport GOOGLE_APPLICATION_CREDENTIALS=credenciais.json\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Dentro do GKE: Workload Identity Federation pro GKE\n\nO mesmo princípio vale dentro do cluster. Sem configuração, todo pod herda a **conta de serviço do nó**, e um pod comprometido usa as permissões de todos. Com a feature **Workload Identity Federation pro GKE** habilitada no cluster, você liga uma **Kubernetes Service Account** (KSA) a uma conta do Google:\n\n1. Anota a KSA com `iam.gke.io/gcp-service-account` apontando a conta Google.\n2. Concede `roles/iam.workloadIdentityUser` na conta Google ao principal `serviceAccount:PROJETO.svc.id.goog[NAMESPACE/KSA]`.\n\nO pod recebe tokens próprios pelo metadata server do cluster e a conta do nó fica com o mínimo pra operar o nó."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Liga a KSA à conta de serviço do Google\nkubectl annotate serviceaccount api-pagamentos \\\n  iam.gke.io/gcp-service-account=pagamento-api@meu-projeto.iam.gserviceaccount.com \\\n  --namespace=pagamentos\n\n# Autoriza a KSA do namespace a usar a conta Google\ngcloud iam service-accounts add-iam-policy-binding \\\n  pagamento-api@meu-projeto.iam.gserviceaccount.com \\\n  --role=\"roles/iam.workloadIdentityUser\" \\\n  --member=\"serviceAccount:meu-projeto.svc.id.goog[pagamentos/api-pagamentos]\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Workload fora do Google Cloud federa a credencial nativa em troca de token curto: sem chave.\n- Pool e provider estruturam; attribute mapping traduz; attribute condition restringe com CEL.\n- Autorize com papel na identidade federada ou workloadIdentityUser na conta de serviço.\n- No GKE, a anotação na KSA liga o pod à conta Google e a conta do nó fica mínima."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação roda on-premises e precisa gravar num bucket do Cloud Storage. A política da empresa proíbe chave de conta de serviço exportada. Qual solução?",
                        "difficulty": "facil",
                        "explanation": "Resolução: a federação troca o token OIDC do ambiente por credencial Google de curta duração, sem exportar segredo nenhum. Chave em cofre segue sendo chave exportada, senha de usuário viola o modelo de identidade de workload, e VM com IP liberado não resolve autenticação.",
                        "options": [
                            {
                                "text": "Workload Identity Federation com provider OIDC",
                                "isCorrect": true
                            },
                            {
                                "text": "Chave JSON da conta de serviço guardada em cofre",
                                "isCorrect": false
                            },
                            {
                                "text": "Usuário dedicado com senha no cofre de segredos",
                                "isCorrect": false
                            },
                            {
                                "text": "Instância de VM no projeto com acesso por IP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Workload Identity Federation, onde o provider OIDC do IdP externo é configurado?",
                        "difficulty": "facil",
                        "explanation": "Resolução: o provider é um recurso filho do pool, um por IdP externo. Não se configura provider na organização, nem na conta de serviço, nem em folder.",
                        "options": [
                            {
                                "text": "Dentro do workload identity pool",
                                "isCorrect": true
                            },
                            {
                                "text": "Na organização do Cloud Identity",
                                "isCorrect": false
                            },
                            {
                                "text": "Na conta de serviço do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "No folder que isola o ambiente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a função do attribute condition num workload identity provider?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a condition é uma expressão CEL avaliada no token externo; se falhar, não federa, o que restringe por audience ou emissor. A tradução de atributos é trabalho do attribute mapping, vida útil não se define ali, e pool não tem conta dona.",
                        "options": [
                            {
                                "text": "Restringir quem pode federar com expressão CEL",
                                "isCorrect": true
                            },
                            {
                                "text": "Mapear atributos externos pra google.subject",
                                "isCorrect": false
                            },
                            {
                                "text": "Definir a vida útil do access token emitido",
                                "isCorrect": false
                            },
                            {
                                "text": "Escolher a conta de serviço dona do pool",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Num cluster com Workload Identity Federation pro GKE, o que conecta a Kubernetes Service Account de um pod à conta de serviço do Google?",
                        "difficulty": "medio",
                        "explanation": "Resolução: a anotação na KSA aponta a conta Google e o binding de workloadIdentityUser autoriza o vínculo; o pod passa a receber tokens próprios. A conta de nó permanece mínima, secret com chave é o antipadrão, e serviceAccountUser no namespace não cria o vínculo.",
                        "options": [
                            {
                                "text": "A anotação iam.gke.io/gcp-service-account na KSA",
                                "isCorrect": true
                            },
                            {
                                "text": "O papel Editor concedido à conta de nó do cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma chave JSON montada como secret no pod",
                                "isCorrect": false
                            },
                            {
                                "text": "O papel serviceAccountUser no namespace inteiro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma workload na AWS precisa ler um bucket do Cloud Storage sem nenhuma credencial estática do Google. Qual desenho a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "Resolução: o provider AWS do pool troca a credencial IAM da workload por token Google curto, e o papel concedido ao principalSet autoriza o acesso; nada fica salvo. Chave no Secrets Manager é credencial estática disfarçada, proxy adiciona infraestrutura e ponto de falha, e usuário com senha é identidade de pessoa.",
                        "options": [
                            {
                                "text": "Pool com provider AWS e papel pra principalSet da identidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Chave JSON da conta emitida e guardada no Secrets Manager",
                                "isCorrect": false
                            },
                            {
                                "text": "Instância no Google Cloud servindo de proxy pra AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Usuário do Cloud Identity com senha rotacionada por job",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Autorização e hierarquia",
        "aulas": [
            {
                "titulo": "IAM: papéis, permissões e least privilege",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# IAM: papéis, permissões e least privilege\n\nAutenticação responde quem você é; o IAM responde o que você pode fazer depois de autenticado. Esta aula fixa o vocabulário que a prova usa em toda a seção de acesso: **permissão**, **papel**, **binding** e o **least privilege** aplicado do projeto até o recurso individual."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três distinções o tempo todo: **permissão** é o que se pode fazer, **papel** é o pacote de permissões e **binding** é o papel preso a um membro num recurso. E cobra o least privilege: o papel mais específico, no nível mais baixo da hierarquia que resolva o caso."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Permissões: o formato serviço.recurso.verbo\n\nToda chamada de API no Google Cloud termina numa checagem de permissão. Cada permissão segue o formato `service.resource.verb`: `storage.objects.get`, `compute.instances.start`, `resourcemanager.projects.setIamPolicy`. O nome já conta a história: qual serviço, qual recurso, qual verbo.\n\nVocê não concede permissão individual a ninguém. Você concede **papéis**, e cada papel agrupa um conjunto de permissões. A granularidade fina que a prova pede vem do papel certo, nunca da permissão solta."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os três tipos de papel\n\n- **Basic roles**: `roles/owner`, `roles/editor` e `roles/viewer`, os papéis legados (antigos primitive roles). Valem para quase todos os serviços do projeto: Owner administra papéis e configurações críticas, Editor muda estado, Viewer só lê. São largos por natureza; a prova só os aceita quando o enunciado pede exatamente essa amplitude. A documentação também descreve os novos nomes de papéis basic (Admin, Writer, Reader), ainda em Preview: não os trate como padrão da plataforma.\n- **Predefined roles**: papéis por serviço e por tarefa, como `roles/storage.objectViewer` e `roles/resourcemanager.projectIamAdmin`. É a família que responde quase toda questão de least privilege.\n- **Custom roles**: montados por você com a lista exata de permissões, criados no nível da organização (reutilizáveis nos projetos) ou do projeto. Dão mais trabalho de manter e auditar, e nem toda permissão pode entrar num papel custom."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"Exemplo típico\",\"Quando usar\",\"Cuidado\"],[\"Basic\",\"roles/editor\",\"laboratório ou protótipo\",\"amplo demais pra produção\"],[\"Predefined\",\"roles/storage.objectViewer\",\"acesso a um serviço específico\",\"aplicar no nível certo do recurso\"],[\"Custom\",\"lista exata de permissões\",\"necessidade fora dos pré-definidos\",\"manutenção e auditoria constantes\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Bindings: membro, papel e recurso\n\nUma **policy** é uma lista de **bindings**, e cada binding liga um conjunto de **members** a um papel num recurso. Os membros usam prefixo: `user:ana@empresa.com.br`, `group:engenharia@empresa.com.br`, `serviceAccount:sa-api@projeto.iam.gserviceaccount.com`, além de `domain:` e de principais especiais.\n\nConcessão para **grupo** é a prática que a prova cobra: o binding fica estável e a entrada e saída de pessoas acontece no grupo, fora do IAM. Lembre também que a política se lê e se escreve por API: `getIamPolicy` e `setIamPolicy` no recurso."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Papel de escrita no storage para o grupo de engenharia, no projeto\ngcloud projects add-iam-policy-binding projeto-rr \\\n  --member=\"group:engenharia@empresa.com.br\" \\\n  --role=\"roles/storage.objectAdmin\"\n\n# Mesma lógica, mas só num bucket específico\ngcloud storage buckets add-iam-policy-binding gs://fin-2026 \\\n  --member=\"group:auditores@empresa.com.br\" \\\n  --role=\"roles/storage.objectViewer\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Least privilege: desça do projeto até o recurso\n\nO mesmo papel concedido em níveis diferentes produz acessos diferentes: no projeto, vale para todos os recursos dele; no recurso, só naquele. A ordem de decisão que a prova espera:\n\n1. Escolha o **predefined role** mais específico que cubra a necessidade (`roles/storage.objectViewer`, não `roles/viewer`).\n2. Aplique no **nível mais baixo** que resolva: no bucket, no dataset, na VM, antes de no projeto.\n3. Prefira **grupo** a lista de pessoas.\n4. Só use basic role quando a amplitude for o requisito.\n\nExemplo canônico: auditor externo que precisa ler objetos de dois buckets. A resposta da prova é `roles/storage.objectViewer` concedido nesses buckets, não Viewer no projeto."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: a opção com `roles/viewer` no projeto parece modesta e quase sempre perde para a opção com papel específico no recurso. Viewer lê tudo que tem leitura no projeto, inclusive listar todos os buckets e datasets."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quem pode mudar a política IAM\n\nAlterar a política de um recurso exige a permissão `setIamPolicy` daquele nível: para o projeto, `resourcemanager.projects.setIamPolicy`. Os caminhos comuns: o papel basic **Owner**, ou o papel `roles/resourcemanager.projectIamAdmin` concedido ao time que administra acessos. Cada serviço também tem papéis próprios para gerenciar políticas dos seus recursos, como `roles/storage.admin` em um bucket.\n\nDuas nuances que aparecem em distratores: o Editor altera recursos mas não administra a política do projeto; e em muitos serviços quem cria um recurso também pode gerenciar a política daquele recurso, o que varia por serviço."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Permissão no formato `service.resource.verb`; você concede papéis, nunca permissão solta.\n- Basic (legado, largo), predefined (por serviço, o padrão de prova) e custom (lista exata).\n- Binding liga membros a papel num recurso; prefira grupos.\n- Least privilege: papel específico no nível mais baixo que resolva.\n- Pra mudar política de projeto: `setIamPolicy` via Owner ou `roles/resourcemanager.projectIamAdmin`."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um time de BI precisa apenas ler objetos de um bucket do Cloud Storage, sem alterar nada. Qual concessão segue least privilege?",
                        "difficulty": "facil",
                        "explanation": "O papel objectViewer entrega exatamente ler e listar objetos do bucket, sem expor o resto. Viewer no projeto lê todos os recursos do projeto; objectAdmin permite apagar e sobrescrever objetos, muito além da leitura.",
                        "options": [
                            {
                                "text": "roles/viewer no projeto inteiro",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/storage.objectViewer no bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "roles/editor no projeto inteiro",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/storage.objectAdmin no bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que é, no IAM do Google Cloud, algo como compute.instances.start?",
                        "difficulty": "facil",
                        "explanation": "Permissões seguem o formato serviço.recurso.verbo, como compute.instances.start. Papel é o pacote de permissões, binding junta papel e membro num recurso, e regra de firewall é recurso de rede, não conceito de IAM.",
                        "options": [
                            {
                                "text": "Permissão no formato serviço.recurso.verbo",
                                "isCorrect": true
                            },
                            {
                                "text": "Papel básico legado de nível de projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra de firewall do Compute Engine",
                                "isCorrect": false
                            },
                            {
                                "text": "Binding entre membro e papel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quem consegue conceder e revogar papéis IAM de um projeto, sem ser o Owner?",
                        "difficulty": "medio",
                        "explanation": "O papel resourcemanager.projectIamAdmin existe justamente para delegar a administração da política do projeto, incluindo setIamPolicy. Editor altera recursos mas não administra a política do projeto; Viewer e securityReviewer são leitura e auditoria.",
                        "options": [
                            {
                                "text": "Quem tem resourcemanager.projectIamAdmin",
                                "isCorrect": true
                            },
                            {
                                "text": "Todo membro que já possui o papel basic Editor",
                                "isCorrect": false
                            },
                            {
                                "text": "Quem tem apenas o papel basic Viewer",
                                "isCorrect": false
                            },
                            {
                                "text": "Quem tem o papel iam.securityReviewer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como conceder o mesmo papel de leitura a 45 analistas mantendo a política IAM gerenciável?",
                        "difficulty": "medio",
                        "explanation": "Conceder o papel a um grupo mantém um único binding e move a entrada e saída de pessoas para o diretório. Concessões individuais multiplicam bindings e viram dívida de auditoria; domínio inteiro é largo demais; contas de serviço representam cargas de trabalho, não analistas.",
                        "options": [
                            {
                                "text": "Conceder o papel a um grupo do diretório",
                                "isCorrect": true
                            },
                            {
                                "text": "Conceder o papel a cada analista individualmente",
                                "isCorrect": false
                            },
                            {
                                "text": "Conceder o papel no domínio da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma conta de serviço compartilhada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma auditoria externa precisa, por duas semanas, listar e ler objetos apenas dos buckets fin-2026 e fin-2025, sem acesso a nenhum outro recurso do projeto. Qual desenho atende?",
                        "difficulty": "dificil",
                        "explanation": "objectViewer aplicado nos dois buckets restringe a leitura a eles, cobrindo listar e ler objetos. Papel no projeto expõe todos os recursos dele; objectAdmin permite apagar objetos; condição de tempo não restringe a quais recursos o papel vale.",
                        "options": [
                            {
                                "text": "roles/viewer no projeto durante as duas semanas",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/storage.objectViewer nos dois buckets",
                                "isCorrect": true
                            },
                            {
                                "text": "roles/storage.objectAdmin nos dois buckets",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/editor no projeto com condição de tempo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "IAM Conditions e deny policies",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# IAM Conditions e deny policies\n\nUm binding que vale o dia inteiro, o ano inteiro e para todos os recursos do papel é a origem mais comum de privilégio excessivo. Esta aula cobre as duas ferramentas que recortam esse excesso: condições que estreitam quando e onde um allow vale, e deny policies que cortam uma permissão de vez."
                    },
                    {
                        "type": "quote",
                        "value": "Ferramentas com propósitos diferentes: **IAM Condition** estreita um binding existente (quando e onde ele vale); **deny policy** nega permissões explícitas e é avaliada antes de qualquer allow. Quando o enunciado pede garantia de que ninguém faz X, a resposta é deny, não condição."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O binding condicional\n\nQualquer binding de papel pode ganhar um campo **condition** com `title`, `description` e `expression`. A expressão é escrita em **CEL** (Common Expression Language) e é avaliada a cada uso do papel: se devolver falso, o binding simplesmente não vale naquela chamada. Sem condição, o binding vale sempre.\n\nO uso clássico é a concessão temporária, com `request.time` limitando a validade até uma data de corte."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"role\": \"roles/storage.objectAdmin\",\n  \"members\": [\"group:engenharia@empresa.com.br\"],\n  \"condition\": {\n    \"title\": \"expira com a janela de migracao\",\n    \"expression\": \"request.time < timestamp('2026-12-18T23:59:59Z')\"\n  }\n}\n```"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Mesma condição direto na CLI\ngcloud storage buckets add-iam-policy-binding gs://fin-2026 \\\n  --member=\"group:auditores@empresa.com.br\" \\\n  --role=\"roles/storage.objectViewer\" \\\n  --condition=\"expression=request.time < timestamp('2026-12-18T23:59:59Z'),title=auditoria-externa\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Atributos que a prova cita\n\n- **`request.time`**: concessão temporária e janelas de horário, com funções como `timestamp()`, `getHours()` e `getDayOfWeek()`.\n- **`resource.name`**: restringe a recursos específicos, com `startsWith()`, `endsWith()` e `extract()`; é suportado por um conjunto grande de serviços (Cloud Storage, BigQuery, Compute Engine, GKE, Logging, entre outros). Para buckets, o nome avaliado é `projects/_/buckets/NOME`.\n- **`resource.tags`**: governança por tags com `hasTagKey()` e `matchTag()`; a tag pode estar no projeto ou em ancestral e ser herdada pelos recursos abaixo.\n- **`request.auth.access_levels`**: exige um access level do Access Context Manager em cenários com IAP.\n\nA mesma linguagem CEL aparece nas **attribute conditions** de federação (Workforce e Workload Identity) dos módulos anteriores: a expressão filtra atributos do token, é o mesmo mecanismo mental."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Atributo\",\"Exemplo\",\"Uso típico\"],[\"request.time\",\"request.time < timestamp(...)\",\"concessão temporária e horário comercial\"],[\"resource.name\",\"resource.name.startsWith(...)\",\"restringir a recursos com nome específico\"],[\"resource.tags\",\"resource.matchTag('env','prod')\",\"governança por tags herdadas\"],[\"request.auth.access_levels\",\"access_levels.has(...)\",\"exigir access level no IAP\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "`request.time` é avaliada em UTC: uma janela comercial escrita sem considerar o fuso começa à meia-noite do Brasil. Se a questão cita getHours() sem fuso, desconfie do distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Deny policies: negação explícita\n\nAllow policies são aditivas por natureza: um projeto não consegue cortar uma concessão feita na pasta acima. Quando você precisa negar de verdade, usa uma **deny policy**: um documento com regras (**deny rules**) que declaram:\n\n- **`deniedPrincipals`**: quem está bloqueado;\n- **`deniedPermissions`**: o que está bloqueado, no formato v2 como `iam.googleapis.com/serviceAccountKeys.create`;\n- **`exceptionPrincipals`** e **`exceptionPermissions`**: exceções dentro da própria regra;\n- **`denialCondition`** opcional, que aceita funções de tag como `resource.matchTag()`.\n\nTrês fatos que a prova cobra: a deny policy é **avaliada antes** das allow policies, então vence qualquer papel concedido; ela se anexa em organização, pasta ou projeto e é herdada para baixo; e **nem toda permissão pode ser negada**, há uma lista específica de permissões com suporte."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"displayName\": \"Bloqueia exclusao de buckets\",\n  \"rules\": [{\n    \"denyRule\": {\n      \"deniedPrincipals\": [\"principalSet://goog/group/terceiros@empresa.com.br\"],\n      \"deniedPermissions\": [\"storage.googleapis.com/buckets.delete\"]\n    }\n  }]\n}\n```"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cria a deny policy anexada ao projeto\ngcloud iam policies create bloqueia-exclusao \\\n  --attachment-point=\"cloudresourcemanager.googleapis.com/projects%2Fprojeto-rr\" \\\n  --kind=\"denypolicies\" \\\n  --policy-file=deny.json\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Quando a deny supera a condição\n\nRegra de bolso: a **condição** só estreita o próprio binding; a **deny** é independente de qualquer allow. Um membro com allow condicional que permita `storage.buckets.delete` em horário comercial continua bloqueado se existir uma deny rule sem condição para essa permissão: o Google Cloud checa as deny policies primeiro e a decisão termina ali. As únicas saídas são ser `exceptionPrincipal` da regra ou a `denialCondition` não ser satisfeita.\n\nPor isso a prova opõe as duas: para acesso temporário e limitado por recurso, condição; para garantia de que uma ação nunca acontece para um grupo, deny."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Condição CEL no binding estreita quando (request.time) e onde (resource.name, resource.tags) o papel vale.\n- Condição vencida não apaga o binding; auditoria periódica continua necessária.\n- Deny policy nega permissões explícitas, é avaliada antes das allow policies e é herdada.\n- Nem toda permissão aceita deny; a lista de suporte é específica.\n- Garantia absoluta de bloqueio é deny; recorte de contexto é condição."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual condição concede o papel apenas até 31 de dezembro de 2026?",
                        "difficulty": "facil",
                        "explanation": "A comparação de request.time com timestamp() define a data de corte da concessão, o padrão para acesso temporário. startsWith e matchTag filtram por recurso e tag, e duration() descreve um intervalo, não um limite de calendário.",
                        "options": [
                            {
                                "text": "request.time < timestamp('2026-12-31')",
                                "isCorrect": true
                            },
                            {
                                "text": "resource.name.startsWith('buckets/fim-de-ano')",
                                "isCorrect": false
                            },
                            {
                                "text": "request.time > duration('168h')",
                                "isCorrect": false
                            },
                            {
                                "text": "resource.matchTag('expira', 'sim')",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que uma deny policy faz quando o membro tem um papel que inclui a permissão negada?",
                        "difficulty": "facil",
                        "explanation": "As deny policies são verificadas antes das allow policies: se a regra casa, o acesso é negado mesmo com papel concedido. A deny não edita nem remove bindings, e não depende de o allow ser condicional.",
                        "options": [
                            {
                                "text": "Nega o acesso: deny é avaliada antes do allow",
                                "isCorrect": true
                            },
                            {
                                "text": "Remove automaticamente o papel do membro",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloqueia apenas se o papel vier de binding condicional",
                                "isCorrect": false
                            },
                            {
                                "text": "Transforma o allow em negação pendente de aprovação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Analistas devem ler objetos apenas dos buckets cujo nome começa com fin-. Qual condição anexar ao binding de roles/storage.objectViewer?",
                        "difficulty": "medio",
                        "explanation": "resource.name.startsWith() restringe o binding aos buckets cujo nome completo começa com o prefixo, e o nome avaliado inclui projects/_/buckets/. extract() com igualdade casaria um único bucket; service e matchTag não separam por prefixo de nome.",
                        "options": [
                            {
                                "text": "resource.name.startsWith('projects/_/buckets/fin-')",
                                "isCorrect": true
                            },
                            {
                                "text": "resource.name.extract('buckets/{bucket}') == 'fin-2026'",
                                "isCorrect": false
                            },
                            {
                                "text": "resource.service == 'storage.googleapis.com'",
                                "isCorrect": false
                            },
                            {
                                "text": "resource.matchTag('fin', 'dados')",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de segurança precisa garantir que nenhum membro de um grupo de terceiros exclua buckets do projeto, em qualquer horário e mesmo se alguém conceder depois um papel amplo. Qual controle?",
                        "difficulty": "medio",
                        "explanation": "A deny policy garante o bloqueio mesmo diante de concessões futuras de papéis amplos, porque é avaliada antes das allow policies. Condição restringe só o binding onde está escrita; revogar o Editor não impede novas concessões; condição por tags não bloqueia a ação em si.",
                        "options": [
                            {
                                "text": "Deny policy com regra pra storage.buckets.delete",
                                "isCorrect": true
                            },
                            {
                                "text": "Binding condicional por request.time no projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Revogar o papel Editor do grupo no projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Condição resource.tags no binding do grupo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Ana tem binding condicional que permite storage.buckets.delete em horário comercial, e existe uma deny rule sem condição para essa permissão no projeto. Na terça às 15h ela tenta apagar um bucket. O que acontece?",
                        "difficulty": "dificil",
                        "explanation": "A deny é checada primeiro: como a regra não tem denialCondition, ela casa sempre e nega a exclusão mesmo com o allow condicional verdadeiro às 15h. Só exceptionPrincipals ou uma denialCondition não satisfeita deixariam o allow decidir.",
                        "options": [
                            {
                                "text": "Acesso negado: a deny rule vence o allow condicional",
                                "isCorrect": true
                            },
                            {
                                "text": "Acesso permitido: a condição do allow é verdadeira",
                                "isCorrect": false
                            },
                            {
                                "text": "Acesso negado apenas se a deny tiver condição",
                                "isCorrect": false
                            },
                            {
                                "text": "Erro: deny e allow condicional não coexistem",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Policy Intelligence e IAM Recommender",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Policy Intelligence e IAM Recommender\n\nConceder acesso é fácil; o problema é o que sobra concedido depois que o projeto cresce. O Policy Intelligence fecha esse ciclo com três ferramentas que a prova nomeia com precisão: descobrir excessos (IAM Recommender), explicar negações (Policy Troubleshooter) e mapear quem acessa o quê (Policy Analyzer)."
                    },
                    {
                        "type": "quote",
                        "value": "Três perguntas, três ferramentas: 'esse time usa tudo o que tem?' é **IAM Recommender**; 'por que este acesso foi negado?' é **Policy Troubleshooter**; 'quem consegue ler este recurso?' é **Policy Analyzer**. Decore o par pergunta e ferramenta, é a forma mais comum da questão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema do excesso\n\nTimes começam com Editor no projeto porque é rápido, e dois anos depois a auditoria encontra quarenta pessoas com poder de apagar tudo. Excesso de permissão amplia o raio de um erro e o alcance de uma credencial vazada: é a motivação de todo o Policy Intelligence e do least privilege da aula 1."
                    },
                    {
                        "type": "text",
                        "value": "## 2. IAM Recommender e as role recommendations\n\nO **IAM Recommender** gera insights e recomendações comparando o que o membro tem com o que ele realmente usou, numa janela de observação que o padrão é de 90 dias (configurável). O modelo complementa o uso observado com machine learning para não cortar permissões que a pessoa provavelmente ainda precisa.\n\nAs recomendações clássicas: **REMOVE_ROLE** (nada do papel foi usado, remova o binding) e **REPLACE_ROLE** (troque o papel por um ou mais papéis mais estreitos, inclusive um papel custom contendo só as permissões usadas). A recomendação nunca aumenta o acesso do membro, e nada é aplicado sem revisão: você aplica, adia ou descarta, e cada ação fica em log de auditoria.\n\nDuas notas de contexto: parte das categorias depende de edição paga do Security Command Center, e recomendações de grupo já podem ser remediadas trocando papel permanente por entitlement do Privileged Access Manager, em Preview."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Listar recomendações de papel do IAM num projeto\ngcloud recommender recommendations list \\\n  --recommender=google.iam.policy.Recommender \\\n  --location=global \\\n  --project=projeto-rr\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Policy Troubleshooter\n\nO **Policy Troubleshooter** responde por que um acesso foi negado (ou concedido) para um principal, um recurso e uma permissão específicos. Ele simula a avaliação e mostra qual política decidiu o resultado: o binding que faltou, a condição que não casou ou a deny rule que venceu. É ferramenta de diagnóstico: não muda nada na política."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Por que a ana não consegue ler este bucket?\ngcloud policy-troubleshoot iam \\\n  //storage.googleapis.com/projects/_/buckets/fin-2026 \\\n  --principal-email=ana@empresa.com.br \\\n  --permission=storage.objects.get\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Policy Analyzer\n\nO **Policy Analyzer** faz a consulta reversa: dado um recurso, uma identidade ou uma permissão, quem efetivamente tem acesso a quê, expandindo grupos e a herança da hierarquia. É a resposta padrão para auditoria e para a pergunta 'quem pode ler este dataset' sem abrir política por política."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# O que a ana consegue fazer neste projeto?\ngcloud asset analyze-iam-policy --project=projeto-rr \\\n  --identity=\"user:ana@empresa.com.br\"\n\n# Quem tem esta permissão sobre o bucket?\ngcloud asset analyze-iam-policy --project=projeto-rr \\\n  --permission=\"storage.objects.get\" \\\n  --full-resource-name=\"//storage.googleapis.com/projects/_/buckets/fin-2026\"\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Cenário da questão\",\"Ferramenta\"],[\"Reduzir papéis largos com base no uso\",\"IAM Recommender\"],[\"Explicar um Access Denied pontual\",\"Policy Troubleshooter\"],[\"Inventário de quem acessa um recurso\",\"Policy Analyzer\"],[\"Elevar privilégio só por janela curta\",\"Privileged Access Manager\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Recommender: REMOVE_ROLE e REPLACE_ROLE a partir do uso observado; revisão obrigatória, nunca auto-aplicado.\n- Troubleshooter: explica negações e concessões ponto a ponto.\n- Policy Analyzer: quem tem acesso a quê, expandindo grupos e hierarquia.\n- O ciclo de prova: conceder mínimo, medir uso, recomendar, revisar, aplicar."
                    }
                ],
                "questions": [
                    {
                        "statement": "Muitos membros têm papéis largos, mas o uso real observado é pequeno. Qual ferramenta sugere papéis menores a partir do uso?",
                        "difficulty": "facil",
                        "explanation": "O IAM Recommender compara permissões concedidas com as usadas e recomenda remover ou trocar por papéis mais estreitos. O Analyzer mapeia acesso, o Troubleshooter diagnostica negações e o Organization Policy Service aplica guardrails.",
                        "options": [
                            {
                                "text": "IAM Recommender",
                                "isCorrect": true
                            },
                            {
                                "text": "Policy Analyzer",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM Policy Simulator",
                                "isCorrect": false
                            },
                            {
                                "text": "Organization Policy Service",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um usuário recebeu Access Denied ao abrir um dataset e você precisa explicar o motivo com base na política vigente. Qual ferramenta?",
                        "difficulty": "facil",
                        "explanation": "O Policy Troubleshooter simula a decisão do IAM para o principal, recurso e permissão informados e aponta a política que causou a negação. Recommender sugere ajustes de papel e o Analyzer inventaria acessos; nenhum dos dois explica uma negação pontual.",
                        "options": [
                            {
                                "text": "Policy Troubleshooter",
                                "isCorrect": true
                            },
                            {
                                "text": "IAM Recommender",
                                "isCorrect": false
                            },
                            {
                                "text": "Policy Analyzer",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM Policy Simulator",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para o relatório de auditoria 'quem consegue ler este bucket do Cloud Storage', qual ferramenta responde?",
                        "difficulty": "medio",
                        "explanation": "O Policy Analyzer consulta por recurso, identidade ou permissão e expande grupos e herança, exatamente o inventário pedido. Troubleshooter explica um caso individual; Recommender e Simulator tratam de recomendação e teste de mudança de política.",
                        "options": [
                            {
                                "text": "Policy Analyzer com query por recurso",
                                "isCorrect": true
                            },
                            {
                                "text": "Policy Troubleshooter com permissão",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM Recommender com insight de uso",
                                "isCorrect": false
                            },
                            {
                                "text": "Policy Simulator com política nova",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação descreve o comportamento das role recommendations do IAM Recommender?",
                        "difficulty": "medio",
                        "explanation": "As recomendações nascem do uso observado na janela de análise e só são aplicadas por decisão humana, com registro em log. Elas não são automáticas, não ampliam o acesso de membros e não se limitam a papéis basic em pastas e organizações.",
                        "options": [
                            {
                                "text": "Surgem do uso observado e nunca são aplicadas sem revisão",
                                "isCorrect": true
                            },
                            {
                                "text": "São aplicadas automaticamente após 90 dias sem ação",
                                "isCorrect": false
                            },
                            {
                                "text": "Sempre aumentam o acesso pra cobrir necessidades futuras",
                                "isCorrect": false
                            },
                            {
                                "text": "Funcionam apenas com papéis basic em pasta e organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: o time aplica a recomendação REPLACE_ROLE de um membro com papel Editor no projeto. O que o Recommender efetivamente faz?",
                        "difficulty": "dificil",
                        "explanation": "REPLACE_ROLE troca o papel por um ou mais papéis mais estreitos, que podem ser pré-definidos ou um custom com só as permissões usadas. Deny policy é outro mecanismo, e nenhum componente do Recommender move papel de nível na hierarquia.",
                        "options": [
                            {
                                "text": "Troca o papel por um ou mais papéis mais restritos",
                                "isCorrect": true
                            },
                            {
                                "text": "Cria uma deny policy com as permissões excedentes",
                                "isCorrect": false
                            },
                            {
                                "text": "Move o papel do projeto pra organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Renova o Editor por mais 90 dias de observação",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Access Context Manager e Privileged Access Manager",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Access Context Manager e Privileged Access Manager\n\nDois controles que respondem perguntas diferentes sobre o mesmo acesso. O Access Context Manager decide sob que condições de contexto (IP, geografia, dispositivo) um acesso vale; o Privileged Access Manager decide por quanto tempo e com que aprovação um privilégio existe."
                    },
                    {
                        "type": "quote",
                        "value": "**Access levels** do ACM são definidos uma vez e reaplicados pelo IAP, pelo VPC Service Controls e por condições IAM. O **PAM** troca papel permanente por elevação just-in-time com aprovação e expiração. Se o enunciado diz 'só durante a manutenção, com aprovação', a resposta é PAM."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Access Context Manager e access levels\n\nO **Access Context Manager (ACM)** é o serviço onde a organização define **access levels**: níveis de confiança que uma requisição precisa cumprir. Os níveis vivem numa **access policy**, o contêiner da organização, e combinam condições:\n\n- **IP de origem** em blocos CIDR (a faixa corporativa);\n- **Geografia** por código de país e região;\n- **Device policy** com o Endpoint Verification: dispositivo gerenciado, criptografia, tela de bloqueio, versão do sistema;\n- **Identidade**, restringindo o nível a principais específicos.\n\nCondições combinam com AND e OR, e um nível pode exigir outro (aninhamento), montando camadas de confiança crescente."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Condição\",\"O que avalia\",\"Exemplo\"],[\"IP de origem\",\"blocos CIDR da requisição\",\"faixa 203.0.113.0/24\"],[\"Geografia\",\"país ou região da origem\",\"BR apenas\"],[\"Device policy\",\"atributos do dispositivo\",\"gerenciado e criptografado\"],[\"Identidade\",\"principal específico\",\"service account de produção\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Onde o access level é aplicado\n\nO ACM define as regras; quem aplica é o serviço de fronteira. A prova cita quatro pontos: **IAP** com Context-Aware Access na frente da aplicação, **VPC Service Controls** controlando entrada e saída de perímetros, **IAM Conditions** com o atributo `request.auth.access_levels` (em cenários com IAP) e o Context-Aware Access do Google Workspace. A checagem de contexto é adicional: o membro também precisa do papel IAM certo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Standard e custom access levels\n\n**Basic (standard) levels** cobrem as condições prontas: IP, geografia, device policy e identidade com combinações AND e OR. **Custom access levels** usam uma parte do CEL para casos que o básico não expressa, como decisões que dependem de dados de um provedor terceiro. Para a prova, segure o essencial: basic combina atributos prontos e custom escreve lógica própria."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Privileged Access Manager: elevação just-in-time\n\nO problema clássico: cinco admins com papéis altos permanentes 'por garantia'. O **Privileged Access Manager (PAM)** inverte o modelo: ninguém fica com privilégio permanente, e a elevação acontece sob demanda, **just-in-time**.\n\nO administrador cria um **entitlement** que declara quem pode pedir, quais papéis podem ser concedidos temporariamente, a duração máxima do grant, se exige justificativa e quem aprova. O membro pede um **grant**; com aprovação, o PAM cria a concessão temporária e **revoga sozinho** no fim do prazo, com tudo registrado em audit logs. Internamente o PAM gerencia bindings com expiração: não edite esses bindings na mão. Entitlements existem em nível de projeto, pasta e organização."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Campo do entitlement\",\"O que define\"],[\"Eligible users\",\"quem pode pedir a elevação\"],[\"Roles\",\"papéis concedidos durante o grant\"],[\"Max duration\",\"duração máxima de cada grant\"],[\"Approvers e justificativa\",\"controle humano e registro do motivo\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Criar o entitlement no projeto\ngcloud pam entitlements create breakglass \\\n  --location=global \\\n  --project=projeto-rr \\\n  --entitlement-file=entitlement.yaml\n\n# Pedir a elevação com justificativa\ngcloud pam grants create --requested-duration=5400s \\\n  --entitlement=breakglass \\\n  --location=global \\\n  --project=projeto-rr \\\n  --justification=\"incidente INC-123\"\n```"
                    },
                    {
                        "type": "quote",
                        "value": "PAM contra IAM Condition de tempo: a condição libera sozinha dentro da janela, sem aprovação e sem registro por evento. Quando o enunciado pede aprovação por elevação e revogação automática, a condição é o distrator e PAM é a resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- ACM define access levels (IP, geo, device policy, identidade) numa access policy da organização.\n- Quem aplica o nível é o serviço: IAP, VPC Service Controls, IAM Conditions, Workspace.\n- Standard levels combinam condições prontas; custom levels usam CEL.\n- PAM: entitlement define quem pede, papéis, duração máxima, justificativa e aprovadores; grants expiram sozinhos.\n- Privilégio permanente vira exceção auditada, não ponto de partida."
                    }
                ],
                "questions": [
                    {
                        "statement": "O portal interno publicado atrás do IAP deve aceitar apenas requisições vindas da faixa IP corporativa. Qual recurso do Access Context Manager expressa isso?",
                        "difficulty": "facil",
                        "explanation": "Um access level com condição de CIDR da faixa corporativa, aplicado no IAP, é o controle de contexto pedido. Org policy de localização restringe onde recursos nascem; condição de tempo não olha IP; service perimeter protege serviços da VPC.",
                        "options": [
                            {
                                "text": "Um access level com condição de IPs em CIDR",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma org policy de restrição de localização",
                                "isCorrect": false
                            },
                            {
                                "text": "Um binding condicional por request.time",
                                "isCorrect": false
                            },
                            {
                                "text": "Um service perimeter com regra de entrada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Administradores precisam do papel de rede apenas durante janelas de manutenção, com aprovação de outro admin e expiração automática. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O PAM concede papéis temporariamente, com aprovação e revogação automática no fim do prazo, que é o requisito da janela de manutenção. ACM cuida de contexto de rede e dispositivo, e IAM Condition libera sem aprovação.",
                        "options": [
                            {
                                "text": "Privileged Access Manager",
                                "isCorrect": true
                            },
                            {
                                "text": "Access Context Manager",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM Conditions",
                                "isCorrect": false
                            },
                            {
                                "text": "Policy Troubleshooter",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dados protegidos por um perímetro do VPC Service Controls só podem ser acessados de dispositivos corporativos gerenciados e criptografados. Como expressar esse requisito?",
                        "difficulty": "medio",
                        "explanation": "O access level com device policy expressa o requisito de dispositivo e é aplicado ao perímetro do VPC Service Controls. Deny policy bloqueia permissões, org policy de Shielded VM é regra de Compute e role custom só restringe permissões.",
                        "options": [
                            {
                                "text": "Access level com device policy no perímetro",
                                "isCorrect": true
                            },
                            {
                                "text": "Deny policy com exceptionPrincipals do grupo",
                                "isCorrect": false
                            },
                            {
                                "text": "Org policy compute.requireShieldedVm",
                                "isCorrect": false
                            },
                            {
                                "text": "Role custom com permissões de leitura",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que um entitlement do Privileged Access Manager define?",
                        "difficulty": "medio",
                        "explanation": "O entitlement declara os usuários elegíveis, os papéis temporários, a duração máxima e os aprovadores, além de poder exigir justificativa. Deny policy nega permissões, e inventário de papéis é trabalho do Policy Analyzer.",
                        "options": [
                            {
                                "text": "Quem pede, quais papéis, duração máxima e aprovação",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma negação permanente de permissões sensíveis",
                                "isCorrect": false
                            },
                            {
                                "text": "O inventário de papéis basic legados da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "A lista de permissões que negam acesso no projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cenário: hoje cinco admins têm papéis altos permanentes por garantia. O requisito é não manter acesso elevado permanente, com cada elevação aprovada, registrada e expirando sozinha. Qual desenho a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "O PAM remove o acesso permanente e cria elevação por evento, com aprovação, justificativa, expiração e audit log. Condição de tempo liberaria sem aprovação; deny policy não concede nada; renovação por script não dá governança por evento.",
                        "options": [
                            {
                                "text": "Trocar papéis permanentes por entitlements do PAM",
                                "isCorrect": true
                            },
                            {
                                "text": "Renovar mensalmente os papéis com script agendado",
                                "isCorrect": false
                            },
                            {
                                "text": "Aplicar deny policies nos papéis altos por padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "Condição request.time liberando horário comercial",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Hierarquia de recursos e organization policies",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Hierarquia de recursos e organization policies\n\nO IAM decide quem pode fazer o quê; a hierarquia decide onde as concessões valem; as organization policies decidem o que a plataforma aceita fazer, independente de quem pede. Esta aula junta os três níveis de raciocínio que a seção de acesso da prova mistura."
                    },
                    {
                        "type": "quote",
                        "value": "Herança de IAM é aditiva: a política efetiva é a **união** dos bindings do recurso e dos ancestrais, e revogar embaixo nunca apaga concessão de cima. Org policy é o guardrail: aplicada em org, pasta ou projeto, restringe operações até de quem tem papel alto."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A hierarquia de recursos\n\nA árvore é fixa: **organização**, **pastas** (folders), **projetos** e recursos. Pastas podem se aninhar e costumam agrupar por ambiente ou por time; o projeto isola cotas, APIs, faturamento e política IAM; cada recurso (bucket, dataset, VM) pertence a um projeto. Toda concessão e toda política de constraint desce por essa árvore."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Herança de política IAM\n\nUm binding concedido num nó vale para ele e para tudo abaixo: papel na pasta aparece em todos os projetos da pasta. A política efetiva de um recurso é a **união** de todos os bindings do recurso e de seus ancestrais.\n\nConsequência que a prova explora: um projeto não pode subtrair o que veio de cima. Se o membro ainda acessa depois de você revogar o binding no projeto, é porque existe outro binding na pasta ou na organização. Para negar pontualmente existe a deny policy da aula 2; para reorganizar, mexa no nó certo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Papel de leitura de dados para todos os projetos da pasta\ngcloud resource-manager folders add-iam-policy-binding 1234567890 \\\n  --member=\"group:dados@empresa.com.br\" \\\n  --role=\"roles/bigquery.dataViewer\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Organization policies como guardrails\n\nA **organization policy** não concede acesso: restringe o que a plataforma aceita fazer, e vale inclusive para quem tem papéis altos. Ela é escrita como **constraints**, de dois tipos: boolean (liga ou desliga um comportamento) e list (define valores permitidos ou negados).\n\nAs três constraints clássicas da prova:\n\n- `iam.disableServiceAccountKeyCreation`: ninguém cria chave de conta de serviço;\n- `compute.requireShieldedVm`: VMs só podem nascer com Shielded VM;\n- `gcp.resourceLocations`: onde os recursos podem ser criados.\n\nAplica-se em organização, pasta ou projeto, e a policy é herdada pelos descendentes por padrão. Nuance cobrada: a política definida no próprio nó **substitui** a herdada; para somar as listas do ancestral às suas, use `inheritFromParent`, e `RestoreDefault` devolve o comportamento padrão da constraint. Quem administra essas políticas precisa de `roles/orgpolicy.policyAdmin`."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Custom org policies\n\nQuando nenhuma constraint pronta cobre a regra da casa (por exemplo, exigir uma etiqueta específica na criação de disco), a organização pode criar **custom constraints** no Organization Policy Service e aplicá-las como qualquer outra. O guia da prova de operações cita explicitamente esse recurso; para a prova de segurança, basta saber que constraint custom existe e segue o mesmo modelo de herança."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"IAM policy\",\"Organization policy\"],[\"Pergunta\",\"quem pode fazer\",\"o que pode ser feito\"],[\"Modelo\",\"bindings que somam acesso\",\"constraints que restringem operações\"],[\"Níveis\",\"org, pasta, projeto, recurso\",\"org, pasta, projeto\"],[\"Herança\",\"união aditiva dos bindings\",\"política do nó substitui a herdada\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"constraint\": \"constraints/iam.disableServiceAccountKeyCreation\",\n  \"booleanPolicy\": { \"enforced\": true }\n}\n```"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Aplicar a policy na organização e conferir no projeto\ngcloud org-policies set-policy policy.json --organization=123456789012\n\ngcloud org-policies describe constraints/iam.disableServiceAccountKeyCreation \\\n  --project=projeto-rr\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Confusão clássica de prova: org policy nunca aparece como resposta de 'conceder acesso', e binding IAM nunca aparece como resposta de 'proibir para todos'. Constraint é plataforma; binding é principal."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Organização, pasta, projeto, recurso: concessão em cima vale embaixo.\n- Política efetiva de IAM é união; sem subtração, deny policy cobre o buraco.\n- Org policy é guardrail de plataforma: disableServiceAccountKeyCreation, requireShieldedVm, resourceLocations.\n- Herdada por padrão; política do nó substitui, inheritFromParent mescla.\n- Custom constraints estendem o modelo para regras próprias."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é a ordem correta da hierarquia de recursos do Google Cloud, do nó mais alto para o mais baixo?",
                        "difficulty": "facil",
                        "explanation": "A ordem é organização, pasta, projeto, recurso: pastas agrupam projetos e o recurso é sempre folha. As demais opções trocam a posição dos nós.",
                        "options": [
                            {
                                "text": "Organização, pasta, projeto, recurso",
                                "isCorrect": true
                            },
                            {
                                "text": "Projeto, pasta, organização, recurso",
                                "isCorrect": false
                            },
                            {
                                "text": "Organização, projeto, pasta, recurso",
                                "isCorrect": false
                            },
                            {
                                "text": "Pasta, organização, recurso, projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como proibir a criação de chaves de conta de serviço em todos os projetos da organização?",
                        "difficulty": "facil",
                        "explanation": "A constraint boolean iam.disableServiceAccountKeyCreation aplicada na organização é o guardrail que desce para toda a árvore. Deny policy por projeto não cobre a organização inteira; revogar papel é frágil diante de novas concessões; Shielded VM é outra regra.",
                        "options": [
                            {
                                "text": "Org policy disableServiceAccountKeyCreation na organização",
                                "isCorrect": true
                            },
                            {
                                "text": "Deny policy por projeto negando iam.serviceAccountKeys.create",
                                "isCorrect": false
                            },
                            {
                                "text": "Revogar o papel roles/iam.serviceAccountKeyAdmin",
                                "isCorrect": false
                            },
                            {
                                "text": "Org policy compute.requireShieldedVm na pasta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Ana perdeu o acesso a um bucket depois que o binding dela foi revogado no projeto, mas o acesso continua funcionando. Por quê?",
                        "difficulty": "medio",
                        "explanation": "A política efetiva é a união dos bindings de todos os níveis, então o acesso vem de outro binding em pasta ou organização. Revogar no projeto só remove aquele binding, e a propagação do IAM é rápida, não de sete dias.",
                        "options": [
                            {
                                "text": "Existe outro binding em pasta ou na organização",
                                "isCorrect": true
                            },
                            {
                                "text": "A revogação no projeto leva sete dias para propagar",
                                "isCorrect": false
                            },
                            {
                                "text": "O papel basic Viewer nunca pode ser revogado",
                                "isCorrect": false
                            },
                            {
                                "text": "O bucket tem uma org policy que restaura o acesso",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O compliance exige que toda VM nasça com Shielded VM e que recursos fiquem apenas em regiões do Brasil. Qual mecanismo atende os dois requisitos?",
                        "difficulty": "medio",
                        "explanation": "Shielded VM obrigatório e localização de recursos são constraints de organization policy (compute.requireShieldedVm e gcp.resourceLocations), que valem para qualquer papel. Deny policies, tags condicionais e custom roles dependem de concessões e não garantem a plataforma.",
                        "options": [
                            {
                                "text": "Org policies de requireShieldedVm e resourceLocations",
                                "isCorrect": true
                            },
                            {
                                "text": "Deny policies negando compute.instances.create no projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Bindings condicionais com resource.matchTag por região",
                                "isCorrect": false
                            },
                            {
                                "text": "Custom roles sem a permissão de criar instâncias",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma pasta aplica gcp.resourceLocations permitindo apenas southamerica-east1. Um projeto abaixo precisa permitir também northamerica-northeast1 sem perder o que vem da pasta. Como configurar a policy do projeto?",
                        "difficulty": "dificil",
                        "explanation": "Por padrão a política do próprio nó substitui a herdada; com inheritFromParent verdadeiro as listas da pasta e do projeto se mesclam. Subir para a organização afetaria toda a árvore, e deny policy não controla localização de criação de recursos.",
                        "options": [
                            {
                                "text": "Política própria com inheritFromParent mesclando as listas",
                                "isCorrect": true
                            },
                            {
                                "text": "Política própria que substitui a herdada sem mesclar",
                                "isCorrect": false
                            },
                            {
                                "text": "Org policy nova na organização permitindo as duas regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "Deny policy no projeto negando as demais regiões",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Rede e perímetro",
        "aulas": [
            {
                "titulo": "Cloud NGFW e regras de firewall",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud NGFW e regras de firewall\n\nA seção **Securing communications and establishing boundary protection** pesa 22% do exame e começa na fronteira mais básica da rede: as regras de firewall da VPC. Nesta aula você domina o modelo distribuído do **Cloud NGFW**, a avaliação por prioridade, o jogo de tags e service accounts como origem e destino, e as políticas hierárquicas que colocam o time de segurança acima do administrador do projeto."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra quatro pontos: **prioridade menor vence** (e deny ganha do allow no empate), regras **stateful e distribuídas**, **tag contra service account** como origem e destino, e a **hierarchical firewall policy** na hierarquia. Cenário de quem manda na rede, resposta na hierarquia."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A família Cloud NGFW\n\nO **Cloud Next Generation Firewall (Cloud NGFW)** é a família de firewall do Google Cloud, e não um appliance: a filtragem é **distribuída**, aplicada na própria instância pelo hipervisor, sem ponto de gargalo e sem tráfego atravessando uma VM de inspeção.\n\nA família se organiza em três tiers, e o nome importa em prova:\n\n- **Cloud NGFW Essentials**: a camada de base, já incluída: regras de firewall da VPC distribuídas com match em camada 3 e 4 (IP, protocolo, porta), **secure tags** para microssegmentação controlada por IAM e address groups.\n- **Cloud NGFW Standard**: acrescenta objetos de camada de aplicação às regras: **FQDN/URL** e **geolocalização** no match, além de listas do **Google Threat Intelligence**; a cobrança incide só no tráfego norte-sul.\n- **Cloud NGFW Enterprise**: o topo da família: **firewall endpoint** na VPC com inspeção avançada por **security profiles** gerenciados pelo Google, como IPS, sandbox de malware e URL filtering, com **TLS inspection**.\n\nPara a prova, o essencial é saber onde cada controle mora: a regra da VPC protege a rede interna; os objetos FQDN do Standard e o endpoint com TLS inspection do Enterprise elevam a inspeção para a camada de aplicação quando o enunciado pede olho dentro do tráfego.\n\n"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Anatomia da regra\n\nToda regra de firewall da VPC responde às mesmas perguntas:\n\n1. **Direção**: `INGRESS` (quem entra na instância) ou `EGRESS` (para onde a instância conecta).\n2. **Ação**: `ALLOW` ou `DENY`.\n3. **Prioridade**: inteiro de 0 a 65535; quanto menor, mais cedo a regra é avaliada. Se você não informa, a regra nasce com prioridade 1000.\n4. **Match**: quem entra ou sai, por intervalo CIDR, tag ou service account.\n5. **Alvo**: a quais instâncias a regra se aplica, por tag de rede ou service account; sem alvo, vale para todas as instâncias da rede.\n\nAs regras são **stateful**: permitida a conexão de entrada, a resposta de volta vai livre, sem precisar de regra de saída espelhada. E toda rede VPC carrega duas regras implícitas de prioridade 65535: **negar todo o ingress** e **permitir todo o egress**. É por isso que a rede nova começa fechada para a internet e aberta para dentro."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Entrada da internet para a camada web\ngcloud compute firewall-rules create allow-web-443 \\\n  --network=vpc-app \\\n  --direction=INGRESS \\\n  --priority=1000 \\\n  --action=ALLOW \\\n  --rules=tcp:443 \\\n  --source-ranges=0.0.0.0/0 \\\n  --target-tags=web\n\n# Deny explicito na frente da allow: prioridade menor vence\ngcloud compute firewall-rules create deny-legacy-telnet \\\n  --network=vpc-app \\\n  --direction=INGRESS \\\n  --priority=500 \\\n  --action=DENY \\\n  --rules=tcp:23\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Prioridade e desempate\n\nA avaliação é simples e a prova explora os dois detalhes:\n\n- Vence a regra de **prioridade menor**: a avaliação para na primeira regra que casa com o tráfego.\n- Duas regras com a **mesma prioridade** e ações conflitantes: o **DENY prevalece** sobre o ALLOW. Não existe ordem de criação desempatando allow contra deny.\n\nSe nenhuma regra casa, o tráfego cai nas regras implícitas: ingress negado, egress permitido. Um clássico de prova: a equipe criou uma allow ampla na prioridade 1000 e continua sem acesso; a resposta está numa deny (explícita ou implícita) com prioridade menor no caminho."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Campo\",\"Valores\",\"Detalhe que a prova cobra\"],[\"direction\",\"INGRESS ou EGRESS\",\"ingress olha a origem, egress olha o destino\"],[\"action\",\"ALLOW ou DENY\",\"no empate de prioridade, DENY vence\"],[\"priority\",\"0 a 65535\",\"menor número avaliado antes; default 1000\"],[\"source-ranges\",\"CIDRs\",\"0.0.0.0/0 significa qualquer origem da internet\"],[\"target-tags ou target-service-accounts\",\"alvo da regra\",\"sem alvo, aplica a todas as instâncias da rede\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Origem e destino: CIDR, tag ou service account\n\nAlém de intervalos CIDR, a regra aceita origens e alvos por **identidade de rede**:\n\n- **Tag de rede (source/target tags)**: rótulo aplicado à instância; a regra casa com quem carrega a tag. Tags de origem funcionam **apenas entre instâncias da mesma rede VPC**.\n- **Service account (source/target service accounts)**: a regra casa com a identidade IAM com que a instância roda. Também vale só dentro da mesma rede.\n\nDuas restrições que rendem questão: **não é possível misturar** tag e service account na mesma regra (origem tag com origem service account, ou alvo tag com alvo service account), e o match por tag ou service account não atravessa **VPC peering**: para tráfego entre redes, use CIDR."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: `--source-tags` e `--source-service-accounts` não combinam na mesma regra, e nenhum dos dois casa tráfego entre redes conectadas por peering. Entre redes, o match é por CIDR."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Hierarchical firewall policies\n\nAs **hierarchical firewall policies** levam o firewall para a hierarquia de recursos: a política é criada na **organização ou em uma pasta** e associada às redes VPC. As regras dela são avaliadas **antes** de qualquer regra da própria rede, e a ação `goto_next` entrega a decisão para o nível seguinte (organização, pasta, depois rede).\n\nO desenho de papéis é o que a prova cobra: o time de segurança central recebe **Compute Organization/Folder Firewall Policy Administrator** e impõe denies corporativos que o administrador da VPC no projeto não consegue sobrescrever. O **network admin** do projeto continua gerindo as regras locais, só que abaixo da política hierárquica."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Politica corporativa criada na pasta\ngcloud compute network-firewall-policies create politica-corp \\\n  --global \\\n  --folder=123456789012\n\n# Deny de SSH da internet que o projeto nao sobrescreve\ngcloud compute network-firewall-policies rules create 1000 \\\n  --firewall-policy=politica-corp \\\n  --global-firewall-policy \\\n  --direction=INGRESS \\\n  --action=deny \\\n  --layer4-configs=tcp:22\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. IP público x privado\n\nInstância com **IP externo** pode receber conexões da internet, se houver regra de ingress que case, tipicamente com `--source-ranges=0.0.0.0/0`. Instância **sem IP externo** não é alcançável da internet: é o desenho de menor superfície.\n\nSem IP externo, dois problemas aparecem e a prova pergunta os dois: como administrar (resposta na aula de IAP, com túnel para SSH e RDP) e como sair para a internet (**Cloud NAT** e **Private Google Access**, última aula do módulo). A regra de firewall nunca cria alcance que o IP não tem: sem endereço externo, ingress da internet não existe."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Regras distribuídas e stateful; implícitas: deny ingress e allow egress na 65535.\n- Prioridade menor vence; no empate, deny vence.\n- Tag e service account só dentro da mesma rede e nunca misturados na mesma regra.\n- Hierarchical firewall policy na organização/pasta precede as regras da rede e separa papéis.\n- Sem IP externo não há ingress da internet; a saída sai por Cloud NAT ou Private Google Access."
                    }
                ],
                "questions": [
                    {
                        "statement": "Duas regras de entrada casam com o mesmo tráfego na porta 22: allow na prioridade 1000 e deny na prioridade 900. Qual efeito?",
                        "difficulty": "facil",
                        "explanation": "A avaliação para na primeira regra que casa, e a prioridade menor é avaliada antes: com 900 contra 1000, o deny é aplicado. Ordem de criação e ação não desempatam quando as prioridades diferem.",
                        "options": [
                            {
                                "text": "O deny vence, porque a prioridade 900 é avaliada antes",
                                "isCorrect": true
                            },
                            {
                                "text": "O allow vence, porque prioridade maior tem mais força",
                                "isCorrect": false
                            },
                            {
                                "text": "O tráfego cai na regra implícita de negação da rede",
                                "isCorrect": false
                            },
                            {
                                "text": "As duas se anulam e a porta 22 fica sem avaliação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como o Cloud NGFW Essentials aplica as regras de firewall de uma VPC?",
                        "difficulty": "facil",
                        "explanation": "As regras do Cloud NGFW Essentials são distribuídas: a filtragem acontece na própria instância, sem appliance no caminho. Firewall endpoint é recurso do nível Enterprise, e o Cloud Router replica rotas, não firewall.",
                        "options": [
                            {
                                "text": "De forma distribuída, filtrando o tráfego na própria instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Por um appliance central instalado no internet gateway",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente em um firewall endpoint gerenciado por região",
                                "isCorrect": false
                            },
                            {
                                "text": "Pelo Cloud Router, que replica as regras entre as sub-redes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Duas regras casam com o mesmo tráfego com a mesma prioridade: uma allow e uma deny. Qual prevalece?",
                        "difficulty": "medio",
                        "explanation": "Quando duas regras têm a mesma prioridade e ações conflitantes, o Google Cloud aplica o deny. Não existe desempate por data de criação entre allow e deny, e a regra implícita só vale quando nenhuma casa.",
                        "options": [
                            {
                                "text": "A deny, porque na igualdade de prioridade a negação vence",
                                "isCorrect": true
                            },
                            {
                                "text": "A allow, porque concessões têm precedência na avaliação",
                                "isCorrect": false
                            },
                            {
                                "text": "A regra criada mais recentemente pelo administrador",
                                "isCorrect": false
                            },
                            {
                                "text": "A implícita de egress, que engole as duas em conflito",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que usar service accounts como origem e destino em regras de firewall é considerado mais forte que usar tags de rede?",
                        "difficulty": "medio",
                        "explanation": "A tag de rede é um campo da instância: quem pode criá-la ou editá-la entra dentro da regra. A service account é identidade IAM, e rodar com ela exige o papel serviceAccountUser, uma concessão que não se resolve editando a VM.",
                        "options": [
                            {
                                "text": "A tag pode ser atribuída por quem cria a VM; a service account exige papel",
                                "isCorrect": true
                            },
                            {
                                "text": "A service account funciona entre redes distintas conectadas por peering",
                                "isCorrect": false
                            },
                            {
                                "text": "Tags só casam em regras de saída, e service accounts em entrada",
                                "isCorrect": false
                            },
                            {
                                "text": "A service account acelera a avaliação da regra no data path",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de segurança precisa impor um deny corporativo de SSH vindo da internet que nenhum administrador de projeto consiga sobrescrever. Qual recurso atende?",
                        "difficulty": "dificil",
                        "explanation": "A política hierárquica criada na organização ou pasta é avaliada antes das regras da própria rede, então o deny não pode ser sobrescrito no projeto. Regra local com prioridade 0 continua abaixo da hierarquia, e Cloud Armor atua só na borda HTTP.",
                        "options": [
                            {
                                "text": "Hierarchical firewall policy na organização com regra deny",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de firewall da VPC com prioridade 0 em cada projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor security policy deny na frente do balanceador",
                                "isCorrect": false
                            },
                            {
                                "text": "Organization policy bloqueando regras allow de ssh na rede",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cloud Armor e o perímetro da aplicação",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud Armor e o perímetro da aplicação\n\nO firewall da VPC protege a rede, mas o ataque de aplicação chega por HTTP: SQL injection, XSS, força bruta em login, bots. O **Cloud Armor** é o WAF gerenciado do Google Cloud rodando **na borda**, junto do balanceador HTTP(S) externo, filtrando o tráfego antes que ele entre na sua VPC. A prova alterna entre Cloud Armor e Cloud NGFW o tempo inteiro, e a diferença é a camada."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a fronteira: **Cloud Armor é camada 7 na borda** (balanceador externo), **Cloud NGFW é camada 3/4 dentro da VPC**. Cenário com SQLi, XSS, bot ou limite de requisições responde Cloud Armor; cenário de porta e sub-rede responde firewall."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Security policies na borda\n\nO Cloud Armor trabalha com **security policies** anexadas ao **backend service** de um balanceador HTTP(S) externo. A política é uma lista ordenada de regras avaliadas por prioridade, terminando em uma **regra default** que define o destino do tráfego que não casou com nada.\n\nCada regra combina **match** (IP de origem, expressão, regra pré-configurada, geolocalização) com **ação**: `allow`, `deny-403`, `redirect`, ou ações de limite de taxa como `throttle` e `rate_based_ban`. O tráfego é filtrado no ponto de presença do Google, o mais longe possível das suas instâncias: ataque volumétrico morre na borda."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Regras pré-configuradas de WAF\n\nAs **regras pré-configuradas** trazem conjuntos do OWASP ModSecurity Core Rule Set prontos: **SQL injection (sqli)**, **XSS**, local e remote file inclusion, execução remota de código, protocolos e scanner detection, entre outros. Cada conjunto tem versão estável e um dial de **sensibilidade** que ajusta o quão agressivo é o bloqueio.\n\nA prática de implantação que a prova espera: começar em modo de **observação** (log sem bloquear), medir falsos positivos e então ativar o bloqueio. A expressão de match usa `evaluatePreconfiguredWaf`."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Politica na borda do balanceador\ngcloud compute security-policies create politica-app \\\n  --description=\"WAF e limite de taxa do app publico\"\n\n# Regra pre-configurada de SQL injection\ngcloud compute security-policies rules create 1000 \\\n  --security-policy=politica-app \\\n  --expression=\"evaluatePreconfiguredWaf('sqli-v33-stable', {'sensitivity': 1})\" \\\n  --action=deny-403\n\n# Regra de limite de taxa: 100 requisicoes por minuto por IP\ngcloud compute security-policies rules create 2000 \\\n  --security-policy=politica-app \\\n  --src-ip-ranges=* \\\n  --action=throttle \\\n  --rate-limit-threshold-count=100 \\\n  --rate-limit-threshold-interval-sec=60 \\\n  --conform-action=allow \\\n  --exceed-action=deny-429 \\\n  --enforce-on-key=IP\n\n# Anexa a politica ao backend service do balanceador externo\ngcloud compute backend-services update app-backend \\\n  --global \\\n  --security-policy=politica-app\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Rate limiting e banimento\n\nO rate limiting do Cloud Armor conta requisições por **chave** e age de duas formas: `throttle` deixa passar até o limite e rejeita o excesso com `deny-429`; `rate_based_ban` bloqueia por um tempo quem estourou o teto. A chave é o detalhe que a prova cobra: `IP` é o padrão, mas `enforce_on_key` aceita **header HTTP, cookie, caminho** e outros atributos da requisição.\n\nContar por IP falha quando o tráfego legítimo sai concentrado, como clientes corporativos atrás do mesmo proxy. Nesse cenário, a chave correta é um header do aplicativo ou um cookie de sessão, não o endereço de origem."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ação\",\"Efeito\",\"Quando usar\"],[\"allow\",\"libera o tráfego que casou\",\"permitir parceiros antes do default deny\"],[\"deny-403\",\"rejeita com HTTP 403\",\"bloquear ataque de WAF e IPs ruins\"],[\"throttle\",\"limita a taxa com deny-429 no excesso\",\"proteger login e APIs de abuso\"],[\"rate_based_ban\",\"bane por tempo quem estoura o teto\",\"conter força bruta e bots\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Adaptive Protection e listas de terceiros\n\nO **Adaptive Protection** usa aprendizado de máquina para montar a baseline do tráfego L7 e emitir **alertas com regra sugerida** quando detecta anomalia compatível com DDoS de aplicação; a regra sugerida pode ser implantada com um comando. Complementos do ecossistema: **reCAPTCHA Enterprise** como desafio antes do acesso e as **named IP lists** de provedores de segurança parceiros, regras de terceiros que mantêm listas de IPs maliciosos ou allowlists de parceiros sem você gerenciar nada.\n\nNa prova, Adaptive Protection aparece ligado à palavra **anomalia** ou **baseline**; as listas de terceiros aparecem ligadas a parceiro de segurança e atualização automática de IPs."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Cloud Armor x Cloud NGFW\n\nA dupla divide o trabalho pela camada:\n\n- **Cloud Armor**: L7, na borda, anexado ao balanceador externo. Vê URL, header, cookie, país de origem. Não protege tráfego que não passa pelo balanceador.\n- **Cloud NGFW (regras da VPC)**: L3/L4, dentro da rede. Vê IP, protocolo e porta, protege o tráfego entre camadas e sub-redes.\n\nNa prova, o enunciado entrega a pista: menção a aplicação web pública, OWASP, bot ou limite de requisições aponta Cloud Armor; menção a porta, sub-rede ou tráfego entre instâncias aponta regra de firewall. E os dois convivem: Armor filtra a borda, as regras da VPC mantêm a segmentação interna."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: Cloud Armor não protege SSH administrativo nem tráfego entre instâncias, porque esse tráfego não passa pelo balanceador HTTP(S). Para isso existem as regras do Cloud NGFW e o IAP."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Security policy anexada ao backend service do balanceador externo; avaliação por prioridade com regra default.\n- Regras pré-configuradas do OWASP: sqli, xss, LFI, RFI, RCE, com dial de sensibilidade; comece observando.\n- Throttle e rate_based_ban; a chave do contador aceita IP, header, cookie e path.\n- Adaptive Protection aprende a baseline e sugere regra no DDoS L7; terceiros entram como named IP lists.\n- Armor na borda em L7, NGFW na VPC em L3/L4: a prova cobra a divisão."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação web pública atrás de um balanceador HTTP(S) externo recebe tentativas de SQL injection. Qual serviço filtra esse ataque?",
                        "difficulty": "facil",
                        "explanation": "O Cloud Armor é o WAF gerenciado anexado ao balanceador externo, e as regras pré-configuradas cobrem SQL injection do conjunto OWASP. Firewall VPC não inspeciona payload HTTP e IAP resolve acesso humano, não ataque de aplicação.",
                        "options": [
                            {
                                "text": "Cloud Armor com regra pré-configurada sqli",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de firewall da VPC negando o IP de origem",
                                "isCorrect": false
                            },
                            {
                                "text": "IAP exigindo identidade antes do backend",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud NAT ocultando o IP das instâncias",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Onde a security policy do Cloud Armor é anexada para proteger um site público?",
                        "difficulty": "facil",
                        "explanation": "A security policy do Cloud Armor é anexada ao backend service do balanceador HTTP(S) externo, que é onde o tráfego de aplicação passa. Ela não se anexa a VPC, roteador ou instância.",
                        "options": [
                            {
                                "text": "Ao backend service do balanceador HTTP(S) externo",
                                "isCorrect": true
                            },
                            {
                                "text": "À rede VPC do projeto em que vivem as instâncias",
                                "isCorrect": false
                            },
                            {
                                "text": "Ao Cloud Router da região da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "À instância de cada servidor web do grupo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O endpoint de login sofre abuso, mas o tráfego legítimo de dois clientes corporativos sai concentrado nos mesmos proxies, e o limite por IP os prejudica. Como ajustar?",
                        "difficulty": "medio",
                        "explanation": "Contar requisições por IP pune quem compartilha endereço de saída; a chave do contador pode ser um header ou cookie do aplicativo com enforce_on_key. Aumentar o teto enfraquece a proteção e desligar o limite abre o endpoint de vez.",
                        "options": [
                            {
                                "text": "Contar a taxa por header ou cookie do aplicativo em vez do IP",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar o teto do limite até os clientes pararem de reclamar",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar o rate limit e manter apenas o deny do WAF",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma allowlist de país para os clientes corporativos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual recurso do Cloud Armor aprende a baseline do tráfego de camada 7, detecta anomalias e sugere regra de mitigação?",
                        "difficulty": "medio",
                        "explanation": "O Adaptive Protection usa aprendizado de máquina sobre a baseline do tráfego L7 e emite alerta com regra sugerida de mitigação. As regras OWASP e as listas de terceiros são estáticas, e cache não detecta ataque.",
                        "options": [
                            {
                                "text": "Adaptive Protection, com aprendizado de máquina",
                                "isCorrect": true
                            },
                            {
                                "text": "As regras pré-configuradas do conjunto OWASP",
                                "isCorrect": false
                            },
                            {
                                "text": "As named IP lists de provedores terceiros",
                                "isCorrect": false
                            },
                            {
                                "text": "O Cloud CDN com cache agressivo das respostas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa já mantém firewall VPC restrito e pergunta por que adicionar Cloud Armor no balanceador externo. Qual justificativa técnica?",
                        "difficulty": "dificil",
                        "explanation": "O Cloud Armor filtra na camada de aplicação, nos pontos de presença do Google, antes de o tráfego entrar na VPC, agregando proteção ao que o firewall já faz. Ele não substitui as regras da VPC nem alcança tráfego interno entre sub-redes.",
                        "options": [
                            {
                                "text": "Filtra em L7 na borda, antes de o tráfego entrar na VPC",
                                "isCorrect": true
                            },
                            {
                                "text": "Substitui as regras do Cloud NGFW nas instâncias do backend",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloqueia também o tráfego entre sub-redes da mesma VPC",
                                "isCorrect": false
                            },
                            {
                                "text": "Cria inspeção de pacotes nas portas de administração",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "IAP, Secure Web Proxy e Certificate Authority Service",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# IAP, Secure Web Proxy e Certificate Authority Service\n\nTrês controles que fecham o perímetro onde o firewall não alcança: o **Identity-Aware Proxy (IAP)** troca rede por identidade no acesso às aplicações e às VMs, o **Secure Web Proxy** controla o tráfego que sai da VPC para a internet e o **Certificate Authority Service** entrega PKI privada sem você operar uma CA. Os três aparecem na prova como resposta de cenário, quase sempre contra VPN e bastion host."
                    },
                    {
                        "type": "quote",
                        "value": "Guarde as trocas que o exame cobra: **IAP no lugar de VPN e bastion**, **Secure Web Proxy no tráfego de saída**, **Private CA na PKI gerenciada**. Enunciado de usuário remoto acessando app interno pede identidade, não IP."
                    },
                    {
                        "type": "text",
                        "value": "## 1. IAP: identidade no lugar de VPN\n\nO **Identity-Aware Proxy (IAP)** inverte a lógica do perímetro clássico: em vez de liberar a rede por IP ou VPN e deixar o aplicativo confiar em quem chegou, o IAP senta na frente do recurso e **autentica a identidade do Google** antes de qualquer byte de aplicação.\n\nO desenho padrão: aplicação interna atrás de um **backend service** com IAP habilitado. Quem acessa precisa do papel **`roles/iap.httpsResourceAccessor`**; sem ele, nem chega ao load balancer. Contexto de dispositivo, localização e IP entram por **access levels** do Access Context Manager como condição extra. É Zero Trust aplicado: identidade e contexto decidem, a localização de rede é indiferente."
                    },
                    {
                        "type": "text",
                        "value": "## 2. IAP TCP forwarding para SSH e RDP\n\nPara administrar VMs, o **IAP TCP forwarding** estabelece túnel autenticado até a porta da instância, **sem IP externo e sem bastion host**. A VM recebe a conexão do **range reservado `35.235.240.0/20`**, e é só para ele que a porta 22 ou 3389 precisa estar aberta.\n\nDo lado de permissões, a pessoa precisa do papel de acesso ao túnel do IAP e de `serviceAccountUser` na service account da instância. E o túnel é auditado como qualquer ação autenticada: quem entrou, em qual VM, quando."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Tunel IAP ate o SSH da VM, sem IP externo\ngcloud compute start-iap-tunnel vm-web \\\n  --zone=us-central1-a \\\n  --port=22 \\\n  --local-port=2222\n\n# A porta 22 abre so para o range do IAP\ngcloud compute firewall-rules create allow-iap-ssh \\\n  --network=vpc-app \\\n  --direction=INGRESS \\\n  --action=ALLOW \\\n  --rules=tcp:22 \\\n  --source-ranges=35.235.240.0/20\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Secure Web Proxy: o perímetro de saída\n\nA regra de firewall decide por IP e porta se o tráfego **sai**; o **Secure Web Proxy** decide por **domínio, categoria e conteúdo**, com **inspeção TLS** e regras de **URL filtering**. Ele é um proxy de saída gerenciado que vive em uma sub-rede da sua VPC: as instâncias apontam para ele e o tráfego para a internet é permitido, negado ou inspecionado por política, com trilha em logging.\n\nO caso de uso que a prova cobra: as VMs precisam de internet para updates e downloads, mas a empresa quer **bloquear domínios e categorias** e enxergar o tráfego HTTPS de saída. A alternativa caseira, proxy em VM própria, vira custo operacional; o Secure Web Proxy entrega o mesmo como serviço."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Controle\",\"Escopo\",\"Responde por\"],[\"IAP\",\"acesso às apps e às portas de admin\",\"identidade no lugar de VPN e bastion\"],[\"Secure Web Proxy\",\"tráfego de saída para a internet\",\"filtragem por URL e inspeção TLS\"],[\"Certificate Authority Service\",\"emissão de certificados\",\"PKI privada gerenciada\"],[\"Cloud Armor\",\"entrada do balanceador externo\",\"WAF e limite de taxa na borda\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de cenário: liberar admin por IP do escritório é frágil, porque IP muda e VPN vira perímetro frouxo. A resposta moderna do exame é IAP com access level, não allowlist de IP."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Certificate Authority Service\n\nO **Certificate Authority Service (Private CA)** é a PKI gerenciada: você cria **CA pools** e **hierarquias** de certificados (raiz e subordinadas), emite e revoga certificados sem operar uma CA em VM. O desenho recomendado é hierárquico: a **raiz fica offline** ou na empresa, e as **CAs subordinadas** do Google emitem no dia a dia, limitando o raio de um comprometimento.\n\nA emissão usa **templates** de certificado que definem extensões, algoritmos e tempo de vida. Os certificados alimentam mTLS interno, o Cloud Load Balancing e o mesh de serviço, e a revogação segue com listas CRL e OCSP gerenciados pelo serviço."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# CA subordinada dentro de um pool, amarrada a raiz da empresa\ngcloud privateca subordinates create ca-apps \\\n  --pool=pool-apps \\\n  --location=us-central1 \\\n  --issuer-pool=pool-raiz \\\n  --subject=\"CN=CA de Aplicacoes,O=Empresa\"\n\n# Emitir certificado de servidor com chave gerada pelo gcloud\ngcloud privateca certificates issue \\\n  --pool=pool-apps \\\n  --location=us-central1 \\\n  --generate-key \\\n  --subject=\"CN=api.empresa.com.br,O=Empresa\" \\\n  --dns-san-domains=api.empresa.com.br\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Juntando as peças\n\nUm perímetro maduro empilha os controles sem sobreposição: **Cloud Armor** na borda para o tráfego de aplicação da internet, **Cloud NGFW** dentro da VPC para segmentação, **IAP** para o acesso humano a apps e portas administrativas, **Secure Web Proxy** para o que sai e **Private CA** para as identidades de máquina em TLS.\n\nA prova monta cenários mistos, e a leitura é sempre a mesma: identifique qual camada do tráfego a questão está descrevendo, entrada de aplicação, acesso administrativo, saída para internet ou identidade de máquina, e escolha o serviço daquela camada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- IAP autentica identidade na frente do backend service; o papel `iap.httpsResourceAccessor` decide quem entra.\n- TCP forwarding: túnel para SSH/RDP pelo range 35.235.240.0/20, sem IP externo nem bastion.\n- Secure Web Proxy: proxy de saída com URL filtering e inspeção TLS dentro da VPC.\n- Private CA: pools e hierarquias, raiz offline, subordinadas emitem; templates controlam o certificado.\n- Enunciado de acesso remoto pede IAP; enunciado de tráfego saindo pede Secure Web Proxy."
                    }
                ],
                "questions": [
                    {
                        "statement": "A equipe precisa administrar via SSH VMs que não têm IP externo, sem abrir portas para a internet e sem manter bastion host. Qual recurso?",
                        "difficulty": "facil",
                        "explanation": "O IAP TCP forwarding cria túnel autenticado até a porta da VM sem IP externo nem bastion, com o comando start-iap-tunnel. Cloud NAT é só saída, e 0.0.0.0/0 na porta 22 expõe o SSH à internet.",
                        "options": [
                            {
                                "text": "IAP TCP forwarding com gcloud compute start-iap-tunnel",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud NAT na sub-rede para expor a porta 22",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma VM bastion com IP público e senha forte",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra de firewall com source-ranges 0.0.0.0/0 na porta 22",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer PKI própria para emitir certificados de mTLS interno sem operar uma CA em servidores. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O Certificate Authority Service é a PKI gerenciada, com pools e hierarquias para emitir certificados internos. Certificate Manager cuida de certificados do balanceador, e o KMS guarda chaves, não emite PKI.",
                        "options": [
                            {
                                "text": "Certificate Authority Service, a Private CA gerenciada",
                                "isCorrect": true
                            },
                            {
                                "text": "Certificate Manager, que emite certificados internos",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud KMS, que assina certificados com chaves assimétricas",
                                "isCorrect": false
                            },
                            {
                                "text": "Secret Manager, que guarda os certificados emitidos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O túnel IAP TCP forwarding está configurado. Qual source range a regra de firewall da VM deve permitir na porta 22?",
                        "difficulty": "medio",
                        "explanation": "O túnel do IAP entra pelo range reservado 35.235.240.0/20, e só ele precisa estar liberado na porta de administração. 0.0.0.0/0 abre o SSH para a internet, e ranges internos não descrevem a origem do túnel.",
                        "options": [
                            {
                                "text": "35.235.240.0/20, o range reservado do IAP",
                                "isCorrect": true
                            },
                            {
                                "text": "0.0.0.0/0, porque o túnel vem da internet",
                                "isCorrect": false
                            },
                            {
                                "text": "10.0.0.0/8, o range interno da VPC corporativa",
                                "isCorrect": false
                            },
                            {
                                "text": "35.235.240.0/28, a máscara enxuta do túnel",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "As VMs da VPC precisam acessar a internet para atualizações, e a política exige bloquear domínios e categorias com inspeção do tráfego HTTPS de saída. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "O Secure Web Proxy controla o tráfego de saída com filtragem por URL e inspeção TLS, dentro da própria VPC. Cloud Armor atua na entrada do balanceador, Cloud NAT não filtra domínio e IAP trata acesso humano.",
                        "options": [
                            {
                                "text": "Secure Web Proxy com URL filtering e inspeção TLS",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud Armor com política de segurança no backend",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud NAT com regras de negação de domínio",
                                "isCorrect": false
                            },
                            {
                                "text": "IAP com access level por categoria de dispositivo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um painel administrativo interno atrás de balanceador deve ficar acessível apenas a um grupo de administradores, de qualquer lugar, sem VPN. Qual desenho?",
                        "difficulty": "dificil",
                        "explanation": "O IAP na frente do backend service autentica a identidade, e o papel httpsResourceAccessor ao grupo decide quem entra, de qualquer rede, sem VPN. Allowlist de IP quebra com endereço dinâmico, e bastion vira outro ativo a manter.",
                        "options": [
                            {
                                "text": "IAP no backend service com papel httpsResourceAccessor ao grupo",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de firewall permitindo os IPs dos escritórios da empresa",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor com allowlist dos países onde está o time",
                                "isCorrect": false
                            },
                            {
                                "text": "Bastion host com autenticação por chave e sem IP externo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "VPC, Shared VPC e segmentação",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# VPC, Shared VPC e segmentação\n\nA VPC é onde a segmentação acontece: sub-redes regionais, camadas de aplicação e regras que só deixam passar o mínimo. Quando vários projetos entram em cena, a prova pergunta entre **Shared VPC** e **VPC peering**, e quando a rede deixa de ser local para virar ativo central. Esta aula cobre o modelo da VPC, o desenho multi-projeto e a segmentação N-tier com service accounts."
                    },
                    {
                        "type": "quote",
                        "value": "A dicotomia do exame: **vários projetos compartilhando UMA rede com administração central é Shared VPC**; **ligar redes distintas sem compartilhar administração é peering** (que não é transitivo). E na segmentação, **service account vale mais que tag**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. VPC, sub-redes e rotas\n\nA **VPC é global**: uma rede alcança regiões distintas sem gateway entre elas, e as **sub-redes são regionais**, definindo o intervalo de IP privados das instâncias daquela região. Não existe domínio de broadcast entre sub-redes: a rede é um tecido único.\n\nAs **rotas** decidem o próximo salto. Toda VPC nasce com a **rota default** (`0.0.0.0/0`) apontando para o internet gateway; rotas estáticas e dinâmicas (via **Cloud Router**) complementam para destinos como túneis VPN e interconexões. A rota default só entrega internet a quem tem **IP externo** ou **Cloud NAT** na frente. E um aviso de hardening: a rede default do projeto vem com regras permissivas prontas (SSH, RDP e ICMP abertos para qualquer origem); ambientes sérios criam rede customizada e constroem as regras do zero."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Shared VPC\n\nNo **Shared VPC**, um projeto central, o **host project**, é dono da rede; os **service projects** são associados a ele e passam a criar instâncias usando sub-redes do host. A administração da rede fica com o time central; o time do service project gerencia as cargas.\n\nA delegação é fina: o papel **`roles/compute.networkUser`** concedido **na sub-rede** (ou na rede) define quais identidades do service project podem usar aquele pedaço. Assim, o time de dados usa a sub-rede de dados e nada além dela, sem nunca ganhar direito de editar firewall ou rotas."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# O projeto central passa a compartilhar a rede\ngcloud compute shared-vpc enable proj-rede\n\n# Associa o service project ao host\ngcloud compute shared-vpc associated-projects add proj-app \\\n  --host-project=proj-rede\n\n# Delega a sub-rede ao time do service project\ngcloud compute networks subnets add-iam-policy-binding subnet-app \\\n  --region=us-central1 \\\n  --member=\"group:time-app@empresa.com.br\" \\\n  --role=roles/compute.networkUser\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Shared VPC x VPC peering\n\nO **VPC peering** liga duas redes distintas, do mesmo projeto ou de projetos diferentes, com os ranges privados roteáveis entre elas. A diferença para o Shared VPC é de **administração e escopo**:\n\n- **Shared VPC**: uma rede só, muitos projetos, IAM por sub-rede, controle central de firewall e rotas. É a resposta para organização com time de rede.\n- **Peering**: redes que permanecem independentes, sem IAM compartilhado, cada dono gerindo a sua. Serve para times que se ligam sem entregar a rede ao centro.\n\nA restrição clássica: **peering não é transitivo**. Se A pareia com B e B com C, A não alcança C. O caminho é peering direto A-C ou desenho hub com **Network Connectivity Center**."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de prova: por que o tráfego entre A e C não passa pelo B comum? Porque peering não é transitivo, e não existe roteamento automático de terceiros na malha."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Segmentação N-tier\n\nA segmentação clássica em camadas: **web** recebe a internet, **app** só conversa com web e banco, **banco** só é alcançado pela camada de aplicação. O desenho usa sub-redes (ou tags e service accounts na mesma rede) e regras mínimas entre as camadas, partindo da negação implícita de ingress.\n\nNa prática, uma regra por fluxo aprovado: web abre 443 para a internet, app aceita 8080 da web, banco aceita 5432 da app. Nada de allow amplo entre camadas, e o tráfego de saída do banco para a internet não tem motivo para existir."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# App -> banco: so a service account do app alcanca o banco\ngcloud compute firewall-rules create allow-app-to-db \\\n  --network=vpc-app \\\n  --direction=INGRESS \\\n  --action=ALLOW \\\n  --rules=tcp:5432 \\\n  --source-service-accounts=sa-app@proj-app.iam.gserviceaccount.com \\\n  --target-service-accounts=sa-db@proj-app.iam.gserviceaccount.com\n\n# Web -> app na porta 8080, com tags\ngcloud compute firewall-rules create allow-web-to-app \\\n  --network=vpc-app \\\n  --direction=INGRESS \\\n  --action=ALLOW \\\n  --rules=tcp:8080 \\\n  --source-tags=web \\\n  --target-tags=app\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Service accounts em vez de tags\n\nTag de rede é conveniente, porém frágil: quem pode criar ou editar instância pode **se autoatribuir a tag** e cair dentro da regra. A **service account** amarra o fluxo a uma identidade IAM: rodar com `sa-db` exige o papel `serviceAccountUser`, concedido por delegação explícita, não por edição de campo na VM.\n\nRegra com `--target-service-accounts` aplica a qualquer instância que roda com aquela identidade, onde quer que ela esteja na rede, e `--source-service-accounts` garante a origem: mesmo que alguém lance uma VM na sub-rede errada, sem a service account certa o tráfego não passa. É o modelo recomendado quando existe separação entre quem opera a carga e quem define o perímetro."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- VPC global, sub-redes regionais; rota default para internet, rotas estáticas e dinâmicas no Cloud Router.\n- Shared VPC centraliza no host project e delega por compute.networkUser na sub-rede.\n- Peering liga redes independentes e não é transitivo; transitividade pede peering direto ou hub.\n- N-tier: regra mínima por fluxo entre camadas, ingress fechado por padrão.\n- Service account em regra é identidade; tag é campo editável, e a prova prefere identidade."
                    }
                ],
                "questions": [
                    {
                        "statement": "Vários projetos precisam usar a mesma rede, com firewall e rotas administrados por um time central e delegação por sub-rede. Qual recurso?",
                        "difficulty": "facil",
                        "explanation": "O Shared VPC concentra a rede no host project e delega sub-redes com compute.networkUser, mantendo firewall e rotas com o time central. Peering liga redes independentes, sem administração compartilhada.",
                        "options": [
                            {
                                "text": "Shared VPC com host project e service projects",
                                "isCorrect": true
                            },
                            {
                                "text": "VPC peering entre as redes de cada projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma VPC default replicada em cada projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Router anunciando as sub-redes entre si",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o escopo de uma VPC e de suas sub-redes no Google Cloud?",
                        "difficulty": "facil",
                        "explanation": "A VPC é um recurso global e as sub-redes são regionais, permitindo uma rede que alcança regiões sem gateway intermediário. As demais combinações invertem o modelo do Google Cloud.",
                        "options": [
                            {
                                "text": "A VPC é global e as sub-redes são regionais",
                                "isCorrect": true
                            },
                            {
                                "text": "A VPC é regional e as sub-redes são zonais",
                                "isCorrect": false
                            },
                            {
                                "text": "VPC e sub-redes são globais, por projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "VPC e sub-redes são regionais, por região",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que regras de firewall com service accounts são mais confiáveis que regras com tags de rede na segmentação?",
                        "difficulty": "medio",
                        "explanation": "A tag é um campo da instância, editável por quem gerencia a VM; a service account exige papel IAM para ser assumida. E o peering não estende o match por service account a redes distintas.",
                        "options": [
                            {
                                "text": "Porque assumir a service account exige papel IAM, não campo editável",
                                "isCorrect": true
                            },
                            {
                                "text": "Porque service accounts casam com tráfego entre redes por peering",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque tags de rede só funcionam nas regras de saída da VPC",
                                "isCorrect": false
                            },
                            {
                                "text": "Porque a avaliação por service account ignora a prioridade",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A VPC A tem peering com B, e B tem peering com C. A aplicação em A precisa alcançar o banco em C. O que acontece?",
                        "difficulty": "medio",
                        "explanation": "O peering é ponto a ponto e não é transitivo: A não alcança C passando pelo B. A solução é peering direto entre A e C ou um desenho hub com Network Connectivity Center.",
                        "options": [
                            {
                                "text": "Não passa: peering não é transitivo, é preciso peering direto A-C",
                                "isCorrect": true
                            },
                            {
                                "text": "Passa pelo B, que funciona como hub e roteia o tráfego entre as pontas",
                                "isCorrect": false
                            },
                            {
                                "text": "Passa se as rotas default forem removidas das três redes",
                                "isCorrect": false
                            },
                            {
                                "text": "Não passa sem Shared VPC entre A e C no projeto B",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Na segmentação N-tier, o banco roda com sa-db e a aplicação com sa-app. Qual regra implementa o menor privilégio no acesso ao banco?",
                        "difficulty": "dificil",
                        "explanation": "A regra de ingress com origem e alvo por service account permite exatamente o fluxo app para banco, o mínimo necessário. CIDR da sub-rede e tags são mais amplos ou editáveis, e a regra de egress abre a direção errada.",
                        "options": [
                            {
                                "text": "Ingress allow tcp:5432 com source sa-app e target sa-db",
                                "isCorrect": true
                            },
                            {
                                "text": "Ingress allow tcp:5432 com source-ranges do CIDR da sub-rede",
                                "isCorrect": false
                            },
                            {
                                "text": "Ingress allow tcp:5432 com source-tags web e target-tags db",
                                "isCorrect": false
                            },
                            {
                                "text": "Egress allow tcp:5432 da sub-rede do banco para 0.0.0.0/0",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "VPC Service Controls e conectividade privada",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# VPC Service Controls e conectividade privada\n\nFirewall protege rede, IAM protege identidade, mas o dado escapa pelos dois: uma credencial válida copia um dataset do BigQuery para um projeto de fora em um comando. O **VPC Service Controls (VPC-SC)** fecha esse buraco com um perímetro em volta das **APIs**, e a conectividade privada (Private Google Access, Private Service Connect, Cloud NAT, HA VPN, Interconnect) completa o desenho em que nada precisa de internet pública."
                    },
                    {
                        "type": "quote",
                        "value": "A frase que resume a aula: **VPC-SC bloqueia exfiltração mesmo com credencial válida**, e a exceção que abre o perímetro é o **access level do Access Context Manager**. Conectividade: sem IP público, saída é Cloud NAT e API é caminho privado."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O perímetro de serviço\n\nO **VPC Service Controls** desenha um perímetro **em torno de serviços**, não de máquinas: você define projetos e VPCs dentro do perímetro e lista as **APIs restritas**, como `bigquery.googleapis.com` e `storage.googleapis.com`.\n\nCom o perímetro ativo, duas classes de fluxo param na fronteira:\n\n1. **Identidade de fora**: um usuário com permissão IAM válida, mas fora do perímetro, não consegue ler o bucket; a permissão continua existindo, o perímetro nega a operação.\n2. **Rede de fora**: chamadas às APIs restritas que não vêm de projeto ou rede do perímetro são rejeitadas.\n\nO IAM continua controlando o que cada identidade pode fazer; o VPC-SC controla **de onde** a operação é aceita. São camadas somadas, não concorrentes."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Exceções: access levels e regras de fronteira\n\nPerímetro sem válvula trava a operação. As exceções do VPC-SC:\n\n- **Access levels** criados no **Access Context Manager**: condições como IP de origem, dispositivo gerenciado e geolocalização; o perímetro aceita a identidade que casa com o nível anexado.\n- **Ingress e egress rules**: exceções direcionais explícitas para identidades, projetos e serviços específicos, no lugar do buraco genérico.\n\nA direção que a prova cobra: access level regula **quem de fora entra**; egress rule regula **para onde o dado pode sair**, por exemplo permitir cópia do BigQuery para exatamente um bucket parceiro."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Perimetro regular em volta dos projetos e das APIs de dados\ngcloud services vpc-sc create perimetro-dados \\\n  --perimeter-type=regular \\\n  --perimeter-title=\"Perimetro de dados\" \\\n  --perimeter-resources=projects/123456789012 \\\n  --perimeter-restricted-services=storage.googleapis.com,bigquery.googleapis.com\n\n# Nivel de acesso: escritorio com dispositivo gerenciado\ngcloud access-context-manager levels create confianca-corp \\\n  --policy=123456789012 \\\n  --title=\"Confianca corporativa\" \\\n  --basic-level-spec=nivel.json \\\n  --combine-function=AND\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Private Google Access\n\nO **Private Google Access** resolve o acesso das VMs às APIs do Google **sem IP externo**: habilitado na sub-rede, as instâncias alcançam `private.googleapis.com` (e o VIP `restricted.googleapis.com`, que serve só as APIs compatíveis com VPC-SC) por IP interno, com rota privada.\n\nÉ o complemento natural do perímetro: as cargas falam com as APIs por caminho privado e o VPC-SC fecha a fronteira. Para o **datacenter**, a mesma lógica existe como **Private Google Access para hosts on-premises**: o tráfego sai pela interconexão ou VPN e chega ao VIP reservado, sem passar pela internet."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Private Service Connect\n\nO **Private Service Connect (PSC)** cria **endpoints com IP privado dentro da sua VPC** para consumir serviços sem peering: um endereço na faixa que você escolhe aponta para as **APIs do Google** (bundle `all-apis`) ou para um **serviço publicado por outro time**.\n\nA diferença para o Private Google Access: o PGA é comportamento da sub-rede com VIPs fixos do Google; o PSC dá **seu próprio IP** de endpoint, reutilizável entre VPCs e sem sobreposição de CIDR entre redes. É a resposta quando o enunciado pede acesso privado a APIs ou a serviços de produto com endereço interno e sem peering."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Cloud NAT, HA VPN e Cloud Interconnect\n\n- **Cloud NAT**: SNAT gerenciado no Cloud Router; as VMs **saem** para a internet sem IP externo. Só saída: não publica serviço nenhum.\n- **HA VPN**: túneis redundantes com SLA de 99,99%, entre VPCs ou entre VPC e datacenter.\n- **Cloud Interconnect**: conexão física dedicada (Dedicated) ou via parceiro (Partner), para banda e latência previsíveis entre datacenter e VPC.\n\nO trio cobre as duas direções que faltam no desenho: saída da VPC para a internet (NAT) e caminho privado do datacenter para a nuvem (VPN ou Interconnect)."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Saida para internet sem IP externo nas VMs\ngcloud compute routers create roteador-nat \\\n  --network=vpc-app \\\n  --region=us-central1\n\ngcloud compute routers nats create nat-saida \\\n  --router=roteador-nat \\\n  --region=us-central1 \\\n  --auto-allocate-nat-external-ips \\\n  --nat-all-subnet-ip-ranges\n\n# Endpoint privado para as APIs do Google na sua VPC\ngcloud compute addresses create psc-apis \\\n  --global \\\n  --purpose=PRIVATE_SERVICE_CONNECT \\\n  --address=10.64.0.10 \\\n  --network=vpc-app\n\ngcloud compute forwarding-rules create fr-psc-apis \\\n  --global \\\n  --network=vpc-app \\\n  --address=psc-apis \\\n  --target-google-apis-bundle=all-apis\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Necessidade\",\"Serviço\",\"Detalhe\"],[\"VMs sem IP externo acessando a internet\",\"Cloud NAT\",\"apenas saída, com SNAT no Cloud Router\"],[\"VMs sem IP externo acessando APIs do Google\",\"Private Google Access\",\"VIP privado por sub-rede\"],[\"Endpoint com IP seu para APIs e serviços\",\"Private Service Connect\",\"endereço interno sem peering\"],[\"Conectar o datacenter à VPC\",\"HA VPN ou Interconnect\",\"túnel redundante ou circuito dedicado\"],[\"Impedir exfiltração pelas APIs\",\"VPC Service Controls\",\"perímetro com access levels\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: Cloud NAT não serve para publicar serviço nem para liberar acesso administrativo. Entrada da internet é IP externo ou balanceador; administração de VM é IAP."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- VPC-SC cerca APIs: identidade de fora com credencial válida não lê, e chamada de rede de fora não passa.\n- Access level do ACM abre por contexto; ingress e egress rules abrem por exceção explícita.\n- Private Google Access na sub-rede; para on-premises, VIP reservado alcançado pela interconexão.\n- PSC: endpoint com IP seu para APIs do Google e serviços publicados, sem peering.\n- Cloud NAT é só saída; HA VPN e Interconnect ligam o datacenter à VPC."
                    }
                ],
                "questions": [
                    {
                        "statement": "Dezenas de VMs sem IP externo precisam baixar atualizações da internet. Qual serviço habilita essa saída sem expor as VMs?",
                        "difficulty": "facil",
                        "explanation": "O Cloud NAT faz o SNAT das VMs sem IP externo, permitindo a saída para internet sem expor as instâncias. PSC resolve acesso a APIs e IAP resolve administração, não saída genérica.",
                        "options": [
                            {
                                "text": "Cloud NAT configurado no Cloud Router da VPC",
                                "isCorrect": true
                            },
                            {
                                "text": "Private Service Connect com bundle all-apis",
                                "isCorrect": false
                            },
                            {
                                "text": "IAP TCP forwarding para a internet",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Interconnect com o provedor local",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma credencial válida tenta copiar dados de um dataset do BigQuery para um projeto de fora da organização. Qual controle impede a exfiltração?",
                        "difficulty": "facil",
                        "explanation": "O VPC Service Controls cerca as APIs: mesmo com credencial e permissão válidas, a identidade de fora do perímetro não lê os dados. Firewall e Cloud Armor não veem chamada de API de cliente externo.",
                        "options": [
                            {
                                "text": "VPC Service Controls com perímetro nas APIs de dados",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de firewall negando o egress na porta 443",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor com regra deny no balanceador",
                                "isCorrect": false
                            },
                            {
                                "text": "Rota default removida da VPC do projeto de origem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Analistas externos precisam consultar dados dentro do perímetro VPC-SC apenas de dispositivos gerenciados pela empresa. Qual mecanismo abre a exceção?",
                        "difficulty": "medio",
                        "explanation": "O access level do Access Context Manager codifica condições como dispositivo gerenciado e IP, e anexado ao perímetro abre a exceção. Firewall por IP não avalia dispositivo, e egress rule libera saída, não entrada.",
                        "options": [
                            {
                                "text": "Access level do Access Context Manager anexado ao perímetro",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de firewall com os IPs fixos dos analistas",
                                "isCorrect": false
                            },
                            {
                                "text": "Egress rule liberando a cópia para o projeto dos analistas",
                                "isCorrect": false
                            },
                            {
                                "text": "IAP com reCAPTCHA Enterprise no console",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer consumir as APIs do Google por um endereço IP privado escolhido por eles, reutilizável em várias VPCs sem peering. Qual recurso?",
                        "difficulty": "medio",
                        "explanation": "O Private Service Connect cria endpoint com IP privado seu, consumindo as APIs pelo bundle all-apis sem peering. O Private Google Access usa VIPs fixos por sub-rede, sem IP escolhido por você.",
                        "options": [
                            {
                                "text": "Private Service Connect com endpoint all-apis",
                                "isCorrect": true
                            },
                            {
                                "text": "Private Google Access habilitado na sub-rede",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud NAT com IP externo reservado estático",
                                "isCorrect": false
                            },
                            {
                                "text": "HA VPN entre as VPCs da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O datacenter conectado por Dedicated Interconnect precisa alcançar as APIs do Google por caminho privado, com o tráfego sujeito ao perímetro VPC-SC. Qual desenho?",
                        "difficulty": "dificil",
                        "explanation": "O caminho privado para on-premises usa o VIP restricted.googleapis.com, que serve só APIs compatíveis com VPC-SC, anunciado pela interconexão com DNS apontando a ele. Cloud NAT não publica APIs e o PSC não se estende ao datacenter.",
                        "options": [
                            {
                                "text": "Rotear o VIP restricted.googleapis.com pela interconexão com DNS para ele",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud NAT no roteador da VPC publicando as APIs do Google ao datacenter local",
                                "isCorrect": false
                            },
                            {
                                "text": "Private Service Connect no datacenter com endereço global",
                                "isCorrect": false
                            },
                            {
                                "text": "HA VPN de backup com SNAT das origens do datacenter",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 5 - Proteção de dados",
        "aulas": [
            {
                "titulo": "Sensitive Data Protection",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Sensitive Data Protection\n\nA seção **Ensuring data protection** responde por 23% do exame e começa pela pergunta mais básica de governança: que dado sensível você tem, onde ele está e o que fazer com ele. O **Sensitive Data Protection (SDP)**, o antigo Cloud DLP, é o serviço do Google Cloud para descobrir, classificar e desidentificar PII em repositórios dentro e fora da nuvem. Nesta aula você aprende a linguagem do serviço, infoTypes, templates e jobs, e as transformações que a prova cobra na hora de desidentificar."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três movimentos: **descobrir** (perfis de dados), **inspecionar** (jobs com infoTypes e templates) e **desidentificar** (redação, pseudonimização e FPE). Memorize a tabela de transformações: ela aparece em cenário."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O serviço e o vocabulário\n\nO SDP existe para três verbos: **descobrir**, **inspecionar** e **desidentificar**. Os casos de uso da documentação são os cenários de prova: achar **shadow data** espalhada pelos repositórios da empresa, desidentificar datasets de análise antes de compartilhar, redigir tokens sensíveis de inputs em tempo real e sustentar conformidade com GDPR, HIPAA e PCI DSS. Os achados (findings) podem ser exportados para o Pub/Sub e para o **Security Command Center**, o que conecta a descoberta de PII ao fluxo de operações de segurança."
                    },
                    {
                        "type": "text",
                        "value": "## 2. infoTypes, templates e jobs de inspeção\n\nO **infoType** é o tipo de informação que a inspeção procura: `EMAIL_ADDRESS`, `PHONE_NUMBER`, `CREDIT_CARD_NUMBER`, entre centenas de detectores embutidos. Quando o padrão é próprio, como um número de CPF num formato interno ou um código de cliente, você cria um **infoType customizado** com expressão regular ou dicionário.\n\nA inspeção nasce do **template de inspeção** (inspection template): infoTypes, limites e regras de detecção num objeto reutilizável, aplicável a vários jobs. O **job de inspeção** varre um alvo suportado, hoje tabela do BigQuery, bucket ou pasta do Cloud Storage e kind do Datastore. Os **hybrid jobs** examinam payloads enviados de qualquer fonte, o que leva o SDP para dentro do seu pipeline. Para checagens pontuais e síncronas, sem guardar achados no Google Cloud, existe a chamada `content.inspect`."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cria um template de inspeção reutilizável na API do SDP\ncurl -X POST \\\n  -H \"Authorization: Bearer $TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d @inspect-template.json \\\n  \"https://dlp.googleapis.com/v2/projects/proj-dados/locations/global/inspectTemplates\"\n```"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"inspectTemplate\": {\n    \"displayName\": \"PII padrao\",\n    \"inspectConfig\": {\n      \"infoTypes\": [\n        { \"name\": \"EMAIL_ADDRESS\" },\n        { \"name\": \"PHONE_NUMBER\" },\n        { \"name\": \"CREDIT_CARD_NUMBER\" }\n      ]\n    }\n  }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Descoberta contínua e perfis de dados\n\nInspeção é pontual e detalhada; **descoberta (discovery)** é o modo contínuo. Você configura uma scan configuration em nível de organização, pasta ou projeto, com infoTypes de interesse, frequência de varredura e ações de conclusão, e o serviço gera **perfis de dados (data profiles)** dos repositórios: quais colunas e objetos têm dado sensível e com que risco. A régua da documentação: perfil para enxergar o todo em grande volume, inspeção para detalhe por instância. Os perfis alimentam BigQuery e Security Command Center e viram o inventário de PII que a auditoria pede."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Transformações de desidentificação\n\nDesidentificar é transformar o dado sensível mantendo a utilidade do resto. O menu da prova:\n\n- **Redação (redact)**: substitui o valor pelo nome do infoType, como `[EMAIL_ADDRESS]`. Irreversível.\n- **Masking**: troca caracteres por um fixo, como `ana@*****`.\n- **Tokenização (pseudonimização)**: substitui por token gerado com chave criptográfica; o mesmo input gera sempre o mesmo token, e quem tem a chave consegue reverter.\n- **Format-preserving encryption (FPE)**: criptografa preservando formato e comprimento; um documento continua parecendo válido.\n- **Bucketing e date shifting**: generalizam valores em faixas e deslocam datas.\n\nA saída pode ser uma cópia desidentificada de um bucket do Storage criada por job, ou a chamada síncrona `content.deidentify` no meio da requisição, com um **de-identification template** que define as transformações."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Transformação\",\"O que faz\",\"Reversível\"],[\"Redação\",\"substitui o valor pelo nome do infoType\",\"não, destrói o valor\"],[\"Masking\",\"esconde caracteres com um valor fixo\",\"não\"],[\"Tokenização\",\"troca por token de chave criptográfica\",\"sim, com a chave\"],[\"FPE\",\"criptografa preservando o formato\",\"sim, com a chave\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. No pipeline e o risco de reidentificação\n\nO SDP entra no pipeline de duas formas: job varrendo o repositório antes de o dado seguir adiante, ou chamada da API no meio do fluxo, inclusive dentro do Dataflow, redigindo o que chega antes de gravar no BigQuery. Antes e depois de desidentificar, a **análise de risco** mede a chance de reidentificação de dados estruturados no BigQuery com métricas como **k-anonymity**: se a combinação de quasi-identificadores (CEP, idade, profissão) for única, pseudonimizar nome e e-mail não salva ninguém. A prova usa esse raciocínio: transformação errada ainda reidentifica."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: tokenização e FPE são **reversíveis para quem tem a chave**. Se o cenário pede impossibilidade prática de reidentificação sem guardar segredo nenhum, a resposta é redação ou masking. E FPE é a escolha quando o valor precisa continuar com formato válido, como em dados de teste."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- SDP descobre, inspeciona e desidentifica PII; achados vão para Pub/Sub e Security Command Center.\n- infoType é o que a inspeção procura; detectores customizados cobrem padrões próprios via regex ou dicionário.\n- Templates de inspeção e de desidentificação são reutilizáveis; jobs varrem BigQuery, Storage e Datastore; hybrid jobs escaneiam qualquer fonte.\n- Descoberta gera perfis contínuos; transformações: redação, masking, tokenização, FPE, bucketing e date shifting; k-anonymity mede o risco de reidentificação."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time precisa de um inventário contínuo de onde há PII nos repositórios do projeto, para apresentar à auditoria. Qual capacidade do Sensitive Data Protection atende?",
                        "difficulty": "facil",
                        "explanation": "A descoberta gera perfis de dados de forma contínua, por organização, pasta ou projeto, mostrando onde há dado sensível e com que risco. Inspeção é pontual e detalhada, e k-anonymity mede risco de reidentificação, não inventaria repositórios.",
                        "options": [
                            {
                                "text": "Descoberta com perfis de dados por organização ou projeto",
                                "isCorrect": true
                            },
                            {
                                "text": "Inspeção híbrida de payloads enviados de qualquer fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografia dos objetos com chave do Cloud KMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Análise de k-anonymity das tabelas do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No Sensitive Data Protection, o que é um infoType?",
                        "difficulty": "facil",
                        "explanation": "O infoType define o tipo de informação que a inspeção procura, como EMAIL_ADDRESS ou PHONE_NUMBER. Template guarda a configuração, job executa a varredura e k-anonymity é métrica de risco, papéis diferentes do infoType.",
                        "options": [
                            {
                                "text": "O tipo de informação que a inspeção procura, como EMAIL_ADDRESS",
                                "isCorrect": true
                            },
                            {
                                "text": "O template que define as transformações de desidentificação",
                                "isCorrect": false
                            },
                            {
                                "text": "O job que varre um bucket do Cloud Storage periodicamente",
                                "isCorrect": false
                            },
                            {
                                "text": "A métrica que mede o risco de reidentificação do dataset",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um bucket do Cloud Storage recebe exportações com dados de clientes. O time quer achar e-mails, telefones e cartões, com cada ocorrência e sua localização exata. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "O job de inspeção faz a varredura profunda de um recurso, no caso o bucket, e reporta cada instância encontrada com localização. A descoberta gera perfil de alto nível sem o detalhe por ocorrência, e content.deidentify transforma em vez de inspecionar.",
                        "options": [
                            {
                                "text": "Job de inspeção com template de infoTypes no bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Descoberta com perfis de dados no nível da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "content.deidentify com template de transformações",
                                "isCorrect": false
                            },
                            {
                                "text": "Análise de risco com k-anonymity na tabela exportada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Para um dataset de analytics, o time precisa substituir nomes e e-mails por valores estáveis: o mesmo cliente gera sempre o mesmo valor, e quem tiver a chave deve conseguir reverter. Qual transformação?",
                        "difficulty": "medio",
                        "explanation": "A tokenização determinística troca o valor por token gerado com chave criptográfica: é estável para o mesmo input e reversível para quem tem a chave. Redação e masking destroem o valor original, e date shifting só desloca datas.",
                        "options": [
                            {
                                "text": "Tokenização determinística com chave criptográfica",
                                "isCorrect": true
                            },
                            {
                                "text": "Redação, substituindo o valor pelo nome do infoType",
                                "isCorrect": false
                            },
                            {
                                "text": "Masking com caractere fixo em parte do valor",
                                "isCorrect": false
                            },
                            {
                                "text": "Date shifting com deslocamento aleatório de datas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma área precisa gerar um ambiente de teste a partir de dados reais: os CPFs devem continuar com formato e dígitos válidos para os sistemas legados, sem permitir a reidentificação. Qual transformação?",
                        "difficulty": "dificil",
                        "explanation": "A format-preserving encryption criptografa preservando formato e comprimento, então o dado continua passando pelas validações legadas sem ser o real. Redação e masking quebram o formato, e bucketing agrupa valores, o que inviabiliza o teste dos sistemas.",
                        "options": [
                            {
                                "text": "Format-preserving encryption, que preserva o formato",
                                "isCorrect": true
                            },
                            {
                                "text": "Redação total, trocando o valor pelo nome do infoType",
                                "isCorrect": false
                            },
                            {
                                "text": "Masking que esconde os primeiros dígitos do documento",
                                "isCorrect": false
                            },
                            {
                                "text": "Bucketing, agrupando os CPFs em faixas de valores",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Secret Manager e metadados de instância",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Secret Manager e metadados de instância\n\nProteger dados também é proteger credenciais: senha de banco, chave de API, certificado. A prova testa onde essa credencial vive e como a workload a obtém. As duas respostas do Google Cloud: **Secret Manager** para segredos de aplicação e o **metadata server** para a credencial da conta de serviço attachada, que dispensa chave JSON em arquivo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra: Secret Manager com **versões, IAM por segredo e rotação por Pub/Sub**, contra variável de ambiente e arquivo; e o metadata server entregando **token** da conta de serviço, com SSRF e endpoints legados na mira do atacante."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Segredos versionados com IAM por segredo\n\nUm segredo no Secret Manager é um objeto com **versões**: cada versão carrega um payload, e a aplicação pede uma versão específica ou `latest`. Trocar a senha é criar versão nova; a antiga fica para rollback. A replicação pode ser gerenciada pelo Google ou **user-managed**, com as regiões escolhidas por você.\n\nA autorização é **IAM no próprio segredo**, não só no projeto: `roles/secretmanager.secretAccessor` para ler o payload, enquanto `roles/secretmanager.viewer` vê metadados sem ver o valor. O acesso a cada versão gera **audit log de Data Access**, então dá para provar quem leu qual segredo e quando."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cria o segredo com o valor vindo do stdin\necho -n \"S3nh4F0rte\" | gcloud secrets create db-password --data-file=-\n\n# A aplicação só lê o payload com este papel no segredo\ngcloud secrets add-iam-policy-binding db-password \\\n  --member=\"serviceAccount:app@proj-dados.iam.gserviceaccount.com\" \\\n  --role=\"roles/secretmanager.secretAccessor\"\n\n# A aplicação busca a versão em uso\ngcloud secrets versions access latest --secret=db-password\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Contra variável de ambiente e arquivo\n\nA variável de ambiente parece inofensiva e aparece em todo incidente: vaza para subprocessos, `docker inspect`, dumps de crash, logs de CI e ferramentas de diagnóstico. Arquivo de segredo na VM pede distribuição, rotação manual e limpeza de disco. O Secret Manager troca isso por IAM, versionamento, auditoria e rotação, sem reconstruir a imagem do contêiner."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Prática\",\"Problema principal\",\"Melhor alternativa\"],[\"Variável de ambiente\",\"vaza para subprocesso, dump e log de CI\",\"Secret Manager\"],[\"Arquivo de segredo na VM\",\"distribuição e rotação manuais\",\"Secret Manager\"],[\"Chave JSON de conta de serviço\",\"credencial longa parada em disco\",\"token do metadata server\"],[\"Secret Manager\",\"gerenciamento central versionado\",\"é a prática recomendada\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Rotação com tópico Pub/Sub e função\n\nO Secret Manager não inventa valor novo de segredo. Você agenda com `--rotation-period` (mínimo de uma hora, em segundos) e `--next-rotation-time` em ISO 8601; na data marcada, o serviço publica a mensagem `SECRET_ROTATE` no **tópico Pub/Sub** associado ao segredo e remarca a próxima rotação. Quem age é o seu código: uma **função do Cloud Run** assina o tópico, gera a credencial nova no sistema dono (banco, provedor externo), cria a nova versão do segredo e atualiza o que for preciso. Se a entrega falhar, a mensagem é retentada por até sete dias."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ngcloud secrets create api-key-terceiros \\\n  --replication-policy=automatic \\\n  --next-rotation-time=2027-01-05T09:00:00Z \\\n  --rotation-period=2592000s \\\n  --topics=projects/proj-dados/topics/rotacao-segredos\n\n# A função do Cloud Run escuta o tópico e cria a nova versão\ngcloud run deploy rotaciona-segredos --source . \\\n  --function rotacionar \\\n  --trigger-topic rotacao-segredos\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. O metadata server e a credencial da workload\n\nToda VM do Compute Engine, e todo nó do GKE, tem um **metadata server** link-local em `169.254.169.254`, também acessível por `metadata.google.internal`. É dele que a workload obtém o **token OAuth de curta duração da conta de serviço attachada**: nenhuma chave JSON em disco, e o token vale cerca de uma hora, renovado no pedido seguinte. A requisição ao endpoint v1 exige o header `Metadata-Flavor: Google`; sem ele, o servidor nega."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Token da conta de serviço attachada, sem chave em arquivo\ncurl -s -H \"Metadata-Flavor: Google\" \\\n  \"http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. SSRF, endpoints legados e disable-endpoints\n\nO ataque clássico contra o metadata server é **SSRF**: convencer a aplicação a fazer uma requisição para `169.254.169.254` e entregar a resposta, que contém o token da conta de serviço. O header obrigatório do v1 derruba parte dos vetores, mas SSRF server-side controla os headers do pedido. Os **endpoints legados** (v0.1 e v1beta1) são piores: dispensam o header, então qualquer requisição cega já extrai credencial. A mitigação direta é o atributo de metadados `disable-endpoints=TRUE` na instância, que desliga esses endpoints antigos, somada a uma conta de serviço de **mínimo privilégio**: token vazado com escopo mínimo limita o dano."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ngcloud compute instances create app-interna \\\n  --machine-type=n2-standard-2 \\\n  --service-account=app@proj-dados.iam.gserviceaccount.com \\\n  --scopes=https://www.googleapis.com/auth/devstorage.read_only \\\n  --metadata=disable-endpoints=TRUE\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: a prova oferece gerar chave JSON da conta de serviço para a VM usar. Em workload dentro do Google Cloud, a resposta é o token do metadata server; chave JSON é o plano B de workload fora do Google, e mesmo lá o indicado é Workload Identity Federation."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Secret Manager: segredos versionados, IAM por segredo (`secretAccessor` para o payload) e auditoria de leitura.\n- Variável de ambiente e arquivo são o anti-padrão; a prova espera a troca por Secret Manager.\n- Rotação: o serviço publica `SECRET_ROTATE` no Pub/Sub; a função do Cloud Run cria a nova versão e atualiza o sistema.\n- Metadata server entrega token de curta duração da conta de serviço attachada; v1 exige `Metadata-Flavor: Google`; `disable-endpoints=TRUE` desliga os endpoints legados explorados por SSRF."
                    }
                ],
                "questions": [
                    {
                        "statement": "Por que guardar a senha do banco no Secret Manager em vez de variável de ambiente?",
                        "difficulty": "facil",
                        "explanation": "O Secret Manager traz versionamento, IAM por segredo, audit log de cada leitura e rotação centralizada. A variável de ambiente funciona em contêiner, mas vaza para subprocessos, dumps e logs, e o serviço não troca o valor sozinho.",
                        "options": [
                            {
                                "text": "Versões, IAM por segredo, auditoria e rotação central",
                                "isCorrect": true
                            },
                            {
                                "text": "Variáveis de ambiente não são suportadas no Cloud Run",
                                "isCorrect": false
                            },
                            {
                                "text": "O serviço criptografa o tráfego de saída da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "O Secret Manager troca a senha automaticamente sozinho",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como uma aplicação em VM do Compute Engine obtém credencial da conta de serviço attachada, sem chave JSON em disco?",
                        "difficulty": "facil",
                        "explanation": "O metadata server da instância entrega o token OAuth de curta duração da conta de serviço attachada, dispensando chave em arquivo. Chave JSON é justamente o que a pergunta exclui, e senha ou certificado não são credencial de conta de serviço.",
                        "options": [
                            {
                                "text": "Token de curta duração do metadata server",
                                "isCorrect": true
                            },
                            {
                                "text": "Chave JSON exportada e montada em segredo no boot",
                                "isCorrect": false
                            },
                            {
                                "text": "Senha da conta de serviço guardada no Cloud KMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Certificado cliente emitido pelo Secret Manager",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Na data agendada de rotação de um segredo com tópico configurado, o que o Secret Manager faz?",
                        "difficulty": "medio",
                        "explanation": "O serviço apenas publica a mensagem SECRET_ROTATE no tópico Pub/Sub do segredo e remarca a próxima rotação; criar a versão nova é papel do seu assinante, tipicamente uma função do Cloud Run. Ele não gera valor sozinho nem desabilita a versão atual.",
                        "options": [
                            {
                                "text": "Publica SECRET_ROTATE no tópico Pub/Sub do segredo",
                                "isCorrect": true
                            },
                            {
                                "text": "Gera o novo valor e cria a versão automaticamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Desabilita a versão atual e registra no Cloud Logging",
                                "isCorrect": false
                            },
                            {
                                "text": "Envia notificação por e-mail aos administradores",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma aplicação web busca URLs informadas pelo usuário. O time encontrou requisições para 169.254.169.254 lendo o token da conta de serviço pelos endpoints legados, que dispensam header. Qual mitigação imediata?",
                        "difficulty": "medio",
                        "explanation": "O atributo disable-endpoints=TRUE nos metadados da instância desliga os endpoints legados, fechando o caminho sem header que o SSRF explorou. Firewall da VPC não filtra o metadata server link-local, e trocar de identidade ou plataforma não remove o endpoint vulnerável.",
                        "options": [
                            {
                                "text": "Definir disable-endpoints=TRUE nos metadados da instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Bloquear a faixa 169.254.0.0/16 no firewall da VPC",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a conta de serviço por usuário com senha forte",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover a aplicação para o Cloud Run sem conta de serviço",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A auditoria exige: credencial de banco fora de variável de ambiente, log de cada leitura e troca a cada 30 dias sem redeploy da aplicação. Qual desenho atende?",
                        "difficulty": "dificil",
                        "explanation": "O Secret Manager cobre os três requisitos: valor versionado fora da env var, Data Access log por leitura e rotação agendada com função do Cloud Run criando a nova versão. Pipeline de CI trocando env var exige redeploy, e chave JSON é credencial longa em disco.",
                        "options": [
                            {
                                "text": "Secret Manager com rotação agendada e função no tópico",
                                "isCorrect": true
                            },
                            {
                                "text": "Variável de ambiente trocada por pipeline mensal de CI",
                                "isCorrect": false
                            },
                            {
                                "text": "Chave JSON da conta de serviço rotacionada no IAM",
                                "isCorrect": false
                            },
                            {
                                "text": "Senha embutida na imagem com rebuild mensal do serviço",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Criptografia: GMEK, CMEK, CSEK e EKM",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Criptografia: GMEK, CMEK, CSEK e EKM\n\nTodo dado no Google Cloud é criptografado em repouso por padrão com AES-256 e chaves do Google. O que a prova mede é a **escala de controle**: quanto mais conformidade o cenário exige, mais a chave sai das mãos do Google. GMEK, CMEK, CSEK e Cloud EKM são os quatro degraus, e escolher o degrau pelo requisito é a habilidade cobrada."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a régua: padrão sem esforço é **GMEK**; controlar rotação, acesso e auditoria é **CMEK**; o Google não pode guardar a chave é **CSEK**; a chave precisa morar fora do Google é **Cloud EKM**. CMEK é o degrau mais cobrado."
                    },
                    {
                        "type": "text",
                        "value": "## 1. GMEK: a criptografia padrão\n\nO **Google-managed encryption key (GMEK)** é o padrão dos serviços de dado em repouso: o Google gera a chave, guarda, usa e troca periodicamente, com **envelope encryption** (o dado com uma DEK, a DEK com a KEK). Não há configuração nem custo de chave, e nada a auditar: você não controla o ciclo. Para a maioria das cargas é o suficiente, e é a resposta quando o enunciado não traz requisito de conformidade."
                    },
                    {
                        "type": "text",
                        "value": "## 2. CMEK: a chave é sua, o serviço é gerenciado\n\nNo **customer-managed encryption key (CMEK)**, a chave simétrica vive num keyring do **Cloud KMS** no seu projeto. O Google continua guardando o material, mas o controle é seu: define a rotação, decide quem usa via IAM e o uso da chave gera **audit logs** do KMS. O serviço que criptografa o dado (Storage, BigQuery, Spanner) atua por um **service agent** que precisa de `roles/cloudkms.cryptoKeyEncrypterDecrypter` na chave. Retirar esse papel, ou desabilitar a chave, corta o acesso ao dado sem apagar nada. Versões ativas geram custo enquanto existem, pagas pelo projeto dono da chave."
                    },
                    {
                        "type": "text",
                        "value": "## 3. CSEK: a chave que o Google não guarda\n\nNo **customer-supplied encryption key (CSEK)**, você gera uma chave AES-256 e a entrega junto com a requisição. O Google usa e, ao final da operação, o material é descartado dos servidores: fica só o **hash SHA-256** para reconhecer a chave, e hash não descriptografa nada. Consequência dura: **perdeu a chave, perdeu o dado**, sem recuperação. O CSEK funciona em Cloud Storage (por objeto, sem chave default de bucket, sem console e com TLS obrigatório) e em Compute Engine para discos, snapshots e imagens, com `--csek-key-file` no gcloud. Serviços como o Storage Transfer Service e o Dataflow não operam objetos com CSEK, e a rotação de chave é feita reescrevendo o objeto."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Upload com CSEK: a chave viaja no header e o Google não a guarda\ncurl -X POST \\\n  -H \"Authorization: Bearer $TOKEN\" \\\n  -H \"x-goog-encryption-algorithm: AES256\" \\\n  -H \"x-goog-encryption-key: $CHAVE_BASE64\" \\\n  -H \"x-goog-encryption-key-sha256: $HASH_BASE64\" \\\n  --data-binary @clientes.csv \\\n  \"https://storage.googleapis.com/upload/storage/v1/b/bucket-sensitive/o?uploadType=media&name=clientes.csv\"\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Modelo\",\"Quem guarda a chave\",\"Pontos de atenção\"],[\"GMEK\",\"Google, sem configuração\",\"sem controle de ciclo ou auditoria\"],[\"CMEK\",\"Cloud KMS do seu projeto\",\"service agent precisa de acesso\"],[\"CSEK\",\"só você, o Google descarta\",\"perda da chave é perda do dado\"],[\"Cloud EKM\",\"EKM externo, fora do Google\",\"indisponibilidade trava o acesso\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Cloud EKM: a chave fora do Google\n\nO **Cloud External Key Manager (Cloud EKM)** mantém o material da chave num **EKM (external key manager)** fora do Google Cloud, em parceiros como Fortanix, Futurex e Thales, na sua infraestrutura ou em outra nuvem. O material nunca sai do EKM e nunca é compartilhado com o Google; em chaves simétricas, o Cloud KMS gera ainda um material interno, e descriptografar exige as duas partes. As **key versions** de uma chave EKM apontam para a chave externa por referência, e a revogação é literal: retirar a permissão do projeto no EKM derruba as operações, os dados ficam inacessíveis e não há recuperação sem a chave externa. Chaves EKM servem como CMEK nos serviços integrados, de BigQuery e Storage a GKE e Spanner."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Escolhendo pelo requisito\n\nA régua de decisão em quatro perguntas:\n\n1. Sem requisito específico de conformidade: GMEK, sem trabalho.\n2. Conformidade pede controle de rotação, auditoria de uso e botão de revogação: CMEK.\n3. Regulação proíbe o provedor de armazenar a chave: CSEK, aceitando o risco operacional.\n4. Soberania ou exigência de a chave viver fora do Google, com revogação imediata e unilateral: Cloud EKM.\n\nQuanto mais alto o degrau, mais o risco operacional é seu: CSEK e EKM transformam gestão de chave em gestão de continuidade. A prova cobra exatamente esse trade-off."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha número um da seção: CMEK não significa que o Google não tem acesso à chave, significa que o ciclo é seu. Se o enunciado diz que o Google não pode guardar a chave, a resposta é CSEK; se diz que a chave precisa estar fora do Google Cloud, é Cloud EKM."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- GMEK é o padrão: AES-256 com envelope encryption, sem configuração e sem controle do ciclo.\n- CMEK: chave no seu Cloud KMS, com rotação, IAM, audit logs e revogação de acesso via service agent.\n- CSEK: AES-256 entregue por requisição, o Google guarda só o hash; perda da chave é perda do dado; Storage e Compute Engine.\n- Cloud EKM: material num EKM externo, nunca compartilhado com o Google; revogação no EKM trava o acesso nos serviços integrados."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual criptografia é aplicada por padrão, sem qualquer configuração, num bucket recém-criado?",
                        "difficulty": "facil",
                        "explanation": "O GMEK é o padrão de todo dado em repouso: chave gerada, guardada e trocada pelo Google. CMEK, CSEK e EKM exigem configuração explícita do cliente em maior ou menor grau.",
                        "options": [
                            {
                                "text": "GMEK, chaves gerenciadas pelo Google",
                                "isCorrect": true
                            },
                            {
                                "text": "CMEK com chave do Cloud KMS do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "CSEK entregue em cada requisição do cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud EKM com chave em parceiro externo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A política de segurança proíbe que o Google armazene a chave de criptografia dos objetos. Qual modelo atende?",
                        "difficulty": "facil",
                        "explanation": "A CSEK é fornecida por requisição e descartada após a operação; o Google retém apenas o hash SHA-256, que não descriptografa nada. CMEK e EKM guardam material no serviço, e GMEK é tudo do Google.",
                        "options": [
                            {
                                "text": "CSEK, chave fornecida por requisição e descartada",
                                "isCorrect": true
                            },
                            {
                                "text": "CMEK, chave guardada em keyring do seu projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "GMEK, com rotação periódica feita pelo Google",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud EKM, com chave externa e material interno",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer rotação agendada, audit log do uso da chave e poder cortar o acesso aos dados sem apagá-los, mantendo a chave em serviço gerenciado do Google Cloud. Qual modelo?",
                        "difficulty": "medio",
                        "explanation": "A CMEK entrega os três controles com a chave hospedada no Cloud KMS: agenda de rotação, audit logs e revogação desabilitando a chave ou cortando o service agent. CSEK não é serviço gerenciado e GMEK não dá controle de ciclo.",
                        "options": [
                            {
                                "text": "CMEK com chave simétrica no Cloud KMS",
                                "isCorrect": true
                            },
                            {
                                "text": "CSEK com chave entregue a cada requisição",
                                "isCorrect": false
                            },
                            {
                                "text": "GMEK com envelope encryption do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "TLS mútuo com certificado do Certificate Manager",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um bucket usa CMEK e a versão da chave com que os objetos foram cifrados foi desabilitada. O que acontece com os dados?",
                        "difficulty": "medio",
                        "explanation": "Com a versão desabilitada, os downloads falham porque a decifração fica impossibilitada, e reabilitar a versão devolve o acesso. O serviço não reescreve objetos sozinho nem publica nada; o dado permanece intacto no bucket.",
                        "options": [
                            {
                                "text": "Downloads falham até a versão ser reabilitada",
                                "isCorrect": true
                            },
                            {
                                "text": "Os objetos são reescritos com a nova versão primária",
                                "isCorrect": false
                            },
                            {
                                "text": "Os objetos ficam públicos até outra chave ser usada",
                                "isCorrect": false
                            },
                            {
                                "text": "Nada muda, pois o bucket mantém a chave em cache",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A matriz europeia exige que a chave de criptografia viva fora do Google Cloud e possa ser revogada unilateralmente, mantendo os dados em BigQuery e Storage. Qual solução e o que ocorre na revogação?",
                        "difficulty": "dificil",
                        "explanation": "O Cloud EKM mantém o material num EKM externo aceito como CMEK nos serviços integrados; revogar a permissão do projeto no EKM faz as operações falharem e o acesso cai na hora. Reescrever objetos, destruir CMEK ou pedir rotação ao suporte não atendem chave fora do Google com revogação unilateral.",
                        "options": [
                            {
                                "text": "Cloud EKM: revogar no EKM externo trava as operações",
                                "isCorrect": true
                            },
                            {
                                "text": "CSEK: reescrever todos os objetos a cada revogação",
                                "isCorrect": false
                            },
                            {
                                "text": "CMEK: destruir a chave do projeto para invalidar tudo",
                                "isCorrect": false
                            },
                            {
                                "text": "GMEK: pedir rotação imediata ao suporte do Google",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cloud KMS na prática e lifecycle de objetos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud KMS na prática e lifecycle de objetos\n\nA aula anterior escolheu o modelo de criptografia; esta opera o **Cloud KMS**: keyrings, chaves, versões, rotação, importação e as permissões que separam quem usa a chave de quem a administra. No fim, o lifecycle de objetos do Storage e a revogação via CMEK fecham o ciclo de vida do dado protegido."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra: **rotação automática só existe para chave simétrica**, versões antigas seguem habilitadas e cobradas, **import job expira em três dias**, e `cryptoKeyEncrypterDecrypter` para usar contra `cloudkms.admin` para gerenciar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Keyring, cryptokey e versões\n\nO **keyring** é o contêiner de chaves numa location; dentro dele nasce a **cryptokey**, com um propósito (**encryption** para simétrica, ou assimétrica de assinatura e descriptografia) e um **protection level**: software, HSM ou externo. Cada chave tem **versões**: a versão primária cifra as operações novas, e os dados antigos continuam amarrados às versões que os criptografaram."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ngcloud kms keyrings create kr-dados --location=us-east1\n\ngcloud kms keys create chave-clientes \\\n  --keyring=kr-dados --location=us-east1 \\\n  --purpose=encryption \\\n  --rotation-period=7776000s \\\n  --next-rotation-time=2027-01-10T09:00:00Z\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Rotação automática e os estados da versão\n\nA rotação automática (`--rotation-period` com `--next-rotation-time`) cria uma versão nova e a torna primária, e existe **apenas para chaves simétricas**: assimétricas exigem distribuição da parte pública e rotacionam manual. Dois pontos que a prova explora: a rotação **não re-criptografa** os dados existentes, que seguem legíveis com as versões antigas; e as versões antigas **continuam habilitadas e gerando custo** até serem destruídas.\n\nSobre estados: uma versão **enabled** cifra e decifra. **Disable** suspende o uso na hora sem destruir material, e é o freio de emergência, reversível ao reabilitar. **Destroy** agenda a destruição após um período de espera; cumprido o prazo, o material é destruído de forma irrecuperável, e dado que dependa daquela versão morre junto. Antes de destruir, confirme que nada usa a versão."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Importando chave própria (BYOK)\n\nPara trazer material gerado fora do Google, o caminho é o **import job**: criado no keyring, com um método que define a chave RSA de envelopamento (3072 ou 4096 bits, OAEP), ele **expira em três dias**. A chave alvo nasce vazia com `--skip-initial-version-creation` (e `--import-only` se toda versão será importada); o material, envolvido com a chave pública do job, entra como versão importada. Em chave importada, a rotação automática vem desabilitada por padrão, e chaves `--import-only` só rotacionam manualmente."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ngcloud kms import-jobs create job-importacao \\\n  --location=us-east1 --keyring=kr-dados \\\n  --import-method=rsa-oaep-3072-sha1-aes-256 \\\n  --protection-level=software\n\ngcloud kms keys create chave-herdada \\\n  --keyring=kr-dados --location=us-east1 \\\n  --purpose=encryption --protection-level=software \\\n  --skip-initial-version-creation\n\ngcloud kms keys versions import --import-job=job-importacao \\\n  --keyring=kr-dados --location=us-east1 --key=chave-herdada \\\n  --algorithm=google-symmetric-encryption \\\n  --target-key-file=material.bin\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Permissões e auditoria\n\nQuem **usa** a chave precisa de `roles/cloudkms.cryptoKeyEncrypterDecrypter`: é esse papel que o service agent de um serviço recebe para operar uma CMEK. Quem **gerencia** o ciclo (criar, rotacionar, destruir) usa `roles/cloudkms.admin`, e separar os dois é least privilege clássico de prova: o administrador da chave não precisa decifrar dados, e o serviço que cifra não precisa destruir versões. O KMS gera audit logs de **Admin Activity** para criação e destruição; os **Data Access logs** cobrem o uso criptográfico, mas precisam ser habilitados, pois vêm desligados por padrão."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Lifecycle de objetos no Storage\n\nO lifecycle gerencia o destino dos objetos no nível do bucket: regras com uma **ação** e uma ou mais **condições**, que o objeto precisa cumprir todas. Ações: `Delete`, `SetStorageClass` e abortar multipart incompleto. Condições que a prova cita: `age` (dias desde a criação), `numNewerVersions` (com versionamento), `isLive`, `matchesStorageClass` e `matchesPrefix`. As ações rodam de forma assíncrona, e uma configuração nova pode levar até 24 horas para valer por completo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ncat > lifecycle.json <<'EOF'\n{\n  \"rule\": [\n    {\n      \"action\": { \"type\": \"Delete\" },\n      \"condition\": { \"age\": 365, \"isLive\": false }\n    }\n  ]\n}\nEOF\n\ngcloud storage buckets update gs://bucket-sensitive \\\n  --lifecycle-file=lifecycle.json\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Revogação de acesso com CMEK\n\nRegras de lifecycle apagam objetos no fim da retenção; a CMEK trava o acesso no meio do caminho. Um bucket com chave padrão do KMS depende do service agent do Storage com `cryptoKeyEncrypterDecrypter`: retirar o papel, desabilitar a versão ou destruí-la torna os objetos ilegíveis, sem apagar nada e sem mexer no bucket. Reabilitar a versão devolve o acesso. Quando a destruição é definitiva, o efeito se chama crypto-shredding: o controle fino que a prova descreve como revogar o acesso ao dado sem deletá-lo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ação no KMS\",\"Efeito nos dados com CMEK\",\"Reversível\"],[\"Retirar papel do service agent\",\"leituras e escritas novas falham\",\"sim, reconceder\"],[\"Desabilitar a versão da chave\",\"downloads falham, dado intacto\",\"sim, reabilitar\"],[\"Destruir a versão da chave\",\"dado ilegível em definitivo\",\"não\"],[\"Rotacionar a chave\",\"dados novos com versão nova\",\"não se aplica\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Duas pegadinhas: rotação não re-criptografa dado antigo, e lifecycle Delete não é controle de acesso, é higiene de retenção e custo. Quem precisa cortar leitura usa a CMEK ou o IAM, não regra de lifecycle."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Keyring contém chaves por location; cryptokey tem propósito e protection level; versões têm primária.\n- Rotação automática só para simétrica; não re-criptografa dados; versões antigas seguem ativas e cobradas.\n- Estados: disable suspende reversivelmente, destroy é irrecuperável após o período de espera.\n- Import job (3 dias, RSA de envelopamento) traz material próprio; chave nasce vazia com `--skip-initial-version-creation`.\n- `cryptoKeyEncrypterDecrypter` para usar, `cloudkms.admin` para gerenciar; Data Access logs precisam ser habilitados.\n- Lifecycle apaga e muda classe por condições; revogação de acesso se faz com a CMEK."
                    }
                ],
                "questions": [
                    {
                        "statement": "Para qual tipo de chave o Cloud KMS oferece rotação automática agendada?",
                        "difficulty": "facil",
                        "explanation": "A rotação automática cria versões novas e existe apenas para chaves simétricas. Assinaturas assimétricas exigem distribuição manual da parte pública, e chaves importadas têm rotação automática desabilitada por padrão.",
                        "options": [
                            {
                                "text": "Somente chaves simétricas de criptografia",
                                "isCorrect": true
                            },
                            {
                                "text": "Chaves assimétricas de assinatura digital",
                                "isCorrect": false
                            },
                            {
                                "text": "Chaves importadas com protection level HSM",
                                "isCorrect": false
                            },
                            {
                                "text": "Qualquer chave com versão primária definida",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual papel o service agent de um serviço recebe para criptografar e descriptografar dados com uma CMEK?",
                        "difficulty": "facil",
                        "explanation": "O papel de uso da chave é o cryptoKeyEncrypterDecrypter, concedido ao service agent do serviço. O admin gerencia o ciclo da chave, e secretAccessor e owner são papéis de outros contextos, com privilégio errado ou excessivo.",
                        "options": [
                            {
                                "text": "roles/cloudkms.cryptoKeyEncrypterDecrypter",
                                "isCorrect": true
                            },
                            {
                                "text": "roles/cloudkms.admin no projeto da chave",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/secretmanager.secretAccessor no segredo",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/owner no projeto onde a chave reside",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time vai importar material de chave gerado no HSM local para o Cloud KMS. O que precisa saber sobre import jobs?",
                        "difficulty": "medio",
                        "explanation": "O import job define a chave RSA de envelopamento do material e expira em três dias, exigindo um job novo se passar do prazo. Ele não sincroniza com o HSM de origem nem habilita rotação automática, que vem desabilitada em chave importada.",
                        "options": [
                            {
                                "text": "O import job expira em três dias e define a chave de envelopamento",
                                "isCorrect": true
                            },
                            {
                                "text": "O import job sincroniza a chave com o HSM de origem continuamente",
                                "isCorrect": false
                            },
                            {
                                "text": "O import job habilita rotação automática da chave importada",
                                "isCorrect": false
                            },
                            {
                                "text": "O import job importa a chave para qualquer keyring da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Após suspeita de comprometimento, o time quer suspender o uso de uma versão de chave CMEK mantendo os dados intactos e a opção de voltar atrás. O que fazer?",
                        "difficulty": "medio",
                        "explanation": "Desabilitar a versão suspende o uso na hora, preserva o material e é reversível ao reabilitar, exatamente o freio de emergência. Destruir é irrecuperável após o período de espera, e rotacionar não impede o uso da versão suspeita pelos dados antigos.",
                        "options": [
                            {
                                "text": "Desabilitar a versão até o incidente se encerrar",
                                "isCorrect": true
                            },
                            {
                                "text": "Destruir a versão e recriar a chave do zero",
                                "isCorrect": false
                            },
                            {
                                "text": "Rotacionar a chave para gerar versão primária nova",
                                "isCorrect": false
                            },
                            {
                                "text": "Apagar o keyring e restaurar backup do bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um bucket com versionamento deve manter apenas as três versões mais recentes de cada objeto. Qual regra de lifecycle atende?",
                        "difficulty": "dificil",
                        "explanation": "A condição numNewerVersions 3 combinada com isLive false apaga versões não atuais quando existem três mais novas, o caso clássico de retenção de versões. age conta dias desde a criação e SetStorageClass muda classe, não apaga.",
                        "options": [
                            {
                                "text": "Delete com numNewerVersions 3 e isLive false",
                                "isCorrect": true
                            },
                            {
                                "text": "Delete com age 3 e matchesStorageClass STANDARD",
                                "isCorrect": false
                            },
                            {
                                "text": "SetStorageClass com numNewerVersions 3 e isLive true",
                                "isCorrect": false
                            },
                            {
                                "text": "Delete com createdBefore na data de hoje e age 1",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Confidential Computing e workloads de IA",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Confidential Computing e workloads de IA\n\nCriptografia em repouso protege o dado parado; TLS protege o dado na rede. Falta o dado **em uso**, exposto na memória enquanto é processado. O Confidential Computing fecha essa lacuna com memória criptografada e ambientes isolados até de administradores, e é a base para processar dados sensíveis de IA: treino, inferência e casamento de dados entre partes."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra: **VMs Confidential** com memória criptografada, **Confidential Space** isolando de insiders e admins com atestação, e pipeline de IA protegido com **CMEK, VPC-SC e SDP**. Cite os nomes novos: Vertex AI virou parte do Gemini Enterprise Agent Platform."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O dado em uso\n\nEnquanto a aplicação processa o dado, ele vive em texto claro na memória da máquina. O hypervisor, o host e um insider com acesso privilegiado ao projeto podem, em tese, observar essa memória. Ameaças internas e requisitos de processamento conjunto de dados sensíveis levaram ao **Confidential Computing**: criptografar o dado durante o processamento, com chaves que o próprio processador guarda e que nem o Google acessa."
                    },
                    {
                        "type": "text",
                        "value": "## 2. VMs Confidential\n\nA **VM Confidential** criptografa a memória inline, com a tecnologia **AMD SEV-SNP** nas séries que suportam o recurso. A doc resume a adoção: marcar uma opção na criação, sem mudar código, com desempenho próximo da VM padrão. O modelo de ameaça endereçado é o host e o administrador, pois as chaves de memória vivem no processador. No GKE, os **Confidential GKE Nodes** levam a mesma proteção aos nós, com chaves geradas no hardware por nó. Dataflow e Dataproc podem processar dados em VMs Confidential, e há VMs Confidential com GPU (NVIDIA H100) para cargas de IA, protegendo o dado do ingresso na GPU até a saída do resultado."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Confidential Space e atestação\n\nO **Confidential Space** é um ambiente de execução confiável (TEE) gerenciado: seu contêiner roda isolado **dos seus próprios administradores e dos do Google**, com garantias de integridade de código. A peça que fecha a confiança é a **atestação**: a parte que envia dados verifica, remotamente, que o código que vai processá-los é exatamente o combinado, antes de liberar a informação. É o cenário clássico de análise conjunta e treino de modelo entre empresas: cada parte tem garantia criptográfica de que ninguém, nem a outra parte nem o operador da infraestrutura, vê o dado bruto."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Confidential Matching\n\nO **Confidential Matching**, do Ads Data Manager, é a aplicação do modelo ao casamento de dados: cruzar dados de primeira parte com os do Google com criptografia de ponta a ponta, construído sobre o Confidential Space, sem expor o dado bruto de nenhum lado. Para a prova, guarde o conceito: matching criptografado entre partes é Confidential Computing aplicado, não um recurso do Sensitive Data Protection."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Protegendo workloads de IA\n\nOs nomes mudaram em 2026: o Vertex AI virou parte do **Gemini Enterprise Agent Platform**. Os endpoints são **Agent Platform Endpoints** (antigos Vertex AI Endpoints), os modelos vivem no **Agent Platform Model Registry** (antigo Model Registry) e o **Agent Studio** substituiu o Vertex AI Studio. O dado de treino, o modelo treinado e os artefatos são ativos a proteger, e a receita da prova combina três camadas:\n\n- **SDP**: desidentificar PII do dataset antes do treino.\n- **CMEK**: criptografar datasets, buckets de artefatos e recursos da plataforma com chave sua no KMS.\n- **VPC Service Controls**: perímetro em volta dos serviços de dados e de IA, bloqueando exfiltração por credencial comprometida.\n\nPara inferência sensível, endpoints privados e, no limite, processamento em VMs Confidential com GPU."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ativo do pipeline\",\"Risco\",\"Controle\"],[\"Dataset de treino\",\"PII que vaza no treino\",\"SDP para desidentificar\"],[\"Buckets e artefatos\",\"acesso com credencial roubada\",\"CMEK com chave do projeto\"],[\"Serviços de dados e IA\",\"exfiltração fora do perímetro\",\"VPC Service Controls\"],[\"Modelo treinado\",\"roubo e uso indevido\",\"Model Registry com CMEK e IAM\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. IA responsável no essencial\n\nA prova não pede filosofia, pede prática: mínimo de dado necessário e desidentizado por padrão; avaliação de viés e qualidade antes de promover o modelo; transparência com documentação de modelo; e governança de acesso ao modelo e aos logs de inferência. Nada disso substitui as camadas técnicas: CMEK, VPC-SC e Confidential Computing somam, não competem."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: Confidential Computing não substitui CMEK nem IAM, ele cobre a janela em que o dado está em memória. Cenário de insider ou host malicioso aponta para VM Confidential ou Confidential Space; cenário de exfiltração por credencial aponta para VPC Service Controls."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Confidential Computing protege dado em uso: memória criptografada com chaves no processador (AMD SEV-SNP), sem mudar código.\n- Confidential GKE Nodes levam a proteção aos nós; Confidential Dataflow e Dataproc processam em VMs Confidential; há GPU confidencial para IA.\n- Confidential Space: TEE gerenciado, isolado de insiders e admins, com atestação remota do código.\n- Confidential Matching cruza dados de primeira parte com criptografia, sobre o Confidential Space.\n- Pipeline de IA: SDP no dataset, CMEK nos recursos, VPC-SC no perímetro; nomes novos: Agent Platform Endpoints, Model Registry e Agent Studio."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual janela de exposição o Confidential Computing fecha?",
                        "difficulty": "facil",
                        "explanation": "O Confidential Computing criptografa o dado em uso, enquanto é processado na memória. Repouso e trânsito já são cobertos por criptografia padrão e TLS, e o BigQuery estrutura dado, não protege memória.",
                        "options": [
                            {
                                "text": "Dados em uso, enquanto processados na memória",
                                "isCorrect": true
                            },
                            {
                                "text": "Dados em repouso nos buckets do Cloud Storage",
                                "isCorrect": false
                            },
                            {
                                "text": "Dados em trânsito entre VPCs conectadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Dados estruturados nas tabelas do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Duas empresas querem treinar um modelo com dados sensíveis de ambas, sem que nenhuma parte, nem os operadores da infraestrutura, veja o dado bruto. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O Confidential Space roda o contêiner em TEE isolado de insiders e admins, e a atestação permite a cada parte verificar o código antes de enviar dados. VPC compartilhada não isola das partes, e EKM e SDP não protegem processamento conjunto.",
                        "options": [
                            {
                                "text": "Confidential Space com atestação do código",
                                "isCorrect": true
                            },
                            {
                                "text": "VMs Confidential em VPC compartilhada",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud EKM com chave externa de cada empresa",
                                "isCorrect": false
                            },
                            {
                                "text": "SDP com tokenização cruzada dos datasets",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer impedir que uma credencial comprometida exfiltre datasets do projeto de IA pela internet. Qual controle?",
                        "difficulty": "medio",
                        "explanation": "O VPC Service Controls cria o perímetro em volta dos serviços de dados e de IA, bloqueando cópias de dados para fora mesmo com credencial válida. CMEK protege repouso e VM Confidential protege memória, mas nenhum dos dois contém exfiltração por API.",
                        "options": [
                            {
                                "text": "VPC Service Controls ao redor dos serviços de dados",
                                "isCorrect": true
                            },
                            {
                                "text": "CMEK em todos os buckets de artefatos do treino",
                                "isCorrect": false
                            },
                            {
                                "text": "VMs Confidential nos endpoints de inferência",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor com regra de rate limit por IP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Antes de enviar o dataset de clientes para o treino, o time precisa remover PII mantendo utilidade estatística. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "O Sensitive Data Protection desidentifica com redação, tokenização e FPE, mantendo a utilidade analítica do dataset. KMS criptografa sem remover PII, Confidential Matching casa dados de anúncios e Secret Manager guarda credenciais, não transforma datasets.",
                        "options": [
                            {
                                "text": "Sensitive Data Protection com transformações",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud KMS com envelopamento do dataset",
                                "isCorrect": false
                            },
                            {
                                "text": "Confidential Matching do Ads Data Manager",
                                "isCorrect": false
                            },
                            {
                                "text": "Secret Manager com versões do dataset",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um pipeline de IA regulado exige chave de criptografia sob controle do cliente nos datasets e no endpoint, e processamento protegido contra o host. Qual combinação?",
                        "difficulty": "dificil",
                        "explanation": "CMEK nos datasets e nos recursos do endpoint dá o controle de chave no serviço gerenciado, e VM Confidential protege o processamento contra o host. GMEK tira o controle da chave do cliente, CSEK não se aplica a serviços gerenciados de plataforma de IA e EKM não protege memória.",
                        "options": [
                            {
                                "text": "CMEK nos recursos e execução em VMs Confidential",
                                "isCorrect": true
                            },
                            {
                                "text": "GMEK nos dados e atestação remota do endpoint",
                                "isCorrect": false
                            },
                            {
                                "text": "CSEK no endpoint e VPC Service Controls no dataset",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud EKM no projeto e Secret Manager nos dados",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Operações de segurança",
        "aulas": [
            {
                "titulo": "Segurança no CI/CD e Binary Authorization",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Segurança no CI/CD e Binary Authorization\n\nA seção **Managing operations** (19% do exame) trata de operar a nuvem com segurança: como o código chega à produção, como as imagens são mantidas sadias, como os logs sustentam a auditoria e como se detecta e responde a ameaças. Esta aula cobre a primeira perna: o pipeline de entrega como superfície de ataque, do scan de CVE até a imagem só rodar no cluster se alguém confiável atestou por ela."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra a cadeia inteira: **Artifact Analysis** escaneia a imagem no push, a **provenance** prova como a build foi feita e o **Binary Authorization** bloqueia o deploy da imagem sem attestation. Decore a ordem: escanear, atestar, então autorizar."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A cadeia de suprimentos de software como superfície de ataque\n\nO pipeline de CI/CD é o coração da operação e um alvo preferido: quem compromete a build injeta código em toda a produção de uma vez. O framework **SLSA** (Supply-chain Levels for Software Artifacts) organiza as defesas em níveis de maturidade, do L1 ao L4, e o pilar central é a **provenance de build**: metadados assinados sobre qual fonte, qual builder e quais parâmetros produziram o artefato.\n\nNo Google Cloud, o **Cloud Build** gera provenance assinada das imagens enviadas ao Artifact Registry. Com ela, a plataforma consegue responder a pergunta que a SLSA formula: esse binário veio mesmo da build que dizemos que veio?"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Artifact Registry e o scan de vulnerabilidades\n\nO **Artifact Registry** é o único registro de imagens do Google Cloud desde o encerramento do Container Registry. Sobre ele roda o **Artifact Analysis**, o serviço que escaneia imagens de container automaticamente no push (**on-push scanning**), identifica **CVEs** e grava os findings para consulta.\n\nO desenho que a prova espera: o scan acontece sozinho, mas quem decide o que fazer com o resultado é o pipeline. Uma etapa da build consulta as vulnerabilidades da imagem e falha o job quando encontra uma vulnerabilidade crítica, impedindo que o artefato progrida para produção."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Habilitar o scan de containers no projeto\ngcloud services enable containerscanning.googleapis.com\n\n# Repositório Docker no Artifact Registry\ngcloud artifacts repositories create repo-app \\\n  --repository-format=docker \\\n  --location=southamerica-east1\n\n# Vulnerabilidades da imagem após o push\ngcloud artifacts docker images list-vulnerabilities \\\n  southamerica-east1-docker.pkg.dev/proj-app/repo-app/app@sha256:abcd1234\n\n# Conferir a provenance assinada gerada pelo Cloud Build\ngcloud artifacts docker images describe \\\n  southamerica-east1-docker.pkg.dev/proj-app/repo-app/app@sha256:abcd1234 \\\n  --show-provenance\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Attestors e a assinatura de imagens\n\nAtestar é afirmar algo sobre uma imagem: passou nos testes, foi aprovada pelo time de segurança, tem licença válida. O **attestor** é a entidade que atesta, com uma nota no Artifact Analysis e uma chave pública guardada no **Cloud KMS**. A **attestation** é a assinatura produzida com a chave privada do attestor sobre o digest da imagem.\n\nO fluxo gerenciável: o pipeline roda, o QA valida, uma etapa assina a imagem criando a attestation, e só então o deploy é liberado. Assinatura amarrada a digest, e não a tag, porque tag é movível e digest é imutável."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Binary Authorization: a política do cluster\n\nO **Binary Authorization** é o policy enforcement point: no **GKE** e no **Cloud Run**, apenas imagens que atendem à política rodam. A política padrão permite tudo; o trabalho de segurança é restringi-la, tipicamente para **exigir attestation** de attestors nomeados.\n\nDois modos que a prova cobra:\n\n- **ENFORCED_BLOCK_AND_AUDIT_LOG**: nega de fato o workload que não atende, registrando a negação.\n- **DRY_RUN_AUDIT_LOG_ONLY**: apenas registra o que seria negado, sem bloquear nada. É o caminho para ativar a exigência em produção medindo o impacto antes.\n\nEm emergência existe o **break glass**: uma exceção explícita e auditada para subir uma imagem sem attestation, usada com parcimônia e visibilidade."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Exportar a política atual do projeto\ngcloud container binauthz policy export --file=policy.yaml\n\n# Criar o attestor com nota e chave no KMS\ngcloud container binauthz attestors create qa-aprovado \\\n  --attestation-authority-note=nota-qa \\\n  --attestation-authority-note-project=proj-app\n\n# Aplicar a política que passa a exigir a attestation\ngcloud container binauthz policy import policy.yaml\n```"
                    },
                    {
                        "type": "code",
                        "value": "```yaml\ndefaultAdmissionRule:\n  evaluationMode: REQUIRE_ATTESTATION\n  enforcementMode: ENFORCED_BLOCK_AND_AUDIT_LOG\n  requireAttestationsBy:\n    - projects/proj-app/attestors/qa-aprovado\n# Para medir antes de bloquear: enforcementMode: DRY_RUN_AUDIT_LOG_ONLY\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Infrastructure Manager: o IaC atual\n\nPolítica de cluster e attestation também vivem em código, e a pergunta de IaC mudou de resposta: o **Deployment Manager foi encerrado**, e o serviço gerenciado de infraestrutura como código do Google Cloud é o **Infrastructure Manager**, que aplica **Terraform** sem você manter backend nem runners.\n\nCada deployment roda com uma **service account dedicada**, o que permite least privilege por pilha: a pilha de rede só mexe em rede, a pilha de segurança só mexe em políticas. O preview permite ver o plano de mudança antes de aplicar, e o estado fica gerenciado pelo serviço."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Aplicar uma pilha Terraform com service account dedicada\ngcloud infra-manager deployments apply \\\n  projects/proj-app/locations/us-central1/deployments/perimetro \\\n  --service-account=terraform-sa@proj-app.iam.gserviceaccount.com \\\n  --git-source-repo=\"https://github.com/empresa/iac-perimetro\" \\\n  --git-source-ref=main \\\n  --git-source-directory=perimetro\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"Função\",\"Palavra-chave de prova\"],[\"Artifact Analysis\",\"escaneia CVE no push do Artifact Registry\",\"scan de vulnerabilidade\"],[\"Provenance\",\"metadados assinados de fonte e builder\",\"integridade da build\"],[\"Attestor\",\"entidade com chave no KMS que assina\",\"attestation da imagem\"],[\"Binary Authorization\",\"só roda imagem conforme a política\",\"bloqueio sem attestation\"],[\"Infrastructure Manager\",\"Terraform gerenciado por deployment\",\"IaC atual\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: o scan de CVE não é papel do Binary Authorization, e o Deployment Manager não é resposta de IaC atual. Scan é Artifact Analysis, atestar é attestor com KMS, bloquear é Binary Authorization, provisionar é Infrastructure Manager."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- SLSA organiza a segurança da cadeia de suprimentos; provenance assinada é o artefato que prova a origem da build.\n- Artifact Analysis escaneia CVE no push para o Artifact Registry; o pipeline consome os findings e falha a build em crítica.\n- Attestor com chave no KMS produz attestation sobre o digest da imagem.\n- Binary Authorization nega o workload sem a attestation exigida; dry run antes de ENFORCED, break glass para emergência.\n- IaC gerenciado atual: Infrastructure Manager com Terraform e service account por deployment."
                    }
                ],
                "questions": [
                    {
                        "statement": "O cluster GKE de produção tem Binary Authorization com política que exige attestation do attestor qa-aprovado. Um desenvolvedor faz o deploy de uma imagem nova, sem attestation. O que acontece?",
                        "difficulty": "facil",
                        "explanation": "Com a política em modo ENFORCED, o Binary Authorization nega a criação do workload e o deploy é bloqueado até a imagem receber a attestation. Avisar sem bloquear é comportamento do dry run, e liberação automática não existe no modelo.",
                        "options": [
                            {
                                "text": "O deploy é bloqueado até a imagem receber a attestation",
                                "isCorrect": true
                            },
                            {
                                "text": "A imagem roda em modo degradado até a attestation chegar",
                                "isCorrect": false
                            },
                            {
                                "text": "O pod sobe e o Binary Authorization apenas registra aviso",
                                "isCorrect": false
                            },
                            {
                                "text": "O deploy fica em espera por um dia e libera a imagem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No contexto do SLSA, o que é a provenance de build de uma imagem de container?",
                        "difficulty": "facil",
                        "explanation": "A provenance reúne metadados assinados sobre a fonte, o builder e os parâmetros da build, permitindo verificar a origem do artefato. Relatório de CVE e hash de manifesto são informações úteis, mas não atestam como a build foi produzida.",
                        "options": [
                            {
                                "text": "Metadados assinados sobre a fonte, o builder e a build",
                                "isCorrect": true
                            },
                            {
                                "text": "Relatório de vulnerabilidades gerado no push do registro",
                                "isCorrect": false
                            },
                            {
                                "text": "Lista de permissões IAM usada pelo pipeline de build",
                                "isCorrect": false
                            },
                            {
                                "text": "Hash do manifesto usado para versionar a imagem no registro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer que toda imagem receba scan automático de CVE no push e que a build falhe quando houver vulnerabilidade crítica. Qual combinação atende?",
                        "difficulty": "medio",
                        "explanation": "O Artifact Analysis escaneia a imagem automaticamente no push do Artifact Registry, e uma etapa da build consulta os findings e falha em crítica. O Binary Authorization atesta aprovações, não escaneia CVE, e antivírus e Cloud Armor não enxergam conteúdo de imagem.",
                        "options": [
                            {
                                "text": "Artifact Analysis ativado e a build verificando os findings",
                                "isCorrect": true
                            },
                            {
                                "text": "Binary Authorization com attestors de vulnerabilidade",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma VM com antivírus sincronizando o repositório",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor inspecionando o pull das imagens no cluster",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa vai passar a exigir attestation no cluster de produção e quer medir quantos deploys seriam negados antes de bloquear de verdade. Qual recurso usar?",
                        "difficulty": "medio",
                        "explanation": "O modo dry run do Binary Authorization registra no audit log o que seria negado, sem bloquear os deploys. Break glass é exceção emergencial auditada, e mover o cluster de projeto ou duplicar política não mede impacto nenhum.",
                        "options": [
                            {
                                "text": "Ativar a política em dry run e observar as negações",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar uma segunda política por cluster e alternar",
                                "isCorrect": false
                            },
                            {
                                "text": "Deixar o break glass permanente para os desenvolvedores",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover o cluster a um projeto sem política aplicada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa usava Deployment Manager para provisionar recursos e quer modernizar o IaC com menor privilégio por pilha. Qual serviço e prática adotar?",
                        "difficulty": "dificil",
                        "explanation": "O Infrastructure Manager é o serviço gerenciado de Terraform que sucedeu o Deployment Manager, e cada deployment roda com service account própria, aplicando least privilege por pilha. O Deployment Manager está encerrado, e gcloud ad hoc com owner amplia privilégios em vez de reduzi-los.",
                        "options": [
                            {
                                "text": "Infrastructure Manager com service account dedicada",
                                "isCorrect": true
                            },
                            {
                                "text": "Deployment Manager com papéis ampliados por projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Build rodando gcloud com papel de owner",
                                "isCorrect": false
                            },
                            {
                                "text": "Config Connector sincronizando papéis por cluster",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Hardening de imagens e patch management",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Hardening de imagens e patch management\n\nVulnerabilidade de sistema operacional é o incidente mais evitável que existe, e a prova cobra os dois hábitos que fecham essa porta: nascer corrigido (imagens de base sadias) e se manter corrigido (janelas de patch na frota). Entre VMs e containers, o vocabulário muda, mas a lógica é a mesma."
                    },
                    {
                        "type": "quote",
                        "value": "Duas famílias de resposta: **imagem base reconstruída em pipeline** (image family) para o nascimento, **OS Patch Management** para a frota em execução. Janela recorrente é patch deployment; correção pontual é patch job."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Golden images e image family\n\nA prática clássica de hardening de VM é a **golden image**: uma imagem de base endurecida, com patches aplicados, agente de segurança e configurações validadas. No Google Cloud, a **image family** agrupa as versões dessa imagem e aponta sempre para a mais recente.\n\nO desenho maduro é um pipeline: o **Cloud Build** sobe uma VM de referência, aplica patches e hardening, roda as validações e publica a nova versão na family. Toda instância criada apontando à family nasce da última versão corrigida, e um managed instance group faz o **rolling update** para trocar a frota antiga de forma gradual."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Pipeline cria a imagem endurecida e publica na family\ngcloud compute images create img-app-v48 \\\n  --source-disk=vm-golden \\\n  --source-disk-zone=southamerica-east1-a \\\n  --family=familia-app \\\n  --project=proj-app\n\n# Toda VM nova nasce da versão mais recente da family\ngcloud compute instances create app-0007 \\\n  --image-family=familia-app \\\n  --image-project=proj-app \\\n  --zone=southamerica-east1-a\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. OS Config e o patch management\n\nPara a frota que já roda, o **OS Config** entrega o gerenciamento de patches e de configuração das VMs, com o agente falando com a API **OS Patch Management**. Três capacidades que a prova separa:\n\n- **Patch job**: aplicação pontual de patches, com filtros de instâncias por zona e por label, duração e configuração de reboot (`DEFAULT`, `ALWAYS`, `NEVER`). Pode rodar em dry run para apenas prever o efeito.\n- **Patch deployment**: janela de patch **recorrente e agendada**, semanal ou mensal, para a rotina operacional.\n- **OS inventory e OS policy**: inventário de software instalado e estado de configuração desejado, que sustentam a auditoria de conformidade da frota."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ngcloud services enable osconfig.googleapis.com\n\n# Correção pontual na frota de produção, com janela de execução\ngcloud compute os-config patch-jobs execute \\\n  --instance-filter-group-labels=\"env=prod\" \\\n  --duration=90m \\\n  --duration=90m --reboot-config=default\"rebootConfig=DEFAULT\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Patch deployment: a janela programada\n\nA janela recorrente é o corpo de um patch deployment: dia da semana, horário, fuso, duração da execução e quais instâncias entram pelo filtro. A duração limita quanto tempo o job tenta aplicar, protegendo a janela de manutenção acordada com o negócio.\n\nO padrão que o exame aprova combina as duas peças: janela recorrente para patches de rotina e patch job pontual, precedido de dry run, quando uma CVE crítica não espera a próxima quarta-feira."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"patchDeploymentId\": \"janela-quarta\",\n  \"instanceFilter\": {\n    \"groupLabels\": [{ \"labels\": { \"env\": \"prod\" } }]\n  },\n  \"recurringSchedule\": {\n    \"timeZoneId\": \"America/Sao_Paulo\",\n    \"weekly\": { \"dayOfWeek\": \"WEDNESDAY\", \"time\": { \"hours\": 22 } }\n  },\n  \"duration\": \"3600s\",\n  \"patchConfig\": { \"rebootConfig\": \"DEFAULT\" }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Hardening de containers\n\nEm containers, a imagem mínima é o hardening. As imagens **distroless** carregam apenas a aplicação e suas bibliotecas: sem shell, sem gerenciador de pacotes, sem utilitários que um invasor aproveitaria depois de escapar da aplicação. Menos pacotes significa menos CVE e menos superfície de execução.\n\nComplementos de rigor: rodar como usuário não root, referenciar a imagem por **digest** em vez de tag e regenerar a imagem base com frequência em pipeline, para que a reconstrução traga os patches junto."
                    },
                    {
                        "type": "text",
                        "value": "## 5. CIS benchmarks como baseline\n\nO **CIS Benchmark** é a referência pública de configuração segura: o CIS Google Cloud Foundations Benchmark cobre a organização, projetos, rede e IAM, e o CIS GKE Benchmark cobre a configuração do cluster. Eles definem o estado de hardening auditável que o time de conformidade consegue exigir e medir.\n\nNo Google Cloud, o Security Command Center, assunto da aula 4, verifica continuamente parte dessas configurações e expõe o que delas está fora da linha, transformando benchmark em operação e não em planilha trimestral."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Abordagem\",\"Como funciona\",\"Quando usar\"],[\"Image family com pipeline\",\"build gera imagem corrigida e publica na family\",\"VM nova já nasce corrigida\"],[\"Patch job\",\"aplicação pontual à frota filtrada\",\"CVE crítica, ação imediata\"],[\"Patch deployment\",\"janela recorrente agendada\",\"rotina semanal ou mensal\"],[\"Distroless\",\"imagem mínima sem shell nem pacotes\",\"reduzir CVE do container\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "A prova troca patch job por patch deployment para confundir: job é uma vez, deployment é recorrente. E lembre que dry run existe justamente para simular a janela antes de aplicar o reboot na frota."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Golden image publicada em image family por pipeline: VM nova nasce corrigida; rolling update troca a frota aos poucos.\n- Patch job é pontual, com filtro por label e zona, dry run e controle de reboot; patch deployment é a janela recorrente.\n- OS inventory e OS policy sustentam a auditoria de software e configuração da frota.\n- Distroless e execução sem root reduzem CVE e superfície no container; digest no lugar de tag.\n- CIS Benchmarks (Foundations e GKE) são a baseline pública de hardening auditável."
                    }
                ],
                "questions": [
                    {
                        "statement": "A frota de VMs deve receber patches do sistema operacional em uma janela recorrente, toda quarta-feira às 22h, com reboot controlado. Qual recurso do OS Config atende?",
                        "difficulty": "facil",
                        "explanation": "O patch deployment agenda janelas recorrentes com dia, horário, duração, filtro de instâncias e configuração de reboot. O patch job executa uma única vez, e organization policy e snapshot não aplicam patches.",
                        "options": [
                            {
                                "text": "Patch deployment com agendamento semanal recorrente",
                                "isCorrect": true
                            },
                            {
                                "text": "Patch job manual executado por SSH em cada VM",
                                "isCorrect": false
                            },
                            {
                                "text": "Organization policy que força a atualização do SO",
                                "isCorrect": false
                            },
                            {
                                "text": "Snapshot diário com restauração programada da VM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa padroniza o nascimento de VMs: toda instância nova deve usar a versão de imagem mais recente, já com patches aplicados. Qual prática sustenta isso?",
                        "difficulty": "facil",
                        "explanation": "Um pipeline reconstrói a imagem com patches e publica na image family, que aponta para a versão mais recente, então toda VM nova nasce corrigida. Script de boot e imagem fixa congela vulnerabilidades, e papéis ampliados não são prática de hardening.",
                        "options": [
                            {
                                "text": "Pipeline que publica a imagem corrigida na family",
                                "isCorrect": true
                            },
                            {
                                "text": "Script de inicialização que atualiza a cada boot",
                                "isCorrect": false
                            },
                            {
                                "text": "Imagem fixa por versão, sem rebuild posterior",
                                "isCorrect": false
                            },
                            {
                                "text": "Papéis ampliados para o time patchear sob demanda",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que imagens distroless reduzem a superfície de ataque de containers em produção?",
                        "difficulty": "medio",
                        "explanation": "A imagem distroless exclui shell, gerenciador de pacotes e utilitários do runtime, sobrando apenas a aplicação e as bibliotecas necessárias. Ela não depende de nó específico, não criptografa arquivos e não inspeciona rede por conta própria.",
                        "options": [
                            {
                                "text": "Excluem shell e gerenciador de pacotes do runtime",
                                "isCorrect": true
                            },
                            {
                                "text": "Escaneiam o tráfego de rede antes de cada deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodam apenas em nós com Container-Optimized OS",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografam o sistema de arquivos do container",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de conformidade quer uma baseline pública e auditável de configuração segura para a fundação do Google Cloud e para o GKE. Qual referência usar?",
                        "difficulty": "medio",
                        "explanation": "Os CIS Benchmarks, do Google Cloud Foundations e do GKE, são a referência pública de hardening que se pode auditar item a item. Guias de fornecedor, SLA e changelog de versão não definem controles de configuração.",
                        "options": [
                            {
                                "text": "O CIS Benchmark do Google Cloud e do GKE",
                                "isCorrect": true
                            },
                            {
                                "text": "O guia de práticas do provedor de suporte",
                                "isCorrect": false
                            },
                            {
                                "text": "A matriz de responsabilidade do SLA contratado",
                                "isCorrect": false
                            },
                            {
                                "text": "O changelog de versões do Kubernetes upstream",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma CVE crítica exige aplicar um patch de emergência em centenas de VMs rotuladas por ambiente, minimizando o risco de indisponibilidade. Qual abordagem com o OS Patch Management?",
                        "difficulty": "dificil",
                        "explanation": "O patch job é a ação pontual para emergência: filtro por label permite rollout ambiente por ambiente, e o dry run prévio mostra o efeito antes do reboot. Patch deployment espera a próxima janela, e recriar instâncias pode ser inviável durante o incidente.",
                        "options": [
                            {
                                "text": "Patch job com filtro por label após dry run",
                                "isCorrect": true
                            },
                            {
                                "text": "Patch deployment recorrente com janela mínima",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar as instâncias com a última imagem da family",
                                "isCorrect": false
                            },
                            {
                                "text": "Desligar o agente do OS Config até validar",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cloud Logging: estratégia, audit logs e sinks",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cloud Logging: estratégia, audit logs e sinks\n\nLog é a matéria-prima da segurança operacional: sem registro não há detecção, investigação nem auditoria. Esta aula organiza o Cloud Logging do jeito que a prova pergunta: o que logar e onde (estratégia), o que os audit logs gravam por padrão e o que precisa ser ligado, e como exportar tudo com sinks para análise de longo prazo."
                    },
                    {
                        "type": "quote",
                        "value": "Três fatos que decidem questões: **Admin Activity é sempre gravado**, **Data Access precisa ser habilitado por serviço** e o bucket **_Required não pode ser excluído**. Sink consolidado na organização pede `--include-children`."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Estratégia de logging\n\nUma estratégia de logging responde quatro perguntas antes de qualquer clique:\n\n1. **O que logar**: eventos de segurança (login, mudança de IAM, acesso a dados), eventos de aplicação e eventos de plataforma. Excesso custa caro; falta cega a investigação.\n2. **Onde armazenar**: cada projeto tem buckets, e a organização pode centralizar com sinks.\n3. **Quanto reter**: retenção é configurada por bucket, e compliance costuma exigir mais que o padrão.\n4. **O que excluir**: exclusion filters removem logs ruidosos e sem valor de segurança da ingestão, controlando custo.\n\nA regra prática do exame: decisões de logging ficam nos buckets e sinks, e não em cópias manuais de arquivo em arquivo."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Bucket\",\"O que recebe\",\"Retenção\"],[\"_Required\",\"Admin Activity, System Event e Policy Denied\",\"fixa, sem exclusão\"],[\"_Default\",\"demais logs, inclusive Data Access habilitado\",\"padrão 30 dias, ajustável\"],[\"Bucket próprio\",\"logs roteirizados por sink\",\"definida na criação\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Audit logs: os quatro tipos\n\nOs **audit logs** do Google Cloud vêm em quatro famílias:\n\n- **Admin Activity**: ações administrativas, como criar IAM policy ou apagar um disco. Sempre gravado, sem custo adicional, impossível de desativar.\n- **Data Access**: leitura e escrita de dados e metadados, dividido em `ADMIN_READ`, `DATA_READ` e `DATA_WRITE`. **Precisa ser habilitado por serviço** e gera custo de ingestão, com uma exceção clássica: o BigQuery já grava os dele por padrão.\n- **System Event**: ações do próprio Google sobre recursos, como manutenção automática.\n- **Policy Denied**: requisições negadas por organization policy ou VPC Service Controls, útil para afinar perímetros.\n\nAdmin Activity e Policy Denied caem no `_Required`, com retenção fixa. Data Access habilitado vai para o `_Default`. A habilitação é um bloco `auditConfigs` na política IAM do projeto, aplicado com `gcloud projects set-iam-policy` depois de editar o JSON:"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"auditConfigs\": [\n    {\n      \"service\": \"storage.googleapis.com\",\n      \"auditLogConfigs\": [\n        { \"logType\": \"ADMIN_READ\" },\n        { \"logType\": \"DATA_READ\" },\n        { \"logType\": \"DATA_WRITE\" }\n      ]\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Sinks: exportando para onde a análise mora\n\nO **log router** avalia cada entrada de log contra os **sinks** do projeto, pasta ou organização. Um sink é um filtro mais um destino, e os destinos clássicos:\n\n- **BigQuery**: tabelas para consulta SQL, o destino quando a pergunta é analisar.\n- **Cloud Storage**: arquivos JSON exportados em lotes, o destino de arquivo de longo prazo.\n- **Pub/Sub**: streaming em tempo real para um SIEM ou consumidor próprio.\n\nDetalhe que a prova cobra: o sink usa uma **service account de escrita** (writer identity) própria, e é preciso conceder a ela acesso ao destino. Sem essa permissão, o sink existe mas não entrega nada."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Sink para análise em SQL no BigQuery\ngcloud logging sinks create sink-auditoria \\\n  bigquery.googleapis.com/projects/proj-audit/datasets/auditoria \\\n  --log-filter='logName:\"cloudaudit.googleapis.com\"' \\\n  --use-partitioned-tables\n\n# Conceder ao writer do sink acesso ao dataset\ngcloud logging sinks describe sink-auditoria \\\n  --format='value(writerIdentity)'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Aggregated sinks na organização\n\nQuando a exigência é consolidar os logs de **todos os projetos** em um lugar só, a resposta é o **aggregated sink**: um sink criado na organização (ou pasta) com a flag **`--include-children`**, que roteia também os logs dos projetos abaixo dela.\n\nSem o include-children, o sink da organização só vê os logs do próprio nó. Com ele, uma única configuração centraliza a auditoria de toda a empresa em um dataset do BigQuery ou em um bucket de retenção longa, e o acesso ao destino fica sob controle do time de segurança."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Sink agregado: consolida os audit logs de todos os projetos\ngcloud logging sinks create sink-org \\\n  storage.googleapis.com/proj-audit-logs \\\n  --organization=organizations/123456789012 \\\n  --include-children \\\n  --log-filter='logName:\"cloudaudit.googleapis.com\"'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Acesso aos logs e Log Analytics\n\nO controle de quem vê o quê tem duas camadas. Os papéis clássicos: **`roles/logging.viewer`** lê os logs do `_Default`, exceto Data Access, e **`roles/logging.privateLogViewer`** acrescenta os Data Access logs. Para granularity mais fina, **log views** dentro de um bucket restringem quais entradas cada equipe enxerga, sem expor o bucket inteiro.\n\nPara consulta, o Cloud Logging oferece análise com SQL sobre os buckets, experiência que vem sendo chamada de **Log Analytics**. O nome dos recursos do serviço segue estável, então na prova trate o produto como Cloud Logging e use o termo novo só quando a questão pedir análise com SQL."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Bucket próprio com retenção maior para logs de segurança\ngcloud logging buckets create bucket-seguranca \\\n  --location=global \\\n  --retention-days=365\n\n# View que limita o que o time de rede enxerga\ngcloud logging views create vista-rede \\\n  --bucket=bucket-seguranca \\\n  --location=global \\\n  --log-filter='resource.type=\"gce_subnetwork\"'\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha de retenção: o `_Required` não aceita exclusão nem mudança de retenção, e o `_Default` começa em 30 dias. Prazo maior que o padrão pede bucket próprio ou sink para BigQuery."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Estratégia responde o que logar, onde, por quanto tempo e o que excluir; decisões vivem em buckets e sinks.\n- Admin Activity e System Event são sempre gravados; Data Access é habilitado por serviço via audit config, exceto BigQuery que já grava por padrão.\n- `_Required` tem retenção fixa e não pode ser excluído; `_Default` retém 30 dias e aceita exclusões.\n- Sinks exportam para BigQuery, Cloud Storage e Pub/Sub; o writer identity do sink precisa de permissão no destino.\n- Aggregated sink na organização com `--include-children` consolida os projetos; log views e privateLogViewer controlam o acesso."
                    }
                ],
                "questions": [
                    {
                        "statement": "O auditor quer saber quais identidades leram objetos de um bucket do Cloud Storage, mas os Data Access audit logs do serviço não são gravados hoje. O que fazer?",
                        "difficulty": "facil",
                        "explanation": "Os Data Access audit logs precisam ser habilitados por serviço na audit config da política IAM; depois disso, as leituras passam a ser registradas. Sink exporta o que já existe, e elevar papel do auditor não cria log nenhum.",
                        "options": [
                            {
                                "text": "Habilitar Data Access logs do serviço na política IAM",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um sink para o Pub/Sub com filtro de leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o bucket para a classe Archive e exportar",
                                "isCorrect": false
                            },
                            {
                                "text": "Elevar o papel do auditor para owner do projeto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação sobre o bucket de logs _Required do Cloud Logging é correta?",
                        "difficulty": "facil",
                        "explanation": "O `_Required` recebe Admin Activity, System Event e Policy Denied, com retenção fixa e sem exclusão possível. Data Access habilitado vai para o `_Default`, onde há exclusões e retenção ajustável.",
                        "options": [
                            {
                                "text": "Recebe os Admin Activity logs e não pode ser excluído",
                                "isCorrect": true
                            },
                            {
                                "text": "Guarda os Data Access logs desabilitados por padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "Permite configurar a retenção livremente",
                                "isCorrect": false
                            },
                            {
                                "text": "Aceita exclusões de logs ruidosos sem restrição",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A seguradora precisa consolidar os audit logs de todos os projetos da organização em um único dataset do BigQuery para consulta SQL. Qual desenho de sink atende?",
                        "difficulty": "medio",
                        "explanation": "O sink criado na organização com `--include-children` roteia os logs de todos os projetos para um destino central, como um dataset do BigQuery. Sinks por projeto não escalam, e sink comum no projeto de auditoria só vê os próprios logs.",
                        "options": [
                            {
                                "text": "Um sink agregado na organização com include-children",
                                "isCorrect": true
                            },
                            {
                                "text": "Um sink por projeto copiando para o mesmo destino",
                                "isCorrect": false
                            },
                            {
                                "text": "Sink no projeto de auditoria com filtro de logName",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação agendada do bucket _Default em arquivo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de auditoria deve visualizar os Data Access logs de um projeto, sem receber permissões sobre os recursos em si. Qual papel conceder?",
                        "difficulty": "medio",
                        "explanation": "O `roles/logging.privateLogViewer` estende a visualização de logs para incluir os Data Access logs, sem conceder acesso a recursos. O papel viewer expõe os recursos, e bucketWriter não é papel de leitura.",
                        "options": [
                            {
                                "text": "roles/logging.privateLogViewer no projeto",
                                "isCorrect": true
                            },
                            {
                                "text": "roles/viewer em todos os projetos auditados",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/logging.bucketWriter no bucket _Default",
                                "isCorrect": false
                            },
                            {
                                "text": "roles/logging.viewAccessor na organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A política interna exige reter audit logs por 3 anos com análise em SQL, e o _Default retém 30 dias por padrão. Qual combinação atende com custo previsível?",
                        "difficulty": "dificil",
                        "explanation": "Um sink entrega os logs a um dataset do BigQuery, onde a expiração do dataset controla os 3 anos e a análise roda em SQL sobre tabelas particionadas. A retenção do `_Required` é fixa e o `_Default` não é recriável com outra retenção.",
                        "options": [
                            {
                                "text": "Sink para um dataset do BigQuery com expiração longa",
                                "isCorrect": true
                            },
                            {
                                "text": "Aumentar a retenção do _Required para 1095 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar o _Default com retenção maior e menos logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Copiar manualmente para o Cloud Storage todo mês",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Detecção: Cloud IDS, Packet Mirroring e Security Command Center",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Detecção: Cloud IDS, Packet Mirroring e Security Command Center\n\nCom a estratégia de logs pronta, a pergunta muda para detecção: como perceber a intrusão enquanto ela acontece. O Google Cloud divide o trabalho em camadas de rede (Cloud IDS, Packet Mirroring, flow logs) e uma camada de console que consolida tudo, o Security Command Center. A prova alterna entre elas, e a confusão clássica é escolher a camada errada para a pergunta."
                    },
                    {
                        "type": "quote",
                        "value": "Mapa da aula: **Cloud IDS** detecta com motor gerenciado, **Packet Mirroring** entrega pacotes ao seu próprio appliance, o **SCC** consolida findings da organização. Dentro do SCC: **Health Analytics** acha má configuração, **Event Threat Detection** acha ameaça em tempo real."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Cloud IDS: intrusão na VPC\n\nO **Cloud IDS** (Cloud Intrusion Detection System) inspeciona o tráfego da VPC em busca de intrusão, malware e exploração, com assinaturas e análise mantidas por mecanismos gerenciados. O desenho é o que o diferencia: você cria um **endpoint** do Cloud IDS na VPC, e o tráfego a inspecionar é **espelhado internamente** até esse endpoint, que emite alertas sobre o que encontrar.\n\nO endpoint é criado com um nível de **severity**, que filtra a partir de qual gravidade os alertas são gerados. O valor do serviço é operacional: detecção de qualidade de appliance, sem manter assinaturas nem hardware, cobrindo tráfego leste-oeste entre cargas que nunca saem da VPC."
                    },
                    {
                        "type": "code",
                        "value": "```bash\ngcloud services enable ids.googleapis.com\n\n# Endpoint de inspeção na VPC, com nível de severidade\ngcloud ids endpoints create endpoint-web \\\n  --network=vpc-app \\\n  --zone=southamerica-east1-b \\\n  --severity=MEDIUM\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Packet Mirroring: pacotes para o seu appliance\n\nQuando a empresa já tem seu próprio IDS, appliance de terceiros ou coletor especializado, o caminho é o **Packet Mirroring**: ele copia os pacotes de fontes da VPC (sub-redes ou instâncias selecionadas) e os entrega a um **colecionador**, tipicamente um internal passthrough load balancer à frente da ferramenta de análise.\n\nÉ a diferença que a prova explora: o Cloud IDS entrega o veredito de um motor gerenciado; o Packet Mirroring entrega os pacotes crus para a sua ferramenta. A origem pode ser filtrada por sub-rede, tags e intervalos CIDR, a direção do tráfego e até amostragem, quando a carga seria alta demais."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Espelhar a sub-rede web para o colecionador próprio\ngcloud compute packet-mirrorings create espelho-subnet-web \\\n  --collector-forwarding-rule=fr-coletor \\\n  --network=vpc-app \\\n  --mirrored-subnets=subnet-web \\\n  --filter-direction=BOTH\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. VPC Flow Logs e Firewall Rules Logging\n\nDuas fontes de telemetria de rede mais leves, suficientes para muitas perguntas de auditoria:\n\n- **VPC Flow Logs**: a sub-rede registra amostras dos fluxos (origem, destino, porta, protocolo, bytes), exportáveis para BigQuery e outros destinos. Responde quem falou com quem.\n- **Firewall Rules Logging**: cada aplicação de regra registra a conexão e a regra que a permitiu ou negou. É o instrumento para achar regras permissivas demais e provar o efeito de um ajuste.\n\nFlow logs não carregam payload: são metadados de fluxo. Para o conteúdo do pacote, Packet Mirroring; para o veredito gerenciado, Cloud IDS."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ferramenta\",\"O que captura\",\"Uso típico\"],[\"Cloud IDS\",\"tráfego espelhado e analisado por motor gerenciado\",\"detecção sem appliance próprio\"],[\"Packet Mirroring\",\"cópia dos pacotes para um colecionador\",\"análise com IDS da empresa\"],[\"VPC Flow Logs\",\"amostras dos fluxos da sub-rede\",\"auditoria de conectividade\"],[\"Firewall Rules Logging\",\"aplicações das regras de firewall\",\"achar regra permissiva demais\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Log-based metrics e alertas\n\nEntre os logs e o plantonista existe a ponte da **log-based metric**: uma métrica de contador ou distribuição definida por um filtro de log, como chave de conta de serviço criada ou negativa de acesso do IAP. Sobre a métrica, uma alert policy do Cloud Monitoring dispara o canal de notificação.\n\nÉ a forma mais barata de transformar o que a aula anterior ensinou a coletar em detecção operacional, sem SIEM externo. O filtro reage no momento em que a entrada de log chega, o que aproxima o alerta do evento."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Métrica sobre criação de chave de conta de serviço\ngcloud logging metrics create metrica_chave_criada \\\n  --description=\"Chaves de conta de serviço criadas\" \\\n  --log-filter='protoPayload.methodName=\"google.iam.admin.v1.CreateServiceAccountKey\"'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Security Command Center: o console consolidado\n\nO **Security Command Center** (SCC) é a plataforma de segurança da organização: reúne **findings** de detectores gerenciados e próprios, de projetos, pastas e organização, num só lugar, com classificação, atribuição, mute e notificações para Pub/Sub quando algo novo aparece. É a resposta padrão para qualquer cenário que peça visão centralizada da postura.\n\nO SCC também entrega **posture management**: a visão contínua da postura de segurança da organização, incluindo multi-cloud em níveis superiores, com priorização do que importa e fluxos para SIEM."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Security Health Analytics, Event Threat Detection e os tiers\n\nDentro do SCC, os dois detectores gerenciados que o exame mais cita:\n\n- **Security Health Analytics (SHA)**: regras gerenciadas de **misconfiguration**, como bucket público, conta de serviço com papel de projeto amplo ou rede sem regra de deny egress. É o detector de configuração errada, e aceita **custom modules** com regras próprias.\n- **Event Threat Detection (ETD)**: analisa os logs da organização em busca de **ameaças em tempo real**, como cryptomining em VM, uso anômalo de IAM e **credenciais do Google Cloud expostas publicamente**, abrindo finding para cada sinal.\n\nOs tiers do SCC organizam a profundidade: o Standard cobre o essencial, e os níveis Premium e Enterprise acrescentam detecção ampliada, posture management e priorização com pontuação de exposição. A prova não pede preço, e sim qual recurso existe em qual camada conceitual: detecção de configuração, detecção de ameaça e gestão de postura."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Findings ativos de bucket público na organização\ngcloud scc findings list organizations/123456789012 \\\n  --filter='state=\"ACTIVE\" AND category=\"PUBLIC_BUCKET_ACL\"' \\\n  --format='table(category,resource,eventTime)'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Cloud IDS: endpoint na VPC, tráfego espelhado internamente, alertas com severidade configurável, motor gerenciado.\n- Packet Mirroring: cópia de pacotes para colecionador próprio, com filtro de origem, direção e amostragem.\n- VPC Flow Logs e Firewall Rules Logging: metadados de fluxo e efeito das regras, sem payload.\n- Log-based metrics e alert policies transformam logs em alerta de plantão.\n- SCC consolida findings: SHA para misconfiguration, ETD para ameaça em tempo real, custom modules e posture management nos tiers superiores."
                    }
                ],
                "questions": [
                    {
                        "statement": "A empresa quer um painel único com descobertas de configuração incorreta e ameaças ativas de toda a organização. Qual serviço centraliza isso?",
                        "difficulty": "facil",
                        "explanation": "O Security Command Center agrega findings de misconfiguração, ameaça e vulnerabilidade de projetos, pastas e organização em um console único. Monitoring e Packet Mirroring não produzem findings de segurança gerenciados.",
                        "options": [
                            {
                                "text": "Security Command Center da organização",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud Monitoring com dashboards por projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Packet Mirroring enviando os fluxos ao SIEM",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud IDS com alertas replicados por região",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a função do Cloud IDS em uma VPC do Google Cloud?",
                        "difficulty": "facil",
                        "explanation": "O Cloud IDS inspeciona o tráfego espelhado até seu endpoint e emite alertas de intrusão e malware com motor gerenciado. Espelhar para appliance próprio é Packet Mirroring, e perímetro externo é papel do Cloud Armor.",
                        "options": [
                            {
                                "text": "Detectar intrusão e malware no tráfego da VPC",
                                "isCorrect": true
                            },
                            {
                                "text": "Espelhar pacotes para um appliance do cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloquear requisições externas no edge da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Assinar imagens de container antes do deploy",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa já possui um IDS próprio, em appliance, e quer analisar uma cópia do tráfego de sub-redes específicas da VPC. Qual recurso usar?",
                        "difficulty": "medio",
                        "explanation": "O Packet Mirroring copia o tráfego das fontes configuradas para um colecionador na frente do appliance, entregando os pacotes para análise própria. Flow Logs são metadados de fluxo, e o Cloud IDS usaria motor próprio, não o da empresa.",
                        "options": [
                            {
                                "text": "Packet Mirroring com colecionador próprio",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud IDS com severity máxima no endpoint",
                                "isCorrect": false
                            },
                            {
                                "text": "VPC Flow Logs exportados para o appliance",
                                "isCorrect": false
                            },
                            {
                                "text": "Firewall Rules Logging com regra de allow",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um finding de bucket do Cloud Storage com ACL pública apareceu no SCC, gerado por regra gerenciada. Qual detector produziu o finding?",
                        "difficulty": "medio",
                        "explanation": "O Security Health Analytics é o detector gerenciado de misconfiguração do SCC, e bucket exposto é um caso clássico de configuração. O Event Threat Detection cobre ameaças em tempo real nos logs, não má configuração.",
                        "options": [
                            {
                                "text": "Security Health Analytics",
                                "isCorrect": true
                            },
                            {
                                "text": "Event Threat Detection",
                                "isCorrect": false
                            },
                            {
                                "text": "Web Security Scanner",
                                "isCorrect": false
                            },
                            {
                                "text": "Vulnerability Prediction",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time descobriu uma chave de conta de serviço publicada em repositório público e quer que esse tipo de exposição gere finding automático. Qual recurso atende?",
                        "difficulty": "dificil",
                        "explanation": "O Event Threat Detection monitora credenciais do Google Cloud expostas publicamente, entre outros sinais de ameaça em tempo real, e abre findings no SCC. SHA cobre configuração, e módulo custom seria reconstruir à mão o que o ETD já detecta.",
                        "options": [
                            {
                                "text": "Event Threat Detection monitora credenciais expostas",
                                "isCorrect": true
                            },
                            {
                                "text": "Security Health Analytics com regra de rotação",
                                "isCorrect": false
                            },
                            {
                                "text": "Um módulo custom varrendo os repositórios públicos",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud IDS com assinatura para exfiltração",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Resposta a incidentes no Google Cloud",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Resposta a incidentes no Google Cloud\n\nA última aula de operações fecha o ciclo: quando a detecção dispara, o que fazer, em que ordem e como preservar a evidência. A prova cobra o ciclo do NIST, o playbook de credencial comprometida e a forense de disco, e a intuição que separa o candidato pronto: conter vem antes de investigar."
                    },
                    {
                        "type": "quote",
                        "value": "A ordem que decide questões: **conter** (revogar, suspender) antes de **investigar** (logs), e **preservar** (snapshot) antes de mexer na VM. O ciclo NIST termina em lições aprendidas, e o suporte da Google se aciona cedo em incidente sério."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O ciclo do NIST\n\nO **NIST SP 800-61** organiza a resposta em fases que a prova pergunta pelo nome:\n\n1. **Preparação**: playbooks prontos, contas de plantão, logs e alertas configurados. É a fase que acontece antes do incidente.\n2. **Detecção e análise**: o alerta vira incidente confirmado, com severidade classificada e escala para o time certo.\n3. **Contenção**: cortar o acesso do atacante, o mais rápido possível, mesmo sem entender tudo ainda.\n4. **Erradicação**: remover a causa raiz, como a chave vazada ou a carga vulnerável.\n5. **Recuperação**: restaurar o serviço com confiança, monitorando o retorno.\n6. **Atividade pós-incidente**: lições aprendidas, revisão do playbook e treino do time.\n\nPreparação e lições aprendidas são Preparação e lições aprendidas são as fases que separam uma operação madura de um apagador de incêndio, e ambas aparecem em prova."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fase\",\"Objetivo\",\"Exemplo no Google Cloud\"],[\"Preparação\",\"playbooks e logs prontos\",\"audit logs e alertas configurados\"],[\"Detecção e análise\",\"confirmar e escalar o incidente\",\"finding do SCC, alerta de log\"],[\"Contenção\",\"cortar o acesso do atacante\",\"desabilitar chave e conta de serviço\"],[\"Erradicação e recuperação\",\"remover causa e restaurar\",\"redeploy de imagem atestada\"],[\"Pós-incidente\",\"lições aprendidas\",\"revisar playbook e treinar\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Playbook: conta de serviço comprometida\n\nO cenário mais cobrado da seção: uma **service account** com **chave exposta** foi usada de um IP desconhecido. O playbook em três tempos:\n\n**Conter.** Desabilitar a chave comprometida é o primeiro gesto, porque corta o acesso do atacante no mesmo minuto. Se o comprometimento segue ou há indício de mais credenciais, desabilitar a própria conta de serviço congela tudo, com atenção às cargas que dependem dela.\n\n**Investigar.** Com o acesso cortado, os audit logs respondem o que a identidade fez: filtrar por `principalEmail` na janela do incidente, revisar concessões IAM novas, procurar recursos criados pelo atacante para persistência.\n\n**Erradicar.** Remover chaves restantes, revisar papéis da conta, gerar credenciais novas pelo caminho certo. Tokens de acesso da conta já expiram sozinhos em minutos; a preocupação duradoura é a chave de longa vida."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Conter: desabilitar a chave exposta\ngcloud iam service-accounts keys disable 123abc \\\n  --iam-account=svc-app@proj-app.iam.gserviceaccount.com\n\n# Se necessário: suspender a conta inteira\ngcloud iam service-accounts disable svc-app@proj-app.iam.gserviceaccount.com\n\n# Investigar: o que essa identidade fez na janela do incidente\ngcloud logging read \\\n  'protoPayload.authenticationInfo.principalEmail=\"svc-app@proj-app.iam.gserviceaccount.com\"' \\\n  --project=proj-app \\\n  --freshness=7d \\\n  --format=json > atividade-svc.json\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Forense: snapshot e VM de análise\n\nQuando o incidente envolve uma VM comprometida, a regra é preservar antes de interagir. O **snapshot** congela o estado do disco no momento da coleta, e a análise acontece longe do ambiente de produção:\n\n1. Snapshot do disco da VM suspeita, sem logar nela.\n2. Disco novo criado a partir do snapshot.\n3. VM de análise isolada, **sem IP externo**, em rede separada, com o disco anexado em **modo somente leitura**.\n\nO original permanece intacto, e a cadeia de custódia começa com o timestamp do snapshot. Logar na VM para olhar é a tentação que a prova pune: qualquer interação altera artefatos, inclusive timestamps que a investigação precisaria."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Congelar o estado do disco antes de qualquer intervenção\ngcloud compute disks snapshot vm-web-0001 \\\n  --snapshot-names=snap-forense-01 \\\n  --zone=southamerica-east1-a \\\n  --storage-location=southamerica-east1\n\n# Disco de análise a partir do snapshot\ngcloud compute disks create disco-analise \\\n  --source-snapshot=snap-forense-01 \\\n  --zone=southamerica-east1-b\n\n# VM isolada, sem IP externo, disco anexado em leitura\ngcloud compute instances create vm-analise \\\n  --zone=southamerica-east1-b \\\n  --no-address \\\n  --image-family=debian-12 \\\n  --image-project=debian-cloud \\\n  --disk=name=disco-analise,mode=READ_ONLY,auto-delete=no\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Erradicação e recuperação\n\nCom a evidência preservada e a causa conhecida, a saída do incidente reconstrói em vez de remendar: reimplantar a partir de imagem de confiança, com o pipeline da aula 1 garantindo provenance e attestation; aplicar o patch que fechou a porta; revisar IAM atrás de persistência que o atacante tenha deixado.\n\nA recuperação monitorada fecha o ciclo: o serviço volta, e os alertas das aulas anteriores ficam em atenção reforçada por um período, porque atacante removido costuma tentar voltar pela mesma porta ou por uma que deixou aberta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. AI Incident Response e o suporte da Google\n\nEm incidente sério, o cliente de suporte pago não está sozinho: o **AI Incident Response (AIR)** é o serviço da Google que usa IA para acelerar a triagem e a resposta, trabalhando os casos de suporte junto com a equipe de resposta a incidentes da Google. A prova cita o serviço como recurso de quem já tem suporte Premium ou Enhanced.\n\nO desenho completo de resposta combina as camadas: detecção das aulas anteriores, playbook da empresa, AIR e suporte da Google quando a gravidade pede, e o ciclo do NIST amarrando as fases. Abrir o caso cedo, com evidência organizada, encurta o incidente mais do que qualquer ferramenta isolada."
                    },
                    {
                        "type": "quote",
                        "value": "Quando a opção da questão é investigar primeiro, desconfie: a resposta da prova quase sempre é conter primeiro, porque cada minuto de investigação é um minuto de acesso do atacante. E depois de tudo, lições aprendidas, que é a fase em que o incidente vira melhoria."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Ciclo NIST: preparação, detecção e análise, contenção, erradicação, recuperação e atividade pós-incidente.\n- Conta de serviço comprometida: desabilitar a chave, suspender a conta se preciso, investigar pelos audit logs com filtro de `principalEmail`.\n- Forense de disco: snapshot primeiro, disco novo, VM isolada sem IP externo e anexo somente leitura.\n- Erradicação reimplanta de imagem de confiança; recuperação volta com monitoramento reforçado.\n- AIR e suporte da Google aceleram a resposta para clientes de suporte pago; abrir o caso cedo."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma conta de serviço com chave exposta foi usada de um IP desconhecido em produção. Qual é a primeira ação do time de resposta?",
                        "difficulty": "facil",
                        "explanation": "Contenção primeiro: desabilitar a chave corta o acesso do atacante no mesmo minuto, e suspender a conta impede o uso de outras credenciais. A investigação pelos logs vem depois, com o acesso já contido.",
                        "options": [
                            {
                                "text": "Desabilitar a chave e depois a conta de serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Coletar evidências antes de qualquer intervenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar a conta com outro nome em outra região",
                                "isCorrect": false
                            },
                            {
                                "text": "Abrir um caso de suporte e aguardar orientação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Durante a resposta a um incidente que comprometeu uma VM, qual ação preserva a evidência do disco?",
                        "difficulty": "facil",
                        "explanation": "O snapshot congela o estado do disco no momento da coleta, permitindo análise offline em outra VM. Logar na VM para rodar ferramentas altera artefatos, e recriar do template apaga o ambiente comprometido.",
                        "options": [
                            {
                                "text": "Criar um snapshot do disco antes de mexer na VM",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar a VM imediatamente para parar o ataque",
                                "isCorrect": false
                            },
                            {
                                "text": "Rodar um antivírus e salvar o relatório no disco",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar a VM a partir do template original",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No ciclo de resposta a incidentes do NIST, em qual fase se enquadra revisar o playbook e treinar o time depois que o incidente foi encerrado?",
                        "difficulty": "medio",
                        "explanation": "A atividade pós-incidente consolida as lições aprendidas, revisa playbooks e treina o time. Erradicação e recuperação ocorrem antes, durante o tratamento do incidente em curso.",
                        "options": [
                            {
                                "text": "Pós-incidente, a fase de lições aprendidas",
                                "isCorrect": true
                            },
                            {
                                "text": "Detecção e análise, com nova correlação de logs",
                                "isCorrect": false
                            },
                            {
                                "text": "Erradicação, removendo a causa raiz do evento",
                                "isCorrect": false
                            },
                            {
                                "text": "Recuperação, restaurando os serviços afetados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O analista precisa examinar o disco de uma VM comprometida sem alterar a evidência. Qual sequência correta?",
                        "difficulty": "medio",
                        "explanation": "O caminho forense é snapshot, criar um disco a partir dele e anexar em modo somente leitura a uma VM de análise isolada. Logar por SSH na VM contaminada altera a evidência, e exportar imagem não preserva a cadeia de análise controlada.",
                        "options": [
                            {
                                "text": "Snapshot, novo disco e anexo read-only em VM isolada",
                                "isCorrect": true
                            },
                            {
                                "text": "Login por SSH na VM e montagem do disco em leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "Export da imagem da VM para um bucket e download",
                                "isCorrect": false
                            },
                            {
                                "text": "Failover da VM para outra zona e montagem lá",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cliente com suporte pago enfrenta um incidente grave e quer acelerar a triagem com apoio automatizado da Google. Qual serviço acionar?",
                        "difficulty": "dificil",
                        "explanation": "O AI Incident Response é o serviço da Google que usa IA para acelerar triagem e resposta de incidentes graves, disponível para clientes de suporte pago. O Cloud IDS detecta na rede e não responde, e suporte comunitário não atende incidente sério.",
                        "options": [
                            {
                                "text": "AI Incident Response da Google Cloud",
                                "isCorrect": true
                            },
                            {
                                "text": "Cloud IDS com severidade alta na VPC",
                                "isCorrect": false
                            },
                            {
                                "text": "O canal do suporte comunitário do produto",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma consultoria externa de forense local",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 7 - Compliance e fechamento",
        "aulas": [
            {
                "titulo": "Assured Workloads e regionalização",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Assured Workloads e regionalização\n\nA última seção de conteúdo da prova pesa 11% e é a mais fácil de subestimar. Ela pergunta como o Google Cloud atende exigências de setores regulados: onde o dado pode morar, quem do Google pode tocá-lo e como transformar exigência em controle automático. Esta aula cobre o **Assured Workloads** e a regionalização de recursos com organization policies, o vocabulário que o exame usa nesses cenários."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três movimentos: identificar o **control package** certo para a regulação do enunciado, saber que ele **aplica org policies e controles de pessoal e de chave**, e separar isso da restrição de localização com `gcp.resourceLocations`."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema do setor regulado\n\nDefesa, justiça criminal, saúde e finanças operam sob regras que a nuvem precisa atender: dado armazenado em determinado país, pessoal de suporte com verificação de antecedentes e localização controladas, chave de criptografia sob controle do cliente. Responder a isso serviço por serviço, região por região, é operação manual e falível.\n\nO **Assured Workloads** resolve o problema empacotando esses controles: você cria uma pasta de workload já com guardrails que valem para todos os projetos e recursos dentro dela. O enforcement vem de organization policy constraints e de controles de acesso do pessoal do Google, aplicados de forma automática e monitorados quanto a violações."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os control packages\n\nUm **control package** é o conjunto de controles que atende a uma regulação, estatuto ou framework. Existem três famílias:\n\n- **Regional data boundaries**: fixam a residência do dado em um país ou bloco, como US Data Boundary, EU Data Boundary e Brazil Data Boundary.\n- **Regulatory data boundaries**: atendem a uma regulação específica, como CJIS, FedRAMP Moderate e High, HIPAA e HITRUST, Impact Levels 2, 4 e 5 do DoD, ITAR e IRS 1075.\n- **Sovereign Controls by Partners**: um parceiro local de confiança opera controles críticos, como chaves de criptografia, justificativas de acesso e auditoria.\n\nDesde junho de 2025 os nomes foram reformulados: o que era `US Regions` virou `US Data Boundary`, e o `Sovereign Controls for EU` virou `EU Data Boundary with Access Justifications`. Na prova, leia o requisito e escolha o pacote que o atende; o nome antigo pode aparecer entre parênteses."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Control package\",\"O que impõe\",\"Exemplo de cenário\"],[\"US Data Boundary\",\"recursos e dado restritos a regiões dos EUA\",\"contrato federal sem dado controlado\"],[\"Data Boundary for ITAR\",\"residência nos EUA e uso de CMEK\",\"dado técnico militar de defesa\"],[\"Data Boundary for CJIS\",\"controles para informação de justiça criminal\",\"departamento de polícia estadual\"],[\"EU Data Boundary\",\"recursos restritos a regiões da UE\",\"empresa com exigência de residência europeia\"],[\"Sovereign Controls by Partners\",\"parceiro local opera chaves e auditoria\",\"soberania com controle nacional\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que um pacote aplica na prática\n\nAo criar a pasta de workload, o Assured Workloads impõe:\n\n- **Organization policies**: restrição de localização de recursos conforme o pacote e restrição dos serviços que não atendem aos controles dele.\n- **Controles de pessoal**: limitações geográficas e de verificação para quem do Google acessa recursos do workload em tarefas de suporte. No FedRAMP High, por exemplo, o pessoal de suporte fica nos EUA e passa por verificação de antecedentes reforçada. Esse nível de controle de suporte é o **Assured Support**, disponível com os planos Enhanced ou Premium.\n- **Controles de chave**: o pacote do ITAR exige CMEK e separa o gerenciamento de chaves em um projeto próprio, com key ring único na localidade de conformidade.\n- **Monitoramento de violações**: o Assured Workloads vigia os recursos da pasta contra o descumprimento das org policies aplicadas e notifica por e-mail, com links para audit logs."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Pasta de workload ITAR na organização\ngcloud assured workloads create workload-itar \\\n  --organization=organizations/123456789012 \\\n  --location=us-central1 \\\n  --compliance-regime=ITAR \\\n  --billing-account=billingAccounts/01ABCD-02EFGH-03HIJK \\\n  --display-name=\"Defesa ITAR\"\n\n# Listar os workloads criados\ngcloud assured workloads list \\\n  --organization=organizations/123456789012 \\\n  --location=us-central1\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Regionalização com gcp.resourceLocations\n\nFora do Assured Workloads, a regionalização de recursos usa a organization policy com a constraint `gcp.resourceLocations`. Ela define em que localidades **novos** recursos podem nascer, com grupos de valor mantidos pelo Google que expandem sozinhos: `in:us-locations`, `in:europe-locations`, `in:south-america-locations`.\n\nTrês limites que a prova explora:\n\n1. **Vale para criação**: recursos que já existem seguem rodando mesmo fora da política; ela não detecta nem corrige o que já nasceu fora, papel de ferramentas de detecção como o Security Health Analytics.\n2. **Não é compromisso de residência de dado**: a constraint controla onde o recurso nasce; onde cada serviço armazena ou processa dado é tratado nos termos do serviço.\n3. **Recursos globais escapam**: endereços globais do Compute Engine, por exemplo, não têm localidade selecionável, e a multi-região `global` não permite controlar os datacenters usados."
                    },
                    {
                        "type": "code",
                        "value": "```yaml\n# policy.yaml: permitir criação só em regiões da Europa na pasta de dados\nname: folders/9876543210/policies/gcp.resourceLocations\nspec:\n  rules:\n  - values:\n      allowedValues:\n      - in:europe-locations\n```\n\n```bash\ngcloud org-policies set-policy policy.yaml\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o cenário pede que novos recursos nasçam só em regiões aprovadas e oferece Assured Workloads como alternativa. Sem regulação setorial específica, a resposta é a org policy `gcp.resourceLocations`; o Assured Workloads entra quando existe um framework de conformidade a atender."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Assured Workloads empacota controles de conformidade numa pasta: org policies, pessoal e chaves, com monitoramento de violações.\n- Famílias de pacote: regional, regulatório e Sovereign Controls by Partners; o do ITAR exige CMEK em projeto separado.\n- `gcp.resourceLocations` restringe onde novos recursos nascem, com grupos `in:`; não afeta o que já existe e não é compromisso de residência.\n- Sem framework regulatório no enunciado, regionalização se resolve com org policy, não com Assured Workloads."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma contratante de defesa dos EUA precisa processar dados técnicos militares no Google Cloud em conformidade com o ITAR. Qual recurso criar?",
                        "difficulty": "facil",
                        "explanation": "O ITAR é um framework regulatório com control package próprio no Assured Workloads, que já aplica residência nos EUA e uso de CMEK. A org policy de localização só restringe onde recursos nascem, VPC-SC isola tráfego de API e FedRAMP atende outro framework.",
                        "options": [
                            {
                                "text": "Pasta de workload com o control package do ITAR",
                                "isCorrect": true
                            },
                            {
                                "text": "Org policy gcp.resourceLocations com in:us-locations",
                                "isCorrect": false
                            },
                            {
                                "text": "Perímetro de VPC Service Controls no projeto de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Pasta de workload com o control package FedRAMP Moderate",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer impedir que novos recursos sejam criados fora das regiões da Europa, sem contratar nada adicional. Qual configuração atende?",
                        "difficulty": "facil",
                        "explanation": "A constraint gcp.resourceLocations define as localidades permitidas para novos recursos com os grupos in:. O EU Data Boundary resolve exigência regulatória de residência com custo e controles adicionais, e Cloud Armor filtra tráfego web, não criação de recursos.",
                        "options": [
                            {
                                "text": "Org policy com a constraint gcp.resourceLocations",
                                "isCorrect": true
                            },
                            {
                                "text": "Assured Workloads com o pacote EU Data Boundary",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor com allowlist de países europeus",
                                "isCorrect": false
                            },
                            {
                                "text": "Pasta do Assured Workloads com monitoramento de violações",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o Assured Workloads aplica a uma pasta de workload no momento da criação?",
                        "difficulty": "medio",
                        "explanation": "O control package aplica guardrails por org policy constraints e ainda controles de acesso do pessoal do Google e de gerenciamento de chaves, com monitoramento de violações. Ele não define papéis IAM nem regras de firewall, que seguem responsabilidade do cliente.",
                        "options": [
                            {
                                "text": "Org policies e controles de pessoal e de chave do pacote",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente a restrição de localização das regiões do pacote",
                                "isCorrect": false
                            },
                            {
                                "text": "Papéis IAM pré-definidos para os times de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Regras de firewall de borda para os projetos da pasta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma org policy de localização foi aplicada à pasta de produção. Um bucket criado antes em asia-east1 continua na região errada. Por quê?",
                        "difficulty": "medio",
                        "explanation": "O gcp.resourceLocations restringe onde novos recursos nascem e não altera nem sinaliza recursos existentes. Para achar o que já está fora da política, use detecção como o Security Health Analytics e corrija manualmente.",
                        "options": [
                            {
                                "text": "A constraint vale para a criação de recursos novos",
                                "isCorrect": true
                            },
                            {
                                "text": "A constraint precisa de até 24 horas para propagar",
                                "isCorrect": false
                            },
                            {
                                "text": "A constraint não cobre serviços de armazenamento",
                                "isCorrect": false
                            },
                            {
                                "text": "O bucket precisa ser movido para outra organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa europeia tem exigência de soberania: chaves de criptografia e justificativas de acesso operadas por uma entidade local de confiança, fora do controle direto do Google. Qual pacote atende?",
                        "difficulty": "dificil",
                        "explanation": "Os Sovereign Controls by Partners entregam a operação de chaves, justificativas de acesso e auditoria a um parceiro local de confiança. O EU Data Boundary restringe residência e suporte à UE sem terceirizar a operação dos controles, e FedRAMP e IL4 atendem o governo dos EUA.",
                        "options": [
                            {
                                "text": "Sovereign Controls by Partners",
                                "isCorrect": true
                            },
                            {
                                "text": "EU Data Boundary and Support",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Boundary for FedRAMP High",
                                "isCorrect": false
                            },
                            {
                                "text": "Impact Level 4 com uso de CMEK",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Access Transparency, Access Approval e auditabilidade",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Access Transparency, Access Approval e auditabilidade\n\nAuditabilidade completa tem duas metades: o que as identidades da sua organização fazem, coberto pelos Cloud Audit Logs, e o que o pessoal do Google faz quando precisa tocar o conteúdo do cliente para suporte ou disponibilidade. Esta aula cobre os serviços que fecham a segunda metade e como o exame os encadeia: Access Transparency registra, Access Approval exige consentimento."
                    },
                    {
                        "type": "quote",
                        "value": "Grave a ordem: **Access Transparency é o log**, ligado por padrão na organização; **Access Approval é o consentimento**, opt-in e que exige o primeiro ativo. A prova adora trocar um pelo outro."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Access Transparency: o log do acesso do Google\n\nO **Access Transparency** gera logs das ações do pessoal do Google ao acessar o conteúdo do cliente por razões legítimas de negócio, como atender um caso de suporte ou corrigir uma indisponibilidade. Todo acesso privilegiado exige uma **justificativa**, com códigos de motivo tipados, como `CUSTOMER_INITIATED_SUPPORT`.\n\nO serviço vem **habilitado por padrão em toda organização** do Google Cloud, e os logs aparecem no Logs Explorer ao lado dos Cloud Audit Logs. A leitura do conteúdo é restrita pelo papel **Private Logs Viewer**: sem o papel, a entrada existe, mas o detalhe não abre."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# Filtro do Logs Explorer para os logs de Access Transparency\nlogName=\"projects/prod-dados/logs/cloudaudit.googleapis.com%2Faccess_transparency\"\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que vem em cada entrada\n\nAlém do recurso afetado, do horário e da ação, a entrada carrega o que o auditor precisa:\n\n- **`reason`**: o tipo da justificativa e o detalhe, como o número do caso de suporte.\n- **`location`**: país do escritório, entidade empregadora e localização física de quem acessou.\n- **`principalJobTitle`**: a família de cargo do acessor.\n- **`permissionDetails`**: se houve leitura ou escrita de dado, entre `DATA_READ` e `DATA_WRITE`.\n- **`accessApprovals`**: quando o Access Approval está ativo, o vínculo com a requisição aprovada.\n\nÉ essa última linha que costura os dois serviços: a mesma justificativa que você aprovou reaparece no log do acesso realizado."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Access Approval: consentimento antes do acesso\n\nO **Access Approval** inverte o controle: antes que o pessoal do Google acesse o conteúdo, um administrador autorizado da sua organização precisa aprovar a requisição. O fluxo:\n\n1. Uma requisição de acesso nasce, assinada criptograficamente para garantir integridade.\n2. Você recebe a notificação por e-mail configurado ou mensagem Pub/Sub.\n3. Aprova ou nega no console ou pela API, e o acesso só acontece depois da aprovação.\n\nDetalhes que a prova confere: a inscrição é feita em projeto, pasta ou organização; o Access Transparency precisa estar habilitado; as aprovações são limitadas no tempo e revogáveis; e existe histórico de requisições aprovadas, dispensadas, revogadas e expiradas. Em situações críticas de disponibilidade, algumas requisições podem ser aprovadas automaticamente e ficam registradas nesse estado, o que o auditor distingue no histórico."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Serviço\",\"Quem age\",\"O que entrega\"],[\"Cloud Audit Logs\",\"identidades da sua organização\",\"trilha de criação, configuração e acesso\"],[\"Access Transparency\",\"pessoal do Google\",\"log do acesso ao conteúdo com justificativa\"],[\"Access Approval\",\"pessoal do Google com seu consentimento\",\"aprovação prévia e histórico de requisições\"],[\"Key Access Justifications\",\"uso de chaves no KMS e no EKM\",\"justificativa aprovável por uso de chave\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Fechando a cadeia de auditoria\n\nPara cliente de CMEK, o **Key Access Justifications** leva o mesmo modelo à chave: cada requisição de uso da chave no Cloud KMS ou no Cloud EKM chega com uma justificativa que você aprova ou nega.\n\nCom os quatro serviços, a resposta de auditoria fica completa: quem da empresa fez o quê (Cloud Audit Logs), quando o Google acessou e por quê (Access Transparency), sob qual aprovação (Access Approval) e com qual justificativa de chave (KAJ). O passo operacional é rotear tudo para um lugar só: um **sink** agrega os logs e entrega ao SIEM, e métricas baseadas em logs disparam alerta quando uma nova entrada de Access Transparency chega."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha: o cenário pede provar que ninguém do Google acessou o dado sem consentimento. A resposta combina os dois serviços, Access Approval pelo consentimento e Access Transparency pelo registro, nunca um só."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Access Transparency loga o acesso do pessoal do Google ao conteúdo, com justificativa, e vem ligado por padrão; a leitura exige Private Logs Viewer.\n- Access Approval exige aprovação explícita antes do acesso, com requisições assinadas, aprovações limitadas no tempo e revogáveis.\n- Access Approval depende do Access Transparency ativo; a entrada de log carrega o vínculo com a aprovação em `accessApprovals`.\n- Key Access Justifications aplica consentimento ao uso de chaves CMEK e EKM; sinks e alertas fecham a operação."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que o Access Transparency registra?",
                        "difficulty": "facil",
                        "explanation": "O Access Transparency loga o acesso do pessoal do Google ao conteúdo do cliente, com justificativa e detalhes de quem acessou. Ações de identidades da organização ficam nos Cloud Audit Logs, e o uso de chaves é território do Key Access Justifications.",
                        "options": [
                            {
                                "text": "Acesso do pessoal do Google ao conteúdo do cliente",
                                "isCorrect": true
                            },
                            {
                                "text": "Ações dos usuários da organização nos projetos",
                                "isCorrect": false
                            },
                            {
                                "text": "Aprovações de acesso assinadas pelo cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Uso de chaves CMEK pelas consultas do BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Antes que o pessoal do Google acesse o conteúdo do cliente para um caso de suporte, um administrador da organização deve autorizar o acesso. Qual serviço fornece esse controle?",
                        "difficulty": "facil",
                        "explanation": "O Access Approval exige aprovação explícita do cliente antes do acesso do pessoal do Google ao conteúdo. O Access Transparency registra o acesso depois que ele ocorre e não condiciona nada, e o KAJ trata do uso de chaves.",
                        "options": [
                            {
                                "text": "Access Approval",
                                "isCorrect": true
                            },
                            {
                                "text": "Access Transparency",
                                "isCorrect": false
                            },
                            {
                                "text": "Assured Workloads",
                                "isCorrect": false
                            },
                            {
                                "text": "Key Access Justifications",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é o pré-requisito para habilitar o Access Approval na organização?",
                        "difficulty": "medio",
                        "explanation": "O Access Approval é construído sobre o Access Transparency e o exige habilitado. Chave própria de assinatura é opcional, plano de suporte não é pré-requisito e o sink é operação de roteamento posterior.",
                        "options": [
                            {
                                "text": "Access Transparency habilitado",
                                "isCorrect": true
                            },
                            {
                                "text": "Assured Support contratado no plano Premium",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma chave assimétrica própria no Cloud KMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Um sink de logging para o BigQuery",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Quem consegue ler o conteúdo das entradas de Access Transparency no Logs Explorer?",
                        "difficulty": "medio",
                        "explanation": "As entradas carregam informação sensível sobre o acesso, e por isso a leitura do conteúdo exige o papel Private Logs Viewer. Os papéis comuns de visualização de projeto não exibem o detalhe das entradas privadas.",
                        "options": [
                            {
                                "text": "Quem tem o papel de Private Logs Viewer",
                                "isCorrect": true
                            },
                            {
                                "text": "Qualquer Viewer de projeto na organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente o super admin do diretório",
                                "isCorrect": false
                            },
                            {
                                "text": "Quem tem o papel de Logs Writer",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O auditor quer cruzar, para um incidente de suporte, se o acesso do Google ao conteúdo ocorreu sob aprovação do cliente. O que sustenta a correlação?",
                        "difficulty": "dificil",
                        "explanation": "Com o Access Approval ativo, a entrada do Access Transparency carrega em accessApprovals o vínculo com a requisição aprovada, ligando consentimento e acesso na mesma trilha. Os Data Access logs cobrem identidades do cliente, e a notificação Pub/Sub é alerta, não evidência de acesso.",
                        "options": [
                            {
                                "text": "O campo accessApprovals na entrada de log",
                                "isCorrect": true
                            },
                            {
                                "text": "O histórico de requisições do Assured Workloads",
                                "isCorrect": false
                            },
                            {
                                "text": "Os Data Access logs do projeto com o dado",
                                "isCorrect": false
                            },
                            {
                                "text": "A notificação Pub/Sub do Access Approval",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Responsabilidade compartilhada e mapeamento de controles",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Responsabilidade compartilhada e mapeamento de controles\n\nToda prova de segurança cobra a mesma pergunta em dez roupagens: dado um requisito, de quem é a responsabilidade e qual serviço do Google Cloud o implementa. Esta aula organiza a linha de responsabilidade, mostra que ela se move conforme o serviço e treina o mapeamento de requisito em controle, incluindo a definição do escopo da auditoria."
                    },
                    {
                        "type": "quote",
                        "value": "A régua: **o Google responde pelo que só ele toca**, físico, infraestrutura, hipervisor e serviço gerenciado; **o cliente responde por identidade, configuração, dado e aplicação**. Cada questão retesta essa fronteira."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A linha de responsabilidade\n\nNo Google Cloud, a divisão segue a pilha:\n\n- **Google**: datacenters, hardware, rede física, hipervisor e a camada do serviço gerenciado, incluindo a atualização do que ele opera.\n- **Cliente**: contas e papéis IAM, configuração de rede e de serviços, classificação e proteção do dado, aplicação e ciclo de vida das chaves que escolheu controlar.\n\nA consequência para a prova: falha de energia no datacenter é do Google; bucket público por configuração errada é do cliente. O exame traduz isso em cenários curtos e cobra o lado certo da linha."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Camada\",\"Quem responde\",\"Exemplo de controle\"],[\"Físico e hardware\",\"Google\",\"datacenters com segurança física\"],[\"Hipervisor e infraestrutura\",\"Google\",\"isolamento entre locatários\"],[\"Serviço gerenciado\",\"Google\",\"patch da camada que o serviço opera\"],[\"Identidade e acesso\",\"cliente\",\"IAM, grupos e least privilege\"],[\"Configuração e rede\",\"cliente\",\"firewall, VPC-SC e org policies\"],[\"Dado e aplicação\",\"cliente\",\"CMEK e Sensitive Data Protection\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A linha que se move com o serviço\n\nQuanto mais gerenciado o serviço, menor a fatia do cliente: em uma VM, o sistema operacional convidado e o patch dele são seus; no GKE, o control plane é do Google e a política de upgrade dos nós é sua; em um serviço de dado como o BigQuery, o que sobra é governança: quem consulta, o que é sensível, onde reside.\n\nA prova explora a confusão: enunciado sobre patch de SO convidado em IaaS cobra a camada do cliente; enunciado de serviço gerenciado cobra o que o Google já cobre por baixo. Leia primeiro qual é o serviço, depois decida de quem é a responsabilidade."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Mapeando requisito em controle\n\nA auditoria chega em linguagem de requisito, e a prova cobra a tradução:\n\n- **Segmentação contra exfiltração de dados por API**: perímetro com VPC Service Controls, complementado por firewalls e Shared VPC para a rede em si.\n- **Cobertura de trilha de acesso**: Cloud Audit Logs com Data Access logs ativados onde o dado é sensível, roteados por sink.\n- **Criptografia com controle e auditoria de uso**: CMEK com o Cloud KMS; se a chave não pode sair do seu HSM, Cloud EKM; se a urgência é destruição imediata, CSEK.\n- **Regionalização e residência**: org policy `gcp.resourceLocations`, ou Assured Workloads quando existe framework regulatório.\n- **Descoberta e classificação de dado sensível**: Sensitive Data Protection com inspeção e desidentificação.\n- **Postura e detecção contínua**: Security Command Center com Security Health Analytics."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Requisito da auditoria\",\"Controle no Google Cloud\"],[\"Impedir exfiltração entre projetos por API\",\"VPC Service Controls\"],[\"Trilha de quem acessou o dado sensível\",\"Data Access logs com sink\"],[\"Controle e auditoria do uso da chave\",\"CMEK no Cloud KMS\"],[\"Chave que nunca sai do HSM próprio\",\"Cloud EKM\"],[\"Recursos só em regiões aprovadas\",\"gcp.resourceLocations\"],[\"Descobrir PII e desidentificar\",\"Sensitive Data Protection\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Determinando o escopo\n\nRequisito vira controle, mas controle só vale onde o escopo é explícito: quais projetos, pastas e regiões entram na certificação. A ferramenta é a própria hierarquia: pastas dedicadas ao escopo herdam as org policies e os perímetros de segurança, e **tags** permitem aplicar política condicional ao que é marcado.\n\nPara provar a cobertura, o inventário responde o que existe e onde: o Asset Inventory lista recursos por escopo e localização, e o Assured Workloads monitora violações nas pastas de conformidade. O erro clássico da prova é aplicar o controle em um projeto e esquecer que o dado replicado em outra região também entra no escopo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Recursos da pasta de cartões e onde vivem\ngcloud asset search-all-resources \\\n  --scope=folders/9876543210 \\\n  --query=\"location:southamerica-east1\" \\\n  --format=\"table(name,location,assetType)\"\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Na dúvida da fronteira, pergunte: **eu consigo corrigir isso pelo console ou pela API?** Se sim, a responsabilidade é sua; se só o Google pode mexer, é dele."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Google: físico, infraestrutura, hipervisor e serviço gerenciado; cliente: IAM, configuração, dado e aplicação.\n- A fatia do cliente encolhe conforme o serviço é mais gerenciado; patch de SO convidado em IaaS é do cliente.\n- Requisito vira controle: VPC-SC para exfiltração, Data Access logs para trilha, CMEK e EKM para chave, org policy para região.\n- Escopo se delimita com hierarquia de pastas, tags e inventário; controle aplicado só em parte do escopo é achado de auditoria."
                    }
                ],
                "questions": [
                    {
                        "statement": "Em uma VM do Compute Engine, quem é responsável por aplicar patch no sistema operacional convidado?",
                        "difficulty": "facil",
                        "explanation": "No IaaS, o SO convidado é fatia do cliente, inclusive patch e hardening. O Google responde pelo físico, pelo hardware e pelo hipervisor, não pelo sistema que você instalou.",
                        "options": [
                            {
                                "text": "O cliente, na configuração da instância",
                                "isCorrect": true
                            },
                            {
                                "text": "O Google, como parte do serviço gerenciado",
                                "isCorrect": false
                            },
                            {
                                "text": "O hipervisor, que atualiza a imagem sozinho",
                                "isCorrect": false
                            },
                            {
                                "text": "O provedor de suporte, mediante caso aberto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A auditoria exige que dados do BigQuery não possam ser copiados para um projeto fora da organização. Qual controle atende?",
                        "difficulty": "facil",
                        "explanation": "O VPC Service Controls cerca as APIs dos serviços e impede que dados saiam para fora do perímetro, mesmo com credenciais válidas. Firewall não enxerga chamadas de API do BigQuery, e Cloud Armor filtra tráfego HTTP na borda.",
                        "options": [
                            {
                                "text": "VPC Service Controls com perímetro de serviço",
                                "isCorrect": true
                            },
                            {
                                "text": "Regras de firewall deny na VPC compartilhada",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor com allowlist de organizações",
                                "isCorrect": false
                            },
                            {
                                "text": "Org policy de restrição de domínios do IAM",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O requisito diz: a chave de criptografia precisa de auditoria de uso e controle central, mas pode viver no Google Cloud. Qual opção atende?",
                        "difficulty": "medio",
                        "explanation": "CMEK dá controle central e trilha de uso no Cloud KMS sem tirar a chave da nuvem. GMEK não oferece controle nem auditoria próprios, e CSEK e EKM servem exigências mais duras que a do enunciado.",
                        "options": [
                            {
                                "text": "CMEK com chave no Cloud KMS",
                                "isCorrect": true
                            },
                            {
                                "text": "GMEK com chaves do próprio serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "CSEK gerada e guardada pela equipe",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud EKM com chave no HSM externo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual combinação prova, em auditoria, quem acessou dados sensíveis armazenados no Cloud Storage?",
                        "difficulty": "medio",
                        "explanation": "A leitura de objeto aparece nos Data Access logs, que são opt-in e precisam estar habilitados; o sink garante retenção e consulta. Admin Activity cobre configuração, e Access Transparency loga o pessoal do Google.",
                        "options": [
                            {
                                "text": "Data Access logs com sink de exportação",
                                "isCorrect": true
                            },
                            {
                                "text": "Somente os Admin Activity logs padrão",
                                "isCorrect": false
                            },
                            {
                                "text": "Access Transparency do projeto",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas de firewall da VPC da aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um escopo PCI cobre só a pasta de pagamentos. O time aplicou org policies e perimeter, mas a auditoria apontou dado de cartão replicado num bucket de um projeto fora da pasta. O que falhou?",
                        "difficulty": "dificil",
                        "explanation": "Controle vale onde o escopo alcança: a réplica fora da pasta de pagamentos nasceu sem os guardrails e ficou fora da auditoria. A falha é de desenho de escopo, não de propagação de política nem de suporte técnico do perimeter.",
                        "options": [
                            {
                                "text": "O escopo definido não cobriu o dado replicado",
                                "isCorrect": true
                            },
                            {
                                "text": "As org policies não propagam entre pastas irmãs",
                                "isCorrect": false
                            },
                            {
                                "text": "O perimeter de VPC-SC não suporta buckets",
                                "isCorrect": false
                            },
                            {
                                "text": "O Asset Inventory não lista projetos fora da pasta",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Cenários de prova: acesso, rede e dados",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Cenários de prova: acesso, rede e dados\n\nA parte que mais pesa na prova é também a mais cumulativa: cenários que misturam identidade, perímetro e dado com uma restrição no meio. Esta aula percorre sete casos no formato do exame, cada um com a resolução comentada e a eliminação dos distratores. É o treino de leitura: a alternativa certa atende a todas as restrições, e não só à mais óbvia."
                    },
                    {
                        "type": "quote",
                        "value": "Antes de olhar as alternativas, **sublinhe as restrições**: sem chave de longa duração, sem internet pública, chave fora do Google, setor regulado. Cada distrator resolve o problema principal e viola uma delas."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Pipeline fora da nuvem, sem chave\n\n**Cenário.** Um pipeline que roda no data center próprio precisa gravar objetos em um bucket do Cloud Storage. A política de segurança proíbe chave de conta de serviço de longa duração.\n\n**Resolução.** A resposta é **Workload Identity Federation**: um workload pool com provedor OIDC ou SAML autentica o pipeline com a identidade que ele já tem, e o Google emite credenciais de curta duração para a chamada. Distratores clássicos: criar chave de conta de serviço e rotacionar por script, que mantém a credencial longa que a política proíbe; e anexar a conta de serviço a uma VM, que resolve dentro do Google Cloud, não fora dele."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Chaves de conta de serviço espalhadas\n\n**Cenário.** A auditoria encontrou dezenas de chaves de contas de serviço baixadas por times. A direção quer eliminar o problema estrutural.\n\n**Resolução.** Três movimentos combinados: **desabilitar a criação de chaves** com a org policy `iam.disableServiceAccountKeyCreation`, migrar as cargas para **impersonation**, em que a carga assume a conta de serviço com papéis restritos e sem credencial exportável, e rodar o key checker periodicamente para caçar o que restou. Distrator frequente: rotacionar as chaves, que troca o sintoma pelo mesmo risco."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Exfiltração entre projetos\n\n**Cenário.** Um analista com papel legítimo de leitura no BigQuery copiou resultados para um projeto pessoal. A empresa quer impedir o caminho sem cortar o acesso de trabalho.\n\n**Resolução.** **VPC Service Controls** com um perímetro em volta dos projetos de dados: a API do BigQuery recusa a cópia para fora do perímetro mesmo com o papel concedido. Firewall e Cloud Armor não aparecem nessa história, porque o tráfego é chamada de API autenticada; e revogar o papel do analista destrói o trabalho que ele precisa fazer."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Aplicação pública e acesso privado\n\n**Cenário.** Uma aplicação pública recebe ataques web conhecidos e só pode receber tráfego de países aprovados; a mesma aplicação consome uma API do Google sem atravessar a internet.\n\n**Resolução.** São duas exigências separadas: **Cloud Armor** no balanceador filtra assinaturas de ataque e geolocalização na borda, e **Private Service Connect** dá endpoint privado para a API a partir da VPC. O distrator empacota tudo em regra de firewall, que não enxerga nem conteúdo HTTP nem país de origem."
                    },
                    {
                        "type": "text",
                        "value": "## 5. A chave que não pode sair\n\n**Cenário.** A regulação da empresa exige que a chave de criptografia dos dados nunca saia do HSM próprio, mantido pela empresa, sem que o Google a armazene.\n\n**Resolução.** **Cloud EKM**: a chave vive no gerenciador de chaves externo ligado ao Cloud KMS, e cada operação consulta o HSM externo, com possibilidade de negar o uso via Key Access Justifications. CMEK mantém a chave no Google, e CSEK exige manejo manual da chave a cada operação, o que não escala para serviços de dados; ambos violam a restrição de posse."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Dado pessoal em volume\n\n**Cenário.** Milhões de objetos chegam a um bucket com CPF, e-mails e cartões misturados; a régua é minimizar exposição, e o processamento analítico sensível precisa de CPU isolada.\n\n**Resolução.** **Sensitive Data Protection** inspeciona, classifica e desidentifica no perfil e no momento da gravação, com templates de inspeção e de desidentificação reutilizáveis. Para o processamento, **Confidential Computing** isola a carga em VMs com memória criptografada durante a execução. Distrator comum: classificar manualmente com consultas de amostra, que não escala nem produz evidência de cobertura."
                    },
                    {
                        "type": "text",
                        "value": "## 7. O setor regulado\n\n**Cenário.** Uma contratante de defesa precisa processar dados técnicos militares, com residência nos EUA, pessoal de suporte verificado e uso obrigatório de CMEK, tudo auditável de forma empacotada.\n\n**Resolução.** **Assured Workloads** com o control package do ITAR aplica o pacote inteiro de uma vez: org policy de localização, controles de pessoal do suporte e gerenciamento de chaves em projeto separado. Somar serviços avulsos, org policy mais CMEK mais contrato de suporte, é o distrator que resolve cada peça na mão e perde a garantia empacotada e monitorada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pista do enunciado\",\"Resposta esperada\"],[\"Carga fora do Google sem chave longa\",\"Workload Identity Federation\"],[\"Eliminar chaves de conta de serviço\",\"org policy e impersonation\"],[\"Cópia de dados entre projetos\",\"VPC Service Controls\"],[\"Ataque web e geolocalização na borda\",\"Cloud Armor\"],[\"Chave que nunca sai do HSM próprio\",\"Cloud EKM\"],[\"Descobrir e desidentificar PII\",\"Sensitive Data Protection\"],[\"Setor regulado com pacote de controles\",\"Assured Workloads\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo da aula\n\n- Identidade: WIF fora da nuvem, impersonation dentro, org policy contra chave de conta de serviço.\n- Rede: VPC-SC para exfiltração de API, Cloud Armor e PSC para borda e acesso privado.\n- Dado: SDP para descobrir e desidentificar, EKM para chave externa, Confidential Computing para processamento.\n- Compliance: quando o enunciado tem framework regulatório, o pacote do Assured Workloads ganha da soma manual de controles."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um pipeline no data center próprio precisa gravar em um bucket do Cloud Storage, e a política proíbe chave de conta de serviço de longa duração. Qual solução a prova espera?",
                        "difficulty": "facil",
                        "explanation": "A Workload Identity Federation autentica o pipeline pelo provedor externo e emite credenciais de curta duração, sem chave longa nenhuma. Rotação e cofre mantêm a credencial de longa duração que a política proíbe, e VM não atende carga fora do Google Cloud.",
                        "options": [
                            {
                                "text": "Workload Identity Federation com token curto",
                                "isCorrect": true
                            },
                            {
                                "text": "Chave de conta de serviço com rotação mensal",
                                "isCorrect": false
                            },
                            {
                                "text": "Usuário IAM com chave guardada em cofre",
                                "isCorrect": false
                            },
                            {
                                "text": "Proxy com senha estática no data center",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um analista com papel legítimo copiou resultados do BigQuery para um projeto pessoal. A empresa quer impedir a cópia sem cortar o acesso de trabalho. O que fazer?",
                        "difficulty": "facil",
                        "explanation": "O perímetro de VPC Service Controls impede a cópia via API para fora do escopo mesmo com papel legítimo. Revogar o papel corta o trabalho do time, e firewall não alcança chamada autenticada de API.",
                        "options": [
                            {
                                "text": "VPC Service Controls com perímetro nos projetos",
                                "isCorrect": true
                            },
                            {
                                "text": "Revogar o papel de leitura do time de análise",
                                "isCorrect": false
                            },
                            {
                                "text": "Regras de firewall negando IPs residenciais",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover o dataset para projeto com acesso restrito",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual opção atende à exigência de a chave de criptografia nunca sair do HSM da empresa?",
                        "difficulty": "medio",
                        "explanation": "No Cloud EKM a chave permanece no HSM externo e cada operação passa por ele. CMEK guarda a chave no Google, CSEK exige manejo manual da chave a cada uso e GMEK não dá controle nenhum ao cliente.",
                        "options": [
                            {
                                "text": "Cloud EKM com chave no gerenciador externo",
                                "isCorrect": true
                            },
                            {
                                "text": "CMEK com rotação automática no Cloud KMS",
                                "isCorrect": false
                            },
                            {
                                "text": "CSEK enviada em cada operação de gravação",
                                "isCorrect": false
                            },
                            {
                                "text": "GMEK do próprio serviço com auditoria",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Milhões de objetos com PII misturada chegam a um bucket. A empresa precisa descobrir e mascarar os dados sensíveis em escala, com evidência de cobertura. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "O Sensitive Data Protection inspeciona em escala, classifica com infoTypes e desidentifica com templates reutilizáveis, produzindo trilha da cobertura. Amostra manual não escala nem dá evidência, e logs auditam acesso, não classificam conteúdo.",
                        "options": [
                            {
                                "text": "Sensitive Data Protection com templates",
                                "isCorrect": true
                            },
                            {
                                "text": "Amostragem manual com queries no BigQuery",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Access logs para auditar as leituras",
                                "isCorrect": false
                            },
                            {
                                "text": "Cloud Armor com inspeção de upload",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Contratante de defesa: dados técnicos militares, residência nos EUA, suporte com pessoal verificado e CMEK obrigatório, com garantia empacotada e monitorada. Qual resposta a prova espera?",
                        "difficulty": "dificil",
                        "explanation": "O control package do ITAR aplica residência, pessoal e chaves de uma vez, com monitoramento de violações do Assured Workloads. A soma manual cobre peças isoladas sem a garantia empacotada que o cenário pede, e GMEK sequer dá controle de chave.",
                        "options": [
                            {
                                "text": "Assured Workloads com o control package do ITAR",
                                "isCorrect": true
                            },
                            {
                                "text": "Org policy de região com CMEK e suporte contratado",
                                "isCorrect": false
                            },
                            {
                                "text": "VPC-SC com CMEK e Access Approval na pasta",
                                "isCorrect": false
                            },
                            {
                                "text": "GMEK com Access Transparency e sink de logs",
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
                        "value": "# Estratégia de prova e fechamento\n\nÚltima aula: o formato do exame, o que a recomendação oficial espera de você e como transformar sete módulos em aprovação. Termina com as categorias naturais de aprofundamento depois da certificação, para escolher pela demanda real do seu contexto."
                    },
                    {
                        "type": "quote",
                        "value": "Peso é promessa de retorno: **Configuring access** e **Ensuring data protection** somam quase metade da prova. Estudar pelo peso não é preguiça, é alocação."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O formato do exame\n\nO Professional Cloud Security Engineer tem **2 horas** de duração, taxa de inscrição de **US$ 200** e **50 a 60 questões** de múltipla escolha e múltipla seleção, sem pré-requisito formal. A recomendação oficial de experiência: **3 ou mais anos na indústria, incluindo mais de 1 ano** desenhando e gerenciando soluções no Google Cloud. O exame é aplicado em inglês e japonês, com prova online proctorada remota ou em centro de testes. A certificação tem prazo de validade e pode ser renovada dentro do período de elegibilidade."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Seção da prova\",\"Peso\",\"Onde está na trilha\"],[\"Configuring access\",\"25%\",\"módulos 1 a 3\"],[\"Securing communications and establishing boundary protection\",\"22%\",\"módulo 4\"],[\"Ensuring data protection\",\"23%\",\"módulo 5\"],[\"Managing operations\",\"19%\",\"módulo 6\"],[\"Supporting compliance requirements\",\"11%\",\"módulo 7\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O que as seções cobram\n\n- **Configuring access (25%)**: diretório, federação, contas de serviço, IAM e hierarquia de recursos.\n- **Securing communications and establishing boundary protection (22%)**: firewalls, borda da aplicação, VPC-SC e conectividade privada.\n- **Ensuring data protection (23%)**: classificação, criptografia em todas as camadas e workloads de IA.\n- **Managing operations (19%)**: pipeline, hardening, logs, detecção e resposta a incidentes.\n- **Supporting compliance requirements (11%)**: Assured Workloads, Access Approval e responsabilidade compartilhada.\n\nAcesso e proteção de dados somam 48%: quase metade da prova nas aulas de identidade e de dados. Compliance pesa menos, mas é a seção mais previsível, com cenários que repetem o vocabulário deste módulo."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Estratégia de estudo\n\n- **Simulados cronometrados**: ao menos dois completos, no mesmo relógio da prova, medindo ritmo e resistência, não só acerto.\n- **Caderno de erratas**: cada erro vira uma linha com a pergunta certa, qual restrição do enunciado passou despercebida e que serviços foram confundidos.\n- **Revisão dirigida pelo peso e pela errata**: os dois maiores domínios primeiro, o buraco apontado pelo simulado sempre em cima.\n- **Explicar em voz alta**: o conteúdo que você não justifica de memória ainda não está pronto para o exame."
                    },
                    {
                        "type": "text",
                        "value": "## 4. O dia da prova\n\nDuas horas para 50 a 60 questões dão cerca de **dois minutos por questão**. O plano de duas passadas:\n\n1. **Primeira passada**: resolva o que flui, marque na dúvida e avance.\n2. **Segunda passada**: volte nas marcadas com as alternativas já eliminadas.\n3. **Final**: nenhuma em branco; chute com eliminação é valor esperado positivo.\n\nNa múltipla seleção, julgue cada afirmativa isolada contra o enunciado. Em cenário de incidente, procure a ação que contém o dano primeiro. Em cenário de arquitetura, sublinhe as restrições antes de olhar as alternativas."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Depois da aprovação\n\nA certificação valida a base; a profundidade se constrói na direção que o seu trabalho pedir. Categorias naturais de continuação:\n\n- **Detecção e resposta**: automação de resposta com Security Command Center e funções do Cloud Run, investigação e forense em nuvem.\n- **Identidade**: federação madura, ABAC com tags e acesso privilegiado temporário em escala.\n- **Dados e cargas de IA**: proteção dos dados que alimentam modelos, isolamento da carga de inferência e governança de dado sensível.\n- **Outras certificações**: os exames associate e professional do portfólio do Google Cloud ampliam o recorte conforme o objetivo.\n\nEscolha pela demanda real do ambiente que você opera: o próximo passo que mais ensina é o que resolve um problema verdadeiro."
                    },
                    {
                        "type": "quote",
                        "value": "Você fechou a trilha com o que a prova cobra: decidir sob restrição, mapear requisito em controle e justificar cada peça do desenho. Confie no método no dia do exame."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da trilha\n\n- Identidade antes de papel, grupo antes de pessoa, credencial curta antes de chave.\n- O perímetro moderno é de identidade, rede e dado: VPC-SC, Cloud Armor e IAP nas camadas certas.\n- Criptografia em camadas com escolha consciente entre GMEK, CMEK, CSEK e EKM.\n- Operação é telemetria e método: logs centralizados, detecção contínua e conter antes de investigar.\n- Compliance é empacotar controle: Assured Workloads, Access Approval e responsabilidade compartilhada."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o formato do exame Professional Cloud Security Engineer?",
                        "difficulty": "facil",
                        "explanation": "A prova entrega 50 a 60 questões de múltipla escolha e múltipla seleção em 2 horas, com taxa de US$ 200 e sem pré-requisito formal. As demais contagens casam com outros exames do portfólio do Google Cloud.",
                        "options": [
                            {
                                "text": "2 horas, 50 a 60 questões, escolha e seleção",
                                "isCorrect": true
                            },
                            {
                                "text": "3 horas, 75 questões de múltipla escolha",
                                "isCorrect": false
                            },
                            {
                                "text": "2 horas, 100 questões de múltipla escolha",
                                "isCorrect": false
                            },
                            {
                                "text": "90 minutos, 40 questões de múltipla seleção",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual seção tem o maior peso na prova?",
                        "difficulty": "facil",
                        "explanation": "Configuring access lidera com 25%, seguida de Ensuring data protection com 23%. Os pesos oficiais do guia do exame guiam a alocação do tempo de estudo.",
                        "options": [
                            {
                                "text": "Configuring access, com 25%",
                                "isCorrect": true
                            },
                            {
                                "text": "Ensuring data protection, com 23%",
                                "isCorrect": false
                            },
                            {
                                "text": "Managing operations, com 19%",
                                "isCorrect": false
                            },
                            {
                                "text": "Supporting compliance requirements, com 11%",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a experiência recomendada oficialmente para o exame?",
                        "difficulty": "medio",
                        "explanation": "A recomendação oficial é 3 ou mais anos de experiência na indústria, incluindo mais de 1 ano desenhando e gerenciando soluções no Google Cloud. Não existir pré-requisito formal não é o mesmo que recomendação vazia.",
                        "options": [
                            {
                                "text": "3 anos ou mais, sendo 1 ou mais no Google Cloud",
                                "isCorrect": true
                            },
                            {
                                "text": "5 anos em segurança, com 2 em nuvem pública",
                                "isCorrect": false
                            },
                            {
                                "text": "Nenhuma, porque o exame não tem pré-requisito",
                                "isCorrect": false
                            },
                            {
                                "text": "1 ano de indústria e 6 meses com o console",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como tratar as afirmativas de uma questão de múltipla seleção na prova?",
                        "difficulty": "medio",
                        "explanation": "Na múltipla seleção, cada afirmativa se sustenta ou cai sozinha contra o enunciado; uma errada derruba a questão inteira. Tamanho da alternativa e familiaridade com o serviço citado não são critério de correção.",
                        "options": [
                            {
                                "text": "Julgar cada afirmativa isolada contra o enunciado",
                                "isCorrect": true
                            },
                            {
                                "text": "Marcar as duas que citam serviços conhecidos",
                                "isCorrect": false
                            },
                            {
                                "text": "Marcar só uma, porque duas anulam a questão",
                                "isCorrect": false
                            },
                            {
                                "text": "Escolher a alternativa mais longa e detalhada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Faltam três semanas com dez horas semanais. O simulado deu 70%, com erratas concentradas em acesso e proteção de dados e bom desempenho em compliance. Qual plano maximiza a aprovação?",
                        "difficulty": "dificil",
                        "explanation": "As erratas estão nas duas seções que somam 48% da prova, então o retorno das horas é máximo ali, com novo simulado para medir o avanço. Reler tudo dilui o tempo, aprofundar a menor seção ignora o buraco real e simulado sem revisão não fecha lacuna.",
                        "options": [
                            {
                                "text": "Dirigir as horas às erratas dos dois maiores pesos",
                                "isCorrect": true
                            },
                            {
                                "text": "Reler toda a documentação das cinco seções",
                                "isCorrect": false
                            },
                            {
                                "text": "Aprofundar compliance, a seção mais previsível",
                                "isCorrect": false
                            },
                            {
                                "text": "Fazer só mais simulados sem revisar conteúdo",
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
