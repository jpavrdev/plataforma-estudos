// Seed da trilha AWS Security Specialty. Idempotente e nao destrutivo: se a trilha ja tiver
// aulas, nao faz nada. Conteudo autorado no pipeline da campanha AWS 2026-12
// (modulos em ~/.cache/trilhas-tec, QC estrutural e de equilibrio aplicados).
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-trilha-aws-security.ts
import { db } from "../db.ts";
import { trails, modules, lessons, questions, questionOptions } from "../schema.ts";
import { eq } from "drizzle-orm";

const NOME = "AWS Security Specialty";
const LEVEL: "iniciante" | "intermediario" | "avancado" = "avancado";
const DESCRICAO = "Trilha para a certificação AWS Certified Security Specialty (SCS-C03): fundamentos e Well-Architected, IAM profundo com roles, Identity Center e Cognito, detecção com CloudTrail, GuardDuty e Security Hub, infraestrutura e borda com VPC, WAF e Network Firewall, proteção de dados com KMS e Secrets Manager, e resposta a incidentes com governança multi-account. Alinhada aos 6 domínios da prova vigente.";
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
        "titulo": "Módulo 1 - Fundamentos de segurança na nuvem",
        "aulas": [
            {
                "titulo": "Responsabilidade compartilhada",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Responsabilidade compartilhada\n\nA primeira pergunta de qualquer discussão de segurança na AWS é: essa camada é minha ou é da AWS? O modelo de responsabilidade compartilhada desenha essa fronteira, e a fronteira se move conforme a classe do serviço. O exame SCS-C03 cobra o desenho dessa linha em cenários de auditoria, patcheamento e incidente, e as opções erradas vivem exatamente na confusão entre os lados."
                    },
                    {
                        "type": "quote",
                        "value": "A frase que resume o modelo: segurança **DA** nuvem é da AWS, segurança **NA** nuvem é sua. A prova pergunta de quem é a tarefa variando o serviço: a resposta muda de EC2 pra RDS e de RDS pra Lambda."
                    },
                    {
                        "type": "text",
                        "value": "## 1. DA nuvem contra NA nuvem\n\nO modelo divide as tarefas em dois lados:\n\n- **Segurança DA nuvem**: a AWS protege a infraestrutura que roda os serviços. Datacenters, hardware, energia, rede física, o hipervisor que isola instâncias vizinhas e o software dos serviços gerenciados. Inclui os patches dessas camadas e o programa de conformidade que sustenta as certificações do serviço.\n- **Segurança NA nuvem**: você protege o que coloca e configura. Classificação e criptografia dos dados, identidades e permissões IAM, configuração de segurança de cada recurso, patch do sistema operacional guest em instâncias EC2 e os firewalls de SO e de aplicação que rodam nelas.\n\nO security group de uma instância e a política de um bucket são configurações suas: errar aí é responsabilidade sua, mesmo com toda a infraestrutura da AWS íntegra. A conta nunca é só da AWS ou só sua; ela é repartida pela linha que esta aula ensina a traçar."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Lado\",\"O que cobre\",\"Exemplos\"],[\"AWS, segurança DA nuvem\",\"datacenters, hardware, rede física, hipervisor e software dos serviços\",\"energia, resfriamento, isolamento de instâncias\"],[\"Cliente, segurança NA nuvem\",\"dados, identidades e configuração dos recursos que cria\",\"permissões IAM, security groups, patch do SO guest\"],[\"A linha se move\",\"a classe do serviço desloca a fronteira\",\"SO do EC2 é do cliente, SO do RDS é da AWS\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. A fronteira se move com a classe do serviço\n\nO modelo não é uma lista fixa: é um espectro.\n\n- **IaaS, como EC2**: você recebe infraestrutura bruta e controla do SO pra cima. A AWS entrega o hardware e o hipervisor; o resto é seu.\n- **Serviço gerenciado, como RDS**: a AWS assume o sistema operacional e o engine do banco, aplicando patches na janela de manutenção que você escolhe. Configuração de acesso, segurança lógica e dados continuam seus.\n- **Serverless, como Lambda**: o runtime e o SO nem aparecem pra você. Seu escopo vira código, variáveis de ambiente e a role da função.\n\nNa prova, quanto mais gerenciado o serviço, menos camadas sob sua responsabilidade. As opções erradas costumam atribuir à AWS uma tarefa que o modelo devolveu a você, como patchear o SO de um EC2 ou gerenciar as chaves do seu bucket."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Quem patchea o quê\n\nPatcheamento é o tema onde a fronteira mais aparece:\n\n- **EC2**: a AWS patchea o hipervisor. O SO guest, o middleware e a aplicação são seus. O AWS Systems Manager Patch Manager organiza e automatiza seu processo, mas é ferramenta sua: a responsabilidade não muda de dono.\n- **RDS**: a AWS patchea SO e engine na janela de manutenção. Seu papel é escolher a janela, planejar upgrades de versão maior do engine e cuidar de acessos e dados.\n- **Lambda**: a AWS mantém o SO e o runtime da função. Você mantém o código, as dependências que empacota e o que expõe em variáveis de ambiente.\n- **EKS**: o plano de controle é da AWS; os nodes são instâncias EC2 suas, com patcheamento seu.\n\nRepare no padrão: a AWS patchea o que ela gerencia por você; você patchea o que você controla. Nenhuma ferramenta de automação muda essa conta."
                    },
                    {
                        "type": "code",
                        "value": "```text\nCamada          EC2 (IaaS)   RDS (gerenciado)    Lambda (serverless)\nhardware        AWS          AWS                  AWS\nhipervisor      AWS          AWS                  AWS\nSO guest        cliente      AWS                  AWS\nengine/runtime  cliente      AWS (janela sua)     AWS\ncódigo          cliente      schema e SQL         cliente\nacesso e rede   cliente      cliente              cliente\ndados           cliente      cliente              cliente\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta clássica: quem aplica o patch do sistema operacional de um RDS? A AWS, na janela de manutenção que você define. No EC2 a resposta inverte, mesmo com Patch Manager rodando: a automação é sua, a responsabilidade também."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Herança de controles\n\nAo subir de IaaS pra serviços gerenciados, você herda controles da AWS: hardening do SO e do runtime que ela mantém, isolamento multi-tenant do hipervisor e as certificações que cobrem o serviço. Herdar controles reduz o escopo que você audita, documenta e patchea.\n\nO que você não herda é a responsabilidade pelos seus dados e acessos. Uma migração de EC2 pra Lambda tira o SO do seu inventário de risco, mas uma role com permissões largas continua sendo achado seu. O AWS Artifact entrega relatórios de conformidade e certificações da AWS pra sustentar a parte herdada na auditoria.\n\nEm resumo: herdar reduz escopo, não dissolve responsabilidade."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Como a prova pergunta\n\nPadrões repetidos de questão:\n\n- **Auditoria de responsabilidade**: o enunciado descreve uma tarefa, como patcheamento de SO, criptografia de disco ou gerenciamento de chave, e pergunta de quem é.\n- **Redução de escopo**: o time quer gerenciar menos camadas; a resposta move o workload pra serviço mais gerenciado.\n- **Incidente em serviço gerenciado**: algo deu errado no lado que você configura; a resposta aponta o controle seu que faltou, nunca a infraestrutura da AWS.\n- **Opção tentadora**: contatar a AWS pra patchear o SO do EC2. Sempre errada: esse trabalho é do cliente.\n\nQuando duas opções parecerem plausíveis, identifique a classe do serviço do enunciado e desenhe a pilha de camadas: a fronteira fica visível."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Segurança DA nuvem é da AWS; segurança NA nuvem é sua, sempre.\n- A fronteira se move com a classe do serviço: EC2, RDS e Lambda repartem a pilha de formas diferentes.\n- Quem patchea: SO guest do EC2 é seu; SO e engine do RDS são da AWS; runtime do Lambda é da AWS.\n- Serviços gerenciados fazem você herdar controles e reduzir escopo, sem transferir a responsabilidade por dados e acessos."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma instância EC2 roda com Amazon Linux e uma varredura de vulnerabilidade aponta o sistema operacional desatualizado. De quem é a responsabilidade pelo patcheamento do SO guest nessa instância?",
                        "difficulty": "facil",
                        "explanation": "No EC2, o SO guest é território do cliente: a AWS entrega o hipervisor patcheado e nada além disso. O Patch Manager pode automatizar o trabalho, mas a responsabilidade segue sendo do cliente. Nem janela de manutenção nem o provedor da AMI movem esse dever de lugar.",
                        "options": [
                            {
                                "text": "Da AWS, que patchea o SO de toda instância EC2",
                                "isCorrect": false
                            },
                            {
                                "text": "Do cliente, desde o boot até o descomissionamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Da AWS, mas somente dentro da janela de manutenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Do provedor da imagem de máquina usada na instância",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No modelo de responsabilidade compartilhada, qual tarefa permanece do cliente em qualquer classe de serviço, de IaaS a serverless?",
                        "difficulty": "facil",
                        "explanation": "IAM e acesso a dados são sempre do cliente, do EC2 ao Lambda. Datacenters, hipervisor e energia são infraestrutura da AWS, lado DA nuvem, em qualquer modelo. Nenhuma classe de serviço transfere a gestão de identidade pra AWS.",
                        "options": [
                            {
                                "text": "A proteção física dos datacenters e da rede",
                                "isCorrect": false
                            },
                            {
                                "text": "O patcheamento do hipervisor e do firmware",
                                "isCorrect": false
                            },
                            {
                                "text": "A gestão de identidades e do acesso aos dados",
                                "isCorrect": true
                            },
                            {
                                "text": "A disponibilidade de energia e de resfriamento",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer reduzir ao máximo o escopo de patcheamento de sistema operacional que administra, mantendo uma aplicação Java que atende requisições HTTP. Qual mudança transfere essa responsabilidade pra AWS?",
                        "difficulty": "medio",
                        "explanation": "Lambda é serverless: SO e runtime são mantidos pela AWS, e o time responde só por código, dependências e permissões. AMI gold, balanceador e Auto Scaling automatizam ou distribuem, mas o patcheamento do SO guest continua sendo do time. Só a troca de classe de serviço muda o dono da tarefa.",
                        "options": [
                            {
                                "text": "Empacotar a aplicação em função Lambda invocada por HTTP",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar uma AMI gold com patcheamento automatizado por pipeline",
                                "isCorrect": false
                            },
                            {
                                "text": "Colocar um Application Load Balancer na frente das instâncias",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter um Auto Scaling group com replacement periódico de nodes",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Em um banco de dados Amazon RDS, qual das tarefas segue sob responsabilidade do cliente?",
                        "difficulty": "medio",
                        "explanation": "No RDS, acesso lógico e rede são do cliente: security groups, usuários do banco e os próprios dados. Patch de engine, sistema operacional e hardware são da AWS. A janela de manutenção você escolhe, mas quem aplica o patch nela é o serviço.",
                        "options": [
                            {
                                "text": "Aplicar os patches do engine na janela de manutenção",
                                "isCorrect": false
                            },
                            {
                                "text": "Provisionar, reparar e substituir o hardware da instância",
                                "isCorrect": false
                            },
                            {
                                "text": "Definir security groups e o acesso dos usuários ao banco",
                                "isCorrect": true
                            },
                            {
                                "text": "Manter atualizado o sistema operacional do servidor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um cluster de mensageria self-managed em EC2 foi migrado para o Amazon MQ. Na próxima auditoria de conformidade, o que muda no mapa de responsabilidades do time?",
                        "difficulty": "dificil",
                        "explanation": "Serviço gerenciado move SO e broker pra lista da AWS, reduzindo o escopo auditado pelo time. O que não muda de dono: dados trafegados, credenciais dos aplicativos e permissões de acesso. A opção de divisão meio a meio ignora que a fronteira desliza conforme a classe do serviço.",
                        "options": [
                            {
                                "text": "O time herda da AWS o SO e o broker; dados e permissões seguem do time",
                                "isCorrect": true
                            },
                            {
                                "text": "Nada muda, pois em todo serviço AWS a responsabilidade é dividida meio a meio",
                                "isCorrect": false
                            },
                            {
                                "text": "A AWS passa a responder também pelas credenciais configuradas nos aplicativos",
                                "isCorrect": false
                            },
                            {
                                "text": "O time passa a aplicar patches do broker em janelas que agendar no console",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Conta root, usuários, grupos e MFA",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Conta root, usuários, grupos e MFA\n\nToda conta AWS nasce com uma identidade que pode tudo: o usuário root da conta. O primeiro trabalho de segurança de qualquer workload é tirar essa identidade do caminho do dia a dia e organizar quem precisa de qual acesso. Esta aula cobre a higiene da root, o papel de usuários, grupos e roles, e o MFA que amarra tudo."
                    },
                    {
                        "type": "quote",
                        "value": "A prova trata credencial da root em uso cotidiano como achado de risco alto. A resposta correta quase sempre é: root trancada com MFA, sem access keys, e trabalho diário em identidades de menor privilégio."
                    },
                    {
                        "type": "text",
                        "value": "## 1. A conta root: poder máximo, uso mínimo\n\nO usuário root da conta nasce com a criação dela e tem acesso irrevogável a tudo dentro da conta. Por desenho, ele não pode ter permissões limitadas por políticas IAM comuns.\n\nTarefas que de fato exigem a root são raras e pontuais: recuperar permissões administrativas perdidas, encerrar a conta, algumas configurações de suporte e de impostos. Todo o resto, e em especial automação e aplicações, deve rodar com identidades específicas.\n\nAs três regras de ouro:\n\n1. **MFA na root**, de preferência hardware ou passkey, guardada por quem responde pela conta.\n2. **Sem access keys de root**. Se existirem, remova; chave de root vazada é comprometimento total da conta.\n3. **Uso excepcional e auditado**. Cada login de root deveria gerar pergunta, não rotina.\n\nEm organizações com AWS Organizations, o mesmo raciocínio vale pra conta de management: ela administra a organização e não roda workload."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Usuários pra pessoas, roles pra workloads\n\n- **Usuário IAM** representa uma pessoa ou um caso raro que exija credencial de longa duração. Pode ter senha pro console e access keys pra API.\n- **Role IAM** é a identidade dos workloads: não tem senha nem chave fixa, assume credenciais temporárias via STS. Instância EC2 assume role pelo instance profile; função Lambda recebe a role na configuração; acesso entre contas também se faz com role.\n\nO erro clássico que a prova pune: gravar access key de usuário no código ou em arquivo de configuração da aplicação. A resposta certa é sempre role com credenciais temporárias, mesmo que o usuário seja dedicado ao aplicativo.\n\nCom IAM Identity Center e federação, o quadro melhora ainda mais: pessoas entram com identidade corporativa e nem precisam de usuário IAM local. O tema ganha aula própria no módulo 2."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Identidade\",\"Quando usar\",\"Credencial típica\"],[\"Usuário root\",\"tarefas que exigem root, com MFA\",\"senha com MFA, sem access keys\"],[\"Usuário IAM\",\"pessoa ou caso raro de chave longa\",\"senha de console ou access key\"],[\"Grupo IAM\",\"agrupar pessoas de mesma função\",\"não autentica, só carrega políticas\"],[\"Role IAM\",\"workload AWS e acesso temporário\",\"credenciais temporárias via STS\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Grupos: a política mora no grupo\n\nUm grupo IAM junta usuários e recebe políticas anexadas; o usuário herda as permissões do grupo. Autenticar, quem faz é o usuário: grupo não tem credencial.\n\nGerenciar por grupo reduz drift: cinco analistas com a mesma necessidade recebem a mesma política, numa única anexação. Políticas inline espalhadas usuário a usuário divergem com o tempo e viram o pesadelo de auditoria que a questão da prova descreve.\n\nPadrão recomendado: grupo por função, como analistas de segurança, operadores e desenvolvedores, com política gerenciada anexada ao grupo, e exceções justificadas em role dedicada."
                    },
                    {
                        "type": "text",
                        "value": "## 4. MFA na prática: fatores e forças\n\nMFA exige um segundo fator além da senha, e os tipos têm forças diferentes:\n\n- **TOTP virtual**: app autenticador gera código de seis dígitos a partir de um segredo compartilhado. Popular, mas o código é uma segunda senha: pode ser pedido por site falso e retransmitido em tempo real.\n- **Chave FIDO2 e passkeys**: autenticação por desafio vinculado ao domínio do serviço. O fator simplesmente não funciona num phishing de outro domínio, o que a torna resistente a esse ataque.\n- **Token TOTP de hardware**: mesmo algoritmo do app, em dispositivo físico dedicado.\n\nPra contas administrativas e pra root, prefira FIDO2 ou passkey. A prova pergunta por MFA resistente a phishing: a resposta aponta FIDO2 ou passkey, não TOTP."
                    },
                    {
                        "type": "quote",
                        "value": "Achado recorrente em questão e em auditoria real: access key ativa na root. Não existe justificativa operacional. Ação imediata: desabilitar a chave, revisar o uso histórico no CloudTrail e trancar a root com MFA forte."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# A saúde da conta em poucos comandos:\naws iam get-account-summary\n# campos de olho: AccountMFAEnabled e AccountAccessKeysPresent\n\naws iam get-credential-report --query Content --output text \\\n  | base64 --decode > credenciais.csv\n# relatório por usuário: idades de senha e chave, MFA ativo, último uso\n\naws iam list-virtual-mfa-devices\n# dispositivos MFA existentes e quem usa cada um\n\n# o que um usuário carrega de políticas:\naws iam list-attached-user-policies --user-name ana.souza\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. O checklist da conta nova\n\nA sequência que a prova espera pra uma conta recém-criada:\n\n1. Ativar MFA na root, com hardware ou passkey.\n2. Remover access keys da root, se houver, e investigar o uso no CloudTrail.\n3. Criar usuário administrador do dia a dia, com MFA próprio, e deixar a root guardada.\n4. Migrar workloads pra contas dedicadas quando houver organização; a conta inicial administra.\n5. Ligar CloudTrail, como trilha da organização se já houver org, e AWS Config; detecção é assunto do módulo 3.\n\nContas com IAM Identity Center também seguem a lista: root trancada e administradores federados."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Root tem poder irrevogável: MFA forte, zero access keys, uso excepcional e auditado.\n- Pessoas usam usuários, de preferência federados; workloads usam roles com credenciais temporárias.\n- Política se anexa em grupo por função, não em cópias inline por usuário.\n- MFA resistente a phishing é FIDO2 ou passkey; TOTP é melhor que nada, mas é phishable.\n- O credential report e o account summary contam a história de higiene da conta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Na auditoria inicial de uma conta, o analista encontra uma access key ativa na root, criada no primeiro dia e nunca rotacionada. Como classificar o achado e agir?",
                        "difficulty": "facil",
                        "explanation": "Chave ativa na root expõe a conta inteira, sem limite de política por cima: é achado de risco alto. A resposta é desabilitar a chave, revisar o uso no CloudTrail e ativar MFA forte na root. Rotacionar mantém o problema; a remoção sempre foi possível.",
                        "options": [
                            {
                                "text": "Risco alto: desabilitar a chave e trancar a root com MFA",
                                "isCorrect": true
                            },
                            {
                                "text": "Risco baixo: a chave da root só funciona no console web",
                                "isCorrect": false
                            },
                            {
                                "text": "Risco médio: rotacionar a chave a cada 90 dias e seguir",
                                "isCorrect": false
                            },
                            {
                                "text": "Aceitável: chaves da root não podem ser removidas depois",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma aplicação roda em instâncias EC2 e precisa ler objetos de um bucket S3. Qual forma de conceder esse acesso está correta?",
                        "difficulty": "facil",
                        "explanation": "Workload em EC2 usa role com instance profile: credenciais temporárias, rotação automática e nada gravado no código. Chave fixa de usuário é o antipadrão clássico, mesmo em variável de ambiente; chave de root é comprometimento total. Grupo não autentica aplicação.",
                        "options": [
                            {
                                "text": "Role IAM assumida pela instância via instance profile",
                                "isCorrect": true
                            },
                            {
                                "text": "Usuário IAM com access key dentro do código da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Access key da root lida de variável de ambiente protegida",
                                "isCorrect": false
                            },
                            {
                                "text": "Grupo IAM com AmazonS3FullAccess e o app cadastrado como dono",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer proteger credenciais administrativas contra phishing de página falsa do console. Qual fator de MFA atende ao requisito?",
                        "difficulty": "medio",
                        "explanation": "FIDO2 e passkeys vinculam o desafio ao domínio legítimo: a credencial não funciona no domínio do phishing. TOTP é segredo compartilhado, e o código pode ser capturado e retransmitido por página falsa. E-mail é fator fraco e senha longa não é MFA.",
                        "options": [
                            {
                                "text": "Passkey FIDO2 armazenada em chave de segurança física",
                                "isCorrect": true
                            },
                            {
                                "text": "TOTP de seis dígitos gerado no aplicativo autenticador do celular",
                                "isCorrect": false
                            },
                            {
                                "text": "Senha longa com rotação trimestral e auditoria de uso",
                                "isCorrect": false
                            },
                            {
                                "text": "Código de verificação enviado por e-mail no momento do login",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Cinco analistas precisam das mesmas permissões de leitura de logs. Hoje cada usuário carrega uma política inline própria e as cópias já divergem. Qual prática corrige o drift e centraliza a manutenção?",
                        "difficulty": "medio",
                        "explanation": "Uma política gerenciada anexada ao grupo aplica a mesma permissão aos cinco, com versionamento e um único ponto de manutenção. Inline por usuário é justamente a fonte do drift. AdministratorAccess viola least privilege de cara, e grupo por analista multiplica o problema.",
                        "options": [
                            {
                                "text": "Anexar uma política gerenciada ao grupo dos analistas",
                                "isCorrect": true
                            },
                            {
                                "text": "Revisar manualmente cada política inline a cada trimestre",
                                "isCorrect": false
                            },
                            {
                                "text": "Entregar AdministratorAccess a todos e simplificar a gestão",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um grupo novo por analista com sua política inline",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O credential report mostra access key de um usuário desligado há oito meses com last used há dois dias, em chamadas vindas de um IP desconhecido. Qual sequência de resposta está correta?",
                        "difficulty": "dificil",
                        "explanation": "Uso de credencial de desligado indica chave vazada ou conta órfã: contenção primeiro, com desativação imediata da chave. Depois investiga-se o histórico no CloudTrail para escopo do incidente e rotacionam-se os segredos que a chave alcançava. Esperar explicação deixa o atacante com acesso ativo.",
                        "options": [
                            {
                                "text": "Desativar a chave na hora, investigar no CloudTrail e rotacionar o que ela tocava",
                                "isCorrect": true
                            },
                            {
                                "text": "Notificar o ex-funcionário e aguardar explicação antes de qualquer mudança técnica",
                                "isCorrect": false
                            },
                            {
                                "text": "Emitir uma chave nova pro mesmo usuário e divulgar no canal interno do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover o usuário pra um grupo sem políticas mantendo a chave ligada pra auditoria",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Políticas IAM por dentro",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Políticas IAM por dentro\n\nPolítica IAM é a unidade de autorização da AWS: um documento JSON que diz quem pode fazer o quê, em qual recurso e sob quais condições. A prova SCS-C03 mostra o documento e pergunta o efeito, ou monta o conflito entre políticas e cobra a decisão. Esta aula abre o documento peça a peça e monta a lógica de avaliação que fecha a questão."
                    },
                    {
                        "type": "quote",
                        "value": "Três fatos resolvem metade das questões de política: sem Allow explícito o acesso começa negado, Deny explícito em qualquer camada vence tudo, e SCP define teto, não concessão."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Anatomia da política\n\nTodo documento tem a mesma espinha:\n\n- **Version**: versão da linguagem de política; use `2012-10-17`, a atual, que traz variáveis de política e operadores novos.\n- **Statement**: a lista de declarações; cada uma é um par de efeito com escopo.\n- **Effect**: `Allow` ou `Deny`. Só isso.\n- **Action** (ou **NotAction**): as ações de API, como `s3:GetObject`; curingas como `s3:*` valem.\n- **Resource** (ou **NotResource**): o ARN do alvo. Em política anexada a uma identidade, aponta o recurso que a ação pode atingir.\n- **Condition**: condições extras, como IP de origem, presença de MFA ou tag do recurso.\n- **Sid**: nome opcional do statement, só pra leitura humana.\n\nUm mesmo documento pode misturar statements de Allow e de Deny; a avaliação leva todos em conta.\n\nNo exemplo a seguir, o Allow vale só para os dois ARNs listados e exige IP da faixa corporativa: fora da condição, a política simplesmente não concede nada."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"LeituraDoBucketFinanceiroSomenteDaRedeCorp\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:ListBucket\", \"s3:GetObject\"],\n      \"Resource\": [\n        \"arn:aws:s3:::financeiro-relatorios\",\n        \"arn:aws:s3:::financeiro-relatorios/*\"\n      ],\n      \"Condition\": {\n        \"IpAddress\": { \"aws:SourceIp\": \"203.0.113.0/24\" }\n      }\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Identity-based contra resource-based\n\n- **Identity-based** anexa em usuário, grupo ou role e diz o que esse principal pode fazer. É o tipo do dia a dia.\n- **Resource-based** anexa no recurso, como a bucket policy do S3 ou a trust policy de uma role, e cita a principal que recebe o acesso. É o tipo que resolve acesso entre contas sem replicar políticas em cada identidade.\n\nA diferença prática que a prova cobra: na mesma conta, um Allow explícito na bucket policy basta pra conceder o acesso, mesmo sem política na identidade. Entre contas, os lados precisam se encontrar: Allow no resource-based do lado do recurso, Allow na identidade do lado de quem acessa, e nenhum Deny em lugar nenhum."
                    },
                    {
                        "type": "text",
                        "value": "## 3. A lógica de avaliação\n\nO pedido de API chega e o IAM decide em camadas. Simplificando o suficiente pra prova:\n\n1. **Deny explícito em qualquer ponto?** SCP, resource-based, identity-based, boundary ou sessão: um `\"Effect\": \"Deny\"` em qualquer uma dessas camadas encerra o pedido como negado.\n2. **Existe Allow?** Sem nenhum Allow aplicável, o pedido é negado por padrão, o **deny implícito**. Todo acesso começa fechado.\n3. **O Allow cabe nos tetos?** O Allow efetivo ainda precisa existir dentro da SCP da organização e da permission boundary, se houver, e dentro dos limites da sessão temporária, quando for o caso.\n\nDuas consequências que viram questão:\n\n- Allow numa política e Deny em outra do mesmo conjunto: **negado**, sem ordem de anexação importar.\n- SCP que permite tudo não concede nada: ela só abre o teto que as outras políticas vão preencher."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo de política\",\"Onde anexa\",\"Papel na avaliação\"],[\"Identity-based\",\"usuário, grupo ou role\",\"concede ou nega ao dono da política\"],[\"Resource-based\",\"recurso, como bucket do S3\",\"concede à principal citada no recurso\"],[\"Permission boundary\",\"usuário ou role\",\"teto do que as outras políticas podem conceder\"],[\"Session policy\",\"sessão temporária via STS\",\"limita só a sessão criada\"],[\"SCP\",\"OU ou conta na organização\",\"teto máximo dentro da organização\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Managed contra inline\n\n- **AWS managed**: mantidas pela AWS, como `AmazonS3ReadOnlyAccess`. Prontas, mas genéricas: quase sempre mais largas que o necessário.\n- **Customer managed**: suas, com nome, ARN e versionamento. Reutilizáveis entre identidades e contas, e o veículo padrão de least privilege.\n- **Inline**: embutida numa única identidade, um pra um. Serve pra garantir que a permissão morre junto com a identidade; fora isso, é passivo de drift.\n\nA prova prefere customer managed pra qualquer conjunto de identidades: mesma política, mesma versão, um ponto de correção."
                    },
                    {
                        "type": "quote",
                        "value": "Least privilege se constrói fechado: negue por padrão e abra ação a ação conforme o uso real que o CloudTrail registra. O IAM Access Analyzer gera políticas nesse formato a partir do histórico de acesso; o módulo 2 retoma a ferramenta."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# O que uma identidade carrega:\naws iam list-attached-user-policies --user-name ana.souza\naws iam list-groups-for-user --user-name ana.souza\naws iam list-user-policies --user-name ana.souza   # as inline, se houver\n\n# O documento real de uma política gerenciada:\naws iam get-policy-version \\\n  --policy-arn arn:aws:iam::123456789012:policy/LeituraFinanceiro \\\n  --version-id v2\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Padrões de prova\n\n- Mostra o JSON e pergunta o efeito: leia Effect, Action, Resource e Condition, nessa ordem.\n- Allow contra Deny: Deny vence, de onde vier.\n- Acesso entre contas: bucket policy de um lado, política de identidade do outro, sem Deny no caminho.\n- Least privilege entre opções: vence a que fecha ação e recurso, com Condition quando o cenário pede.\n- Teto contra concessão: SCP e boundary não concedem; apenas limitam o que pode ser concedido."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Documento: Version, Statement com Effect, Action, Resource, Condition e Sid opcional.\n- Identity-based concede a quem anexa; resource-based concede a quem é citado.\n- Padrão é negar; Allow precisa existir; Deny explícito vence tudo em qualquer camada.\n- Customer managed é o veículo de least privilege; inline fica pra exceção de ciclo de vida."
                    }
                ],
                "questions": [
                    {
                        "statement": "Em uma política identity-based de Allow, o que o elemento `Resource` especifica?",
                        "difficulty": "facil",
                        "explanation": "Resource aponta o alvo da ação, quase sempre um ARN. Quem recebe a permissão é o dono da política, no caso identity-based, ou a principal citada, no resource-based. Política não tem escopo de região: ela segue a identidade.",
                        "options": [
                            {
                                "text": "O ARN do recurso que a ação pode atingir",
                                "isCorrect": true
                            },
                            {
                                "text": "A lista de identidades que recebem a permissão",
                                "isCorrect": false
                            },
                            {
                                "text": "O ARN da própria política dentro da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "A região da AWS onde a política entra em vigor",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um usuário tem `s3:GetObject` permitido por política anexada ao grupo e a mesma ação com Effect Deny numa política anexada ao próprio usuário. O que acontece na chamada?",
                        "difficulty": "facil",
                        "explanation": "Na avaliação do IAM, Deny explícito em qualquer camada encerra o pedido como negado, sem empate nem ordem de anexação. O Allow de grupo não supera o Deny de usuário. A data de criação das políticas não entra na decisão.",
                        "options": [
                            {
                                "text": "Negada, pois o Deny explícito vence qualquer Allow",
                                "isCorrect": true
                            },
                            {
                                "text": "Permitida, pois a política de grupo tem precedência hierárquica",
                                "isCorrect": false
                            },
                            {
                                "text": "Permitida, pois o Allow mais recente em data tem prioridade",
                                "isCorrect": false
                            },
                            {
                                "text": "Negada apenas se o Deny vier numa política resource-based",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a diferença essencial de uma política resource-based, como a bucket policy do S3?",
                        "difficulty": "medio",
                        "explanation": "Resource-based vive presa ao recurso e concede à principal nomeada no documento: é assim que uma bucket policy abre acesso a outra conta. Anexar em usuário é identity-based; teto de OU é SCP; limitar sessão temporária é session policy.",
                        "options": [
                            {
                                "text": "Anexa no recurso e cita a principal que recebe o acesso",
                                "isCorrect": true
                            },
                            {
                                "text": "Anexa no usuário e lista os recursos que ele pode tocar",
                                "isCorrect": false
                            },
                            {
                                "text": "Anexa na OU e define o teto de permissões da conta toda",
                                "isCorrect": false
                            },
                            {
                                "text": "Anexa na sessão STS e expira junto com as credenciais dela",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que o exame prefere políticas customer managed a políticas inline na maioria dos cenários de equipe?",
                        "difficulty": "medio",
                        "explanation": "Customer managed tem nome, ARN e histórico de versões: um ponto de correção pra muitas identidades e contas. Inline é um-para-um e vira drift. As duas falam a mesma linguagem de política; a diferença é gestão, não poder expressivo.",
                        "options": [
                            {
                                "text": "São versionáveis, reutilizáveis e referenciáveis por ARN",
                                "isCorrect": true
                            },
                            {
                                "text": "Valem em qualquer região sem precisar de réplica na conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Habilitam Condition e variáveis que o inline não suporta",
                                "isCorrect": false
                            },
                            {
                                "text": "Somem automaticamente quando o usuário é removido da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A política anexada ao usuário concede `s3:GetObject` em `arn:aws:s3:::financeiro-relatorios/*` com `\"Condition\": {\"IpAddress\": {\"aws:SourceIp\": \"203.0.113.0/24\"}}`. O usuário chama a API de um IP fora dessa faixa. Qual o resultado?",
                        "difficulty": "dificil",
                        "explanation": "Condition delimita quando o Allow vale: fora da faixa de IP, o statement simplesmente não concede. Sem Allow aplicável sobra o deny implícito, e a chamada falha com Access Denied. IpAddress funciona em qualquer tipo de política, e Condition nunca é decorativa.",
                        "options": [
                            {
                                "text": "Negada: sem a condição satisfeita o Allow não se aplica, e o padrão é negar",
                                "isCorrect": true
                            },
                            {
                                "text": "Permitida: a Condition apenas registra a origem do acesso no log do CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "Negada: o operador IpAddress só funciona em políticas resource-based",
                                "isCorrect": false
                            },
                            {
                                "text": "Permitida: o Allow do GetObject prevalece porque a Condition é opcional",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "AWS Organizations e SCPs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# AWS Organizations e SCPs\n\nUma conta sozinha escala mal: times misturados, permissões gigantes, um erro de configuração derrubando tudo. A AWS Organizations junta contas numa hierarquia com governança central e cobrança única, e as Service Control Policies transformam essa estrutura em guardrails. O exame cobra o desenho multi-account e, principalmente, o que uma SCP faz e deixa de fazer."
                    },
                    {
                        "type": "quote",
                        "value": "A frase que decide questões: **SCP não concede permissão; define o teto máximo disponível**. Dentro do teto, quem concede continua sendo a política de identidade e a de recurso."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Contas como fronteira de segurança\n\nA conta AWS é a fronteira de isolamento mais forte disponível: credenciais, cotas e políticas de uma conta não vazam pra outra por engano. Um workload crítico em conta própria reduz o raio de explosão de uma credencial comprometida ou de um erro de IAM.\n\nO desenho comum separa por ambiente, como produção e não-produção, e por função, como workloads, segurança, rede e logs. Com Organizations, todas as contas seguem conectadas à mesma governança e à mesma fatura, sem perder o isolamento."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Anatomia: root da organização, OUs e contas\n\n- **Root da organização**: o contêiner de topo da hierarquia, que engloba tudo. Não confundir com o usuário root da conta: nomes iguais, animais diferentes.\n- **OUs (organizational units)**: agrupamentos de contas que podem aninhar outras OUs. É onde as políticas se aplicam por camada.\n- **Conta de management**: a conta que cria a organização, paga a fatura e administra os serviços delegáveis. Por definição, não é afetada por SCPs.\n- **Contas membro**: as convidadas à organização, que herdam tudo o que o caminho até elas carregar.\n\nA organização também pode habilitar trusted access pra serviços como CloudTrail, Config e GuardDuty operarem em todas as contas de uma vez; o tema volta nos módulos de detecção e resposta."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Elemento\",\"O que é\",\"Nota de prova\"],[\"Root da organização\",\"contêiner de topo da hierarquia\",\"não é o usuário root da conta\"],[\"OU\",\"agrupamento de contas\",\"políticas se aplicam por camada\"],[\"Conta de management\",\"cria, paga e administra a org\",\"imune a SCPs; workload não roda nela\"],[\"Conta membro\",\"convidada à organização\",\"herda os guardrails do caminho\"],[\"FullAWSAccess\",\"SCP padrão anexada a tudo\",\"teto inicial; remover com cuidado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. SCPs: o teto de permissões disponíveis\n\nUma SCP é uma política de organização com a mesma cara JSON do IAM, anexada a OUs e contas. O que ela faz é recortar o espaço de permissões:\n\n- Ela **limita** o máximo que qualquer usuário ou role da conta pode alcançar.\n- Ela **não concede** nada: dentro do teto, o acesso ainda precisa de Allow em política de identidade ou de recurso.\n- Por padrão, a política `FullAWSAccess` vem anexada à root, às OUs e às contas: o teto inicial é tudo. Negar seletivamente dentro dele é o uso mais comum.\n\nRemover `FullAWSAccess` sem colocar outra SCP que permita o necessário congela as contas dali pra baixo: nada passa, porque sobra deny implícito em tudo. Guardrail se constrói negando o que é proibido, não deixando o conjunto de permissões vazio."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Herança: a interseção do caminho\n\nAs SCPs que alcançam uma conta são todas as anexadas no caminho da root até ela: a root da organização, cada OU pai e a própria conta. O efeito é a **interseção**: cada SCP do caminho corta um pedaço do espaço, e o que sobra é o teto final.\n\nUm Allow numa SCP de OU não reabre o que uma SCP mais acima negou; interseção só estreita. Por isso o guardrail comum nega ações perigosas na root da organização e vale pra todas as contas, inclusive as futuras: bloquear `organizations:LeaveOrganization` é o exemplo clássico, impedindo que uma conta saia da governança por decisão própria."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha dupla: SCPs não afetam nenhum principal da conta de management, nem o root dela. O contorno correto não é engenharia de política, é disciplina: a management account só administra a organização, e workload roda em conta membro."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Cobrança consolidada e governança central\n\nO consolidated billing da organização emite uma fatura única e agrega o consumo das contas, com Reserved Instances e Savings Plans compartilhados entre elas na configuração padrão.\n\nAlém da fatura, a organização centraliza o que o exame chama de governança: SCPs como guardrails de conta, serviços de segurança em modo organização, como a trilha única do CloudTrail e o GuardDuty com administração delegada, e tags padrão pra custos e donos. A aula 3 do módulo 6 monta esse desenho completo com Control Tower."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# O mapa da organização em comandos:\naws organizations describe-organization\naws organizations list-accounts --output table\n\n# OUs diretas da root da organização:\naws organizations list-organizational-units-for-parent --parent-id r-xxxx\n\n# SCPs que alcançam uma conta, somando o caminho todo:\naws organizations list-policies-for-target \\\n  --target-id 111122223333 --filter SERVICE_CONTROL_POLICY\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Padrões de prova\n\n- SCP nega `rds:*` e o usuário tem AdministratorAccess: a criação do banco falha, porque a concessão precisa caber no teto.\n- Guardrail pra toda a organização: SCP anexada à root, negando o proibido.\n- Recurso crítico isolado: conta própria dentro da organização.\n- Ação que a SCP não alcança: qualquer coisa executada na conta de management.\n- Fatura e benefícios agregados: consolidated billing com compromissos compartilhados."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Conta é fronteira: workload crítico em conta própria reduz raio de explosão.\n- SCP define máximo disponível, nunca concede; quem concede é o IAM do dia a dia.\n- O efeito em cada conta é a interseção de todas as SCPs do caminho até ela.\n- Management account é imune a SCPs: administra a organização e nada além disso.\n- Consolidated billing: uma fatura e benefícios de compromisso compartilhados."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual frase descreve corretamente o papel de uma Service Control Policy numa organização?",
                        "difficulty": "facil",
                        "explanation": "SCP recorta o espaço de permissões disponível: é guardrail de teto. Dentro dele, o acesso continua dependendo de Allow em política de identidade ou de recurso. Ela não concede nem substitui políticas, e exigir criptografia se faz com outros controles.",
                        "options": [
                            {
                                "text": "Define o teto de permissões, sem conceder acesso por si",
                                "isCorrect": true
                            },
                            {
                                "text": "Concede permissão administrativa às contas da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Substitui as políticas identity-based anexadas aos usuários",
                                "isCorrect": false
                            },
                            {
                                "text": "Exige criptografia obrigatória nos recursos de cada conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual benefício direto traz rodar o workload crítico em uma conta membro dedicada da organização?",
                        "difficulty": "facil",
                        "explanation": "A conta é a fronteira mais forte: política errada ou chave comprometida naquela conta não alcança as outras. Faturas não dão desconto automático por conta de workload, e CloudTrail existe em qualquer conta, dedicada ou não.",
                        "options": [
                            {
                                "text": "Isolamento do raio de explosão de erros e credenciais",
                                "isCorrect": true
                            },
                            {
                                "text": "Desconto automático de fatura aplicado às contas de workload",
                                "isCorrect": false
                            },
                            {
                                "text": "Créditos do plano gratuito renovados a cada conta criada",
                                "isCorrect": false
                            },
                            {
                                "text": "Trilha do CloudTrail exclusiva e imutável da conta nova",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um usuário numa conta membro tem a política gerenciada AdministratorAccess anexada. A SCP aplicada no caminho da conta nega `rds:CreateDBInstance`. O que acontece quando ele tenta criar um banco RDS?",
                        "difficulty": "medio",
                        "explanation": "A concessão de AdministratorAccess precisa caber no teto definido pelas SCPs do caminho; o Deny da SCP remove rds:CreateDBInstance do espaço disponível. SCP não se anexa a usuário e billing consolidado não imuniza conta membro. A chamada volta negada.",
                        "options": [
                            {
                                "text": "Falha: a SCP corta a permissão mesmo com AdministratorAccess",
                                "isCorrect": true
                            },
                            {
                                "text": "Passa, pois AdministratorAccess dentro da conta supera qualquer SCP da org",
                                "isCorrect": false
                            },
                            {
                                "text": "Falha apenas quando a SCP está anexada direto ao usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Passa, pois SCPs não afetam contas com billing consolidado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A segurança quer um guardrail que valha pra todas as contas da organização, inclusive as criadas depois. Onde anexar a SCP?",
                        "difficulty": "medio",
                        "explanation": "Tudo na hierarquia descende da root da organização: SCP anexada ali alcança OUs, contas atuais e futuras. Replicar por OU ou conta depende de disciplina e falha na primeira conta esquecida. A management account não recebe SCP de jeito nenhum.",
                        "options": [
                            {
                                "text": "Na root da organização, que engloba todas as OUs",
                                "isCorrect": true
                            },
                            {
                                "text": "Na conta de management, que paga por todas as demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Em cada OU de produção, replicando em contas novas",
                                "isCorrect": false
                            },
                            {
                                "text": "Em cada conta membro, via política gerenciada da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A equipe anexou na root da organização uma SCP negando `cloudtrail:StopLogging`, mas percebe que a conta de management continua podendo parar a trilha. Qual explicação e contorno corretos?",
                        "difficulty": "dificil",
                        "explanation": "Por definição, nenhum principal da conta de management é afetado por SCPs, nem o root da conta. O contorno é disciplina de arquitetura: a management administra a organização e não roda workload; o que roda nela não tem guardrail de SCP. Anexar SCP direto nela não é possível.",
                        "options": [
                            {
                                "text": "SCPs não afetam a management; deixe-a só pra administrar a org",
                                "isCorrect": true
                            },
                            {
                                "text": "Só SCP com Condition em aws:PrincipalArn afeta a conta de management",
                                "isCorrect": false
                            },
                            {
                                "text": "A SCP precisa ser anexada direto na conta de management pra valer",
                                "isCorrect": false
                            },
                            {
                                "text": "A SCP exige trusted access do CloudTrail pra valer na organização",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Well-Architected: o pilar de segurança",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Well-Architected: o pilar de segurança\n\nO AWS Well-Architected Framework é o vocabulário com que a AWS traduz boas práticas em perguntas de revisão. O pilar de segurança organiza tudo o que esta trilha ensina em áreas de foco e princípios de design, e o exame usa esse mapa pra perguntar onde mora cada decisão. Esta aula fecha o módulo amarrando os conceitos das quatro anteriores ao framework."
                    },
                    {
                        "type": "quote",
                        "value": "A prova trata segurança como **processo contínuo**, não projeto: revisões periódicas, preparação pra resposta e automação em escala. Um pentest feito no ano passado nunca é a resposta certa."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O Framework e os pilares\n\nO Framework descreve seis pilares: excelência operacional, segurança, confiabilidade, eficiência de performance, otimização de custos e sustentabilidade. Uma workload é bem arquitetada quando equilibra os seis conforme o negócio, com trade-offs explícitos.\n\nO pilar de segurança tem papel estruturante: identidade, detecção e proteção de dados atravessam os outros pilares. O **AWS Well-Architected Tool**, disponível no console e sem custo, aplica o questionário à workload e devolve riscos por pilar com links de melhoria; revisar com ele de tempos em tempos é a prática que o exame recomenda."
                    },
                    {
                        "type": "text",
                        "value": "## 2. As áreas de foco do pilar\n\nO pilar se decompõe em áreas, e saber nomeá-las resolve questões de mapeamento:\n\n- **Security foundations**: as bases de conta e organização: MFA na root, contas bem separadas, governança do ambiente.\n- **Identity and access management**: quem pode fazer o quê, com qual credencial e por quanto tempo.\n- **Detection**: identificar eventos suspeitos e mudanças inesperadas, com log e alerta.\n- **Infrastructure protection**: proteger rede, borda e compute: VPC, security groups, WAF, Shield.\n- **Data protection**: classificar e proteger dados em repouso e em trânsito: KMS, Macie, Secrets Manager.\n- **Incident response**: se preparar, ensaiar e executar a resposta a incidentes.\n- **Application security**: segurança no código e no pipeline que entrega a aplicação.\n\nNote a simetria com os domínios da prova SCS-C03: Foundations and Governance, IAM, Detection, Infrastructure Security, Data Protection e Incident Response. O framework é a espinha do exame."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Área de foco\",\"Pergunta que responde\",\"Serviços citados\"],[\"Identity e access\",\"quem acessa o quê e com que credencial\",\"IAM, Identity Center, STS\"],[\"Detection\",\"como descubro o que não deveria acontecer\",\"CloudTrail, GuardDuty, Security Hub\"],[\"Infrastructure protection\",\"como protejo rede, borda e compute\",\"security groups, Network Firewall, WAF\"],[\"Data protection\",\"como classifico e protejo os dados\",\"KMS, Macie, Secrets Manager\"],[\"Incident response\",\"como me preparo e respondo a incidentes\",\"runbooks, EventBridge, Lambda\"],[\"Application security\",\"como seguro código e entrega\",\"revisão de código, Inspector, pipeline\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Princípios de design\n\nO pilar lista princípios que a prova cita por nome:\n\n- **Base de identidade forte**: identidade é o perímetro central, com MFA e least privilege, federando quando possível.\n- **Rastreabilidade**: auditar e monitorar tudo, com logs íntegros e alertas em cima deles.\n- **Segurança em todas as camadas**: defense in depth, do WAF da borda ao security group da instância e à política do bucket.\n- **Automatizar práticas de segurança**: respostas repetíveis e rápidas, em escala de contas.\n- **Proteger dados em trânsito e em repouso**: criptografia como padrão, chaves com quem precisa.\n- **Manter pessoas longe dos dados**: mecanismos e camadas no lugar de acesso humano direto a dados de produção.\n- **Preparar resposta a incidentes**: plano ensaiado antes de precisar dele.\n\nQuando a questão perguntar qual princípio, leia a opção procurando o nome do mecanismo: identidade, camadas, automação, dados ou preparação."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Segurança em todas as camadas na prática\n\nDefesa em profundidade é empilhar controles independentes: se um falha, o próximo segura. Uma aplicação web típica empilha Shield na borda, WAF nas regras de HTTP, network firewall na VPC, security group na subrede e na instância, política IAM no acesso a dados e criptografia no repouso.\n\nO erro que a prova pune é confiar numa barreira única: temos firewall na borda, então o banco fica acessível. Cada camada assume que a anterior pode falhar, e o dado termina protegido por KMS ainda que tudo acima caia."
                    },
                    {
                        "type": "quote",
                        "value": "Incident response é **processo preparado**, com pessoas treinadas e runbooks ensaiados. A ferramenta entra depois: a questão que descreve um time sem plano pede preparação e ensaio, não um serviço novo."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Automatizar práticas de segurança\n\nEscala mata processo manual. Numa organização com dezenas de contas:\n\n- **Guardrails de teto** com SCPs, valendo pra contas presentes e futuras.\n- **Conformidade contínua** com regras do AWS Config e remediação automática quando um recurso desviar.\n- **Resposta automática** com EventBridge reagindo a eventos de segurança e Lambda executando o runbook de contenção.\n- **Infraestrutura como código** com templates revisáveis, pra que a configuração segura seja o padrão e não a exceção heroica.\n\nAutomação também remove o erro humano do caminho crítico: o playbook roda igual às três da manhã e na tarde de sexta."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Como a prova usa o pilar\n\n- Mapear necessidade pra área: descobrir acesso anômalo é Detection; restringir quem acessa é Identity.\n- Identificar o princípio: acesso temporário em vez de permanente é manter pessoas longe dos dados.\n- Escolher o próximo passo de maturidade: entre ferramenta nova e processo ensaiado, o exame prefere o processo quando ele falta.\n- Relacionar com domínios: as áreas do pilar espelham os domínios do exame, então o mesmo mapa serve pros dois lados."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- O pilar de segurança cobre foundations, identity, detection, infrastructure protection, data protection, incident response e application security.\n- Princípios de nome: identidade forte, todas as camadas, rastreabilidade, automação, proteção de dados, pessoas longe dos dados e resposta preparada.\n- Defense in depth empilha controles independentes; barreira única é antipadrão.\n- Automação em escala: SCPs, Config com remediação, EventBridge com runbooks e infraestrutura como código."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual área de foco do pilar de segurança cobre identificar eventos suspeitos na conta e disparar a investigação?",
                        "difficulty": "facil",
                        "explanation": "Identificar o que não deveria acontecer é a área de Detection: logs do CloudTrail, achados do GuardDuty e alertas em cima deles. Incident response entra depois, pra responder ao que a detecção achar; WAF e Shield protegem infraestrutura.",
                        "options": [
                            {
                                "text": "Detection, com CloudTrail e GuardDuty alimentando alertas",
                                "isCorrect": true
                            },
                            {
                                "text": "Data protection, com chaves KMS e classificação Macie",
                                "isCorrect": false
                            },
                            {
                                "text": "Infrastructure protection, com WAF e Shield na borda da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Incident response, com runbooks de contenção ensaiados",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O princípio de aplicar segurança em todas as camadas recomenda qual postura de arquitetura?",
                        "difficulty": "facil",
                        "explanation": "O princípio é defense in depth: camadas independentes de controle, cada uma assumindo que a anterior pode falhar. Borda única cria ponto único de falha; delegar tudo à AWS confunde os lados do modelo compartilhado; segurança só na aplicação ignora rede, identidade e dados.",
                        "options": [
                            {
                                "text": "Proteger cada camada por si, sem depender de uma barreira única",
                                "isCorrect": true
                            },
                            {
                                "text": "Concentrar toda a proteção na borda, com firewall perimetral forte",
                                "isCorrect": false
                            },
                            {
                                "text": "Delegar a segurança integral ao provedor do serviço de nuvem",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter a segurança apenas na camada de aplicação, onde está o código",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual prática expressa o princípio de automatizar práticas de segurança numa organização com dezenas de contas?",
                        "difficulty": "medio",
                        "explanation": "Automação de segurança em escala é guardrail e remediação que rodam sem intervenção: SCPs definindo teto e Config corrigindo desvios, entregues como código. Treinamento, planilha e política de senha são processos manuais que não escalam com o número de contas.",
                        "options": [
                            {
                                "text": "SCPs e regras do Config com remediação automática por IaC",
                                "isCorrect": true
                            },
                            {
                                "text": "Treinamento anual presencial de conscientização das equipes",
                                "isCorrect": false
                            },
                            {
                                "text": "Planilha de revisão manual das permissões a cada trimestre",
                                "isCorrect": false
                            },
                            {
                                "text": "Rotação de senhas fortes com expiração de 60 dias pra todos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma revisão Well-Architected conclui que o time não sabe responder a um incidente de credencial exposta: não há runbook, ninguém ensaiou os passos e não existe papel definido. Qual área do pilar exige atenção?",
                        "difficulty": "medio",
                        "explanation": "O enunciado descreve ausência de preparação de resposta: sem runbook, sem ensaio e sem papéis. Essa é a área de incident response do pilar. Detection cobriria o descobrir; foundations cobriria higiene básica; o pipeline seria application security se a causa estivesse lá.",
                        "options": [
                            {
                                "text": "Incident response, com preparo ensaiado de contenção e comunicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Detection, pois falta cobertura do CloudTrail em todas as regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "Application security, revisando o pipeline que entregou a credencial exposta",
                                "isCorrect": false
                            },
                            {
                                "text": "Security foundations, com política de senha e MFA pra equipe",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Analistas precisam de dados de produção ocasionalmente; hoje todos têm acesso permanente direto ao banco. Qual princípio do pilar orienta a solução e qual formato ela toma?",
                        "difficulty": "dificil",
                        "explanation": "O princípio é manter pessoas longe dos dados: mecanismos no lugar de acesso humano permanente, com elevação temporária quando necessária e registrada. Detectar depois não previne; criptografia não controla quem a chave autoriza; liberar o menos sensível segue expondo o que importa.",
                        "options": [
                            {
                                "text": "Manter pessoas longe dos dados, com acesso temporário sob demanda",
                                "isCorrect": true
                            },
                            {
                                "text": "Detectar acessos anômalos com GuardDuty depois que acontecerem",
                                "isCorrect": false
                            },
                            {
                                "text": "Criptografar tudo com KMS, pois a chave impede o uso indevido",
                                "isCorrect": false
                            },
                            {
                                "text": "Classificar com Macie e liberar acesso amplo ao que for menos sensível",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 2 - Identidade e acesso",
        "aulas": [
            {
                "titulo": "Roles e STS: assumir, encadear e confiar",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Roles e STS: assumir, encadear e confiar\n\nO domínio de Identity and Access Management pesa 20% da prova SCS-C03, o maior de todos, e o coração dele é a credencial temporária. Esta aula cobre como uma role é assumida, quem ela confia, como o acesso atravessa contas e por que o AWS Security Token Service substitui a chave de longa duração em quase todo desenho moderno."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três eixos de role sem descanso: **trust policy contra permission policy**, **ExternalId contra confused deputy** e o **teto de 1 hora no encadeamento de roles**. Domine os três antes de seguir."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Credencial temporária contra chave longa\n\nUm **IAM user** com access key carrega um par `AccessKeyId` e `SecretAccessKey` que vale até alguém rotacionar. Se vazar, continua válido enquanto ninguém perceber, e quem o rouba opera como aquele usuário.\n\nO **AWS STS** emite o trio completo: access key temporária, secret key temporária e **SessionToken**. Todo request precisa carregar o token, e o conjunto expira sozinho em minutos ou horas. Uma credencial roubada nesse modelo morre sem intervenção.\n\nÉ por isso que a orientação da AWS é desenhar com **roles e federação**, e manter chaves de longa duração apenas onde não há alternativa, com rotação curta e monitoração de uso. Na prova, opção que sugere access key permanente em cena nova quase sempre é distrator."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Anatomia: trust policy contra permission policy\n\nUma role carrega **duas políticas** com papéis opostos:\n\n- A **trust policy** (política de confiança) responde *quem pode assumir a role*. É uma política baseada em recurso anexada à própria role, com `Principal` apontando quem ela aceita.\n- A **permission policy** responde *o que a sessão da role pode fazer* depois de assumida.\n\nPara o acesso acontecer, **duas portas abrem ao mesmo tempo**: o principal precisa de `sts:AssumeRole` permitido na política dele, e a trust policy da role precisa aceitar aquele principal. Falta qualquer uma, o STS nega.\n\nDetalhe que a prova adora: a sessão **não herda** as permissões de quem assumiu. Um admin humano que assume uma role de leitura fica com leitura; a permissão da sessão vem da role, não da origem. Assumir role é o mecanismo clássico de **desescalonar** privilégio."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": { \"AWS\": \"arn:aws:iam::111122223333:root\" },\n    \"Action\": \"sts:AssumeRole\",\n    \"Condition\": {\n      \"StringEquals\": { \"sts:ExternalId\": \"id-acordado-com-o-saas\" }\n    }\n  }]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cross-account e o ataque de confused deputy\n\nO cenário clássico: um **SaaS de terceiros** precisa ler dados da sua conta e faz isso assumindo uma role que você criou pra ele. A trust policy mais ingênua confia apenas no account ID do fornecedor, e aí mora o problema: o SaaS atende você e dezenas de outros clientes, e qualquer cliente malicioso pode convencer o fornecedor a usar o próprio fluxo legítimo para tocar a sua conta. Essa inversão é o **confused deputy**: a ferramenta inocente vira delegada do ataque.\n\nA defesa é o **ExternalId**: um valor acordado entre você e o fornecedor, secreto entre as partes, exigido como condição na trust policy:\n\n```json\n\"Condition\": { \"StringEquals\": { \"sts:ExternalId\": \"valor-acordado\" } }\n```\n\nQuando o SaaS chama `AssumeRole`, ele passa `--external-id`. Se o valor não bater exatamente, o STS nega, mesmo vindo do account ID certo. O ExternalId não é senha de usuário nem criptografia: é um fator de escopo que diferencia a sua relação com o fornecedor das relações dos outros clientes dele."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Role chaining e o teto de 1 hora\n\n**Role chaining** é encadear assumes: a role A assume a role B, que assume a role C, cada salto com uma chamada `AssumeRole` usando a credencial temporária do salto anterior. É comum em pipelines de deploy e em ferramentas internas de elevação de acesso.\n\nA regra que a prova cobra: quando quem chama `AssumeRole` **já usa credencial temporária** (tem SessionToken), o `DurationSeconds` pedido não passa de **1 hora**, mesmo que a role de destino permita sessões de até 12 horas. E durações **não somam**: a sessão nova não herda o tempo restante da anterior.\n\nNa prática, se o fluxo precisa de janelas longas, o remédio é reduzir saltos, assumir a role final direto da origem com credencial de usuário, ou reprojetar o pipeline. Perguntar por mais `DurationSeconds` no chaining não resolve."
                    },
                    {
                        "type": "table",
                        "value": "[[\"API do STS\",\"Origem do principal\",\"Uso típico\"],[\"AssumeRole\",\"IAM user ou role de qualquer conta aceita pela trust\",\"acesso cross-account e roles pra serviços\"],[\"AssumeRoleWithSAML\",\"Usuário federado de IdP SAML 2.0\",\"login corporativo no console e CLI\"],[\"AssumeRoleWithWebIdentity\",\"Usuário de IdP web OIDC ou social\",\"federação de aplicação, base do Cognito\"],[\"GetSessionToken\",\"IAM user ou root da própria conta\",\"credencial temporária com exigência de MFA\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Session tags\n\n`AssumeRole` aceita um parâmetro `Tags` com pares chave/valor que nascem junto com a sessão e aparecem nas policies como **`aws:PrincipalTag/chave`**. É a ponte natural com ABAC, tema da aula 4.\n\nDuas regras de prova:\n\n- A trust policy precisa permitir a ação **`sts:TagSession`** para o principal poder passar tags. Sem ela, o assume com tags falha.\n- Apenas tags marcadas em **`TransitiveTagKeys`** sobrevivem ao próximo salto do encadeamento. No chaining, tags não transitivas se perdem, e transitivas seguem em frente."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Roles para serviços: EC2 e Lambda\n\nO padrão pra código que roda na AWS é a role anexada ao serviço:\n\n- **EC2 instance profile**: a role é entregue à instância pelo **instance metadata service** (IMDS). O SDK busca as credenciais ali sozinho, sem arquivo de configuração. Com **IMDSv2**, o acesso exige token com expiração, o que blinda o metadata contra ataques de SSRF vindos de aplicação vulnerável.\n- **Lambda execution role**: a função assume a role própria, no mínimo com permissão de escrever logs no CloudWatch, mais as permissões dos eventos que consome e dos recursos que toca.\n\nO anti-padrão que a prova pune sempre: access key colada em código, variável de ambiente ou user data. Se o enunciado mostrar credencial dentro da instância, a resposta é instance profile."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Terceiro assume a role passando o ExternalId combinado e session tags\naws sts assume-role \\\n  --role-arn arn:aws:iam::444455556666:role/SaaSAuditor \\\n  --role-session-name auditoria-pagamentos \\\n  --external-id id-acordado-com-o-saas \\\n  --tags Key=time,Value=pagamentos Key=ambiente,Value=prod \\\n  --transitive-tag-keys time ambiente \\\n  --duration-seconds 3600\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Credencial temporária do STS expira sozinha; chave longa é exceção monitorada, não padrão.\n- Trust policy define quem assume; permission policy define o que a sessão faz; a sessão não herda poderes de quem assumiu.\n- ExternalId na trust policy fecha a porta do confused deputy em relações com terceiros.\n- No chaining, sessão nova com credencial temporária não passa de 1 hora, e durações não somam.\n- Session tags exigem `sts:TagSession` na trust; só transitivas cruzam o próximo salto.\n- EC2 usa instance profile, Lambda usa execution role; nunca chave no código."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação roda em uma instância EC2 e precisa gravar arquivos em um bucket S3. Qual abordagem está alinhada às melhores práticas de segurança da AWS?",
                        "difficulty": "facil",
                        "explanation": "A role anexada via instance profile entrega credenciais temporárias pelo metadata service, sem chave gravada em lugar nenhum. Access keys de longa duração, credenciais da root e rotação trimestral manual são todos anti-padrões que a prova rejeita.",
                        "options": [
                            {
                                "text": "Anexar uma IAM role à instância via instance profile",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar access keys de longa duração para o usuário do app",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardar as credenciais da conta root em variável de ambiente",
                                "isCorrect": false
                            },
                            {
                                "text": "Gerar uma chave por instância e rotacionar todo trimestre",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dentro de uma IAM role, o que a trust policy determina?",
                        "difficulty": "facil",
                        "explanation": "A trust policy é a política de confiança: define quais principals podem chamar AssumeRole e assumir a role. O que a sessão pode executar vem da permission policy; duração e escopo de recursos não são papel da trust.",
                        "options": [
                            {
                                "text": "Quem pode assumir a role",
                                "isCorrect": true
                            },
                            {
                                "text": "Quais ações a role pode executar depois de assumida",
                                "isCorrect": false
                            },
                            {
                                "text": "Por quanto tempo a sessão da role permanece válida",
                                "isCorrect": false
                            },
                            {
                                "text": "Em quais regiões a role pode ser utilizada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um SaaS de terceiros monitora recursos na sua conta AWS assumindo uma role que você criou. Hoje a trust policy permite apenas o ARN da conta do fornecedor, sem condições. Qual mudança fecha a porta para o ataque de confused deputy, em que um cliente malicioso do próprio SaaS se passa por você?",
                        "difficulty": "medio",
                        "explanation": "O ExternalId é o mecanismo desenhado exatamente pra esse caso: a trust passa a exigir sts:ExternalId com o valor acordado, e o STS nega qualquer assume sem o valor exato. MFA, trocar account ID por user ARN e permission boundary não diferenciam a sua relação com o fornecedor das relações dos outros clientes dele.",
                        "options": [
                            {
                                "text": "Exigir sts:ExternalId como condição na trust policy",
                                "isCorrect": true
                            },
                            {
                                "text": "Exigir aws:MultiFactorAuthPresent na trust policy",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o account ID do fornecedor pelo ARN do usuário dele",
                                "isCorrect": false
                            },
                            {
                                "text": "Aplicar uma permission boundary que limite as ações da role",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um pipeline assume a role A com sessão de 2 horas e, ainda dentro dessa sessão, tenta assumir a role B pedindo `DurationSeconds` de 4 horas. A role B permite sessões de até 12 horas. O que acontece?",
                        "difficulty": "medio",
                        "explanation": "Quando quem chama AssumeRole já usa credencial temporária, ou seja, tem SessionToken, o teto do DurationSeconds é 1 hora, ainda que a role de destino aceite mais. A sessão não soma o tempo restante da anterior nem respeita os 4 horas pedidos.",
                        "options": [
                            {
                                "text": "A sessão da role B fica limitada a 1 hora",
                                "isCorrect": true
                            },
                            {
                                "text": "A sessão da role B dura 4 horas, pois foi o valor pedido",
                                "isCorrect": false
                            },
                            {
                                "text": "A duração vira a soma: 2 horas de A mais 4 de B",
                                "isCorrect": false
                            },
                            {
                                "text": "A sessão dura 12 horas, pois é o máximo da role B",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma role de pipeline assume a role de deploy passando as session tags `time=pagamentos` e `ambiente=prod`, ambas marcadas como transitivas. Em seguida, a role de deploy assume a role de auditoria. O que as políticas avaliadas na role de auditoria enxergam?",
                        "difficulty": "dificil",
                        "explanation": "Somente tags marcadas em TransitiveTagKeys propagam pelo encadeamento, então as duas chegam como aws:PrincipalTag na sessão da auditoria. Tags não transitivas do mesmo assume se perderiam no salto, e a trust policy de cada role precisou permitir sts:TagSession para as tags passarem.",
                        "options": [
                            {
                                "text": "As tags transitivas, propagadas no encadeamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Nenhuma tag, pois session tags não cruzam roles",
                                "isCorrect": false
                            },
                            {
                                "text": "Todas as tags do principal que iniciou a cadeia",
                                "isCorrect": false
                            },
                            {
                                "text": "Somente as tags fixas definidas na role de deploy",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "IAM Identity Center e federação",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# IAM Identity Center e federação\n\nUma IAM user por pessoa por conta escala mal depressa: quinze contas viram quinze senhas, quinze MFA e um offboarding que depende de alguém lembrar de apagar o usuário em cada lugar. O **IAM Identity Center**, sucessor do AWS SSO, centraliza a identidade humana de toda a organização em um único portal."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o Identity Center em três ângulos: **permission set** como unidade de permissão, **identity source** decidindo de onde vem a identidade e **SCIM** sincronizando usuários e grupos do IdP. E lembre: o acesso sempre termina em role assumida, nunca em IAM user."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema de um IAM user por conta\n\nSem centralização, cada conta acumula usuários locais com senha e chave próprias. O custo aparece em três frentes:\n\n- **Desligamento**: o offboarding depende de alguém lembrar de cortar o acesso em cada conta.\n- **Auditoria**: responder quem acessa o quê exige varrer contas uma a uma.\n- **Experiência**: a mesma pessoa gerencia credenciais diferentes por conta, e a tentação da chave longa cresce.\n\nA resposta arquitetural é inverter: **uma identidade por pessoa** vivendo em um só lugar, muitos acessos temporários por conta. É exatamente o desenho do Identity Center."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Arquitetura com AWS Organizations\n\nO Identity Center se apoia no **AWS Organizations**: você o habilita a partir da **management account**, o que estabelece o acesso confiável à organização, e pode delegar a administração a uma conta membro via **delegated administration**, tirando o trabalho do dia a dia da conta mais sensível.\n\nO fluxo do usuário:\n\n1. A pessoa autentica no **portal de acesso** (URL única do Identity Center).\n2. O portal lista as contas e, em cada uma, os permission sets atribuídos a ela.\n3. Ao escolher, o console ou a CLI assume a **role provisionada na conta destino** e a sessão usa credenciais temporárias do STS.\n\nPor trás, cada atribuição cria na conta uma role com prefixo `AWSReservedSSO_`, cuja trust policy aceita o Identity Center. Nenhum IAM user é criado."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Identity source\",\"Como funciona\",\"Quando escolher\"],[\"Identity Center directory\",\"Diretório nativo com usuários e grupos geridos no próprio serviço\",\"Time sem IdP corporativo\"],[\"Directory Service com AD\",\"Conexão com Active Directory gerenciado ou AD Connector\",\"Empresa que já opera AD\"],[\"External IdP com SAML 2.0\",\"Login no IdP corporativo e asserção SAML valida o acesso\",\"Já existe Okta, Entra ou similar\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Permission sets\n\nO **permission set** é a unidade de permissão do Identity Center: define o que a pessoa pode fazer **na conta onde for atribuído**. Ele monta a política de três fontes:\n\n- **AWS managed policies**: políticas prontas da AWS.\n- **Customer managed policies**: políticas suas, referenciadas por nome, compartilhadas entre contas.\n- **Inline policy**: JSON escrito dentro do próprio set.\n\nAtribui-se o set a um **usuário ou grupo**, em uma **conta** específica (o *account assignment*). O provisionamento materializa a role `AWSReservedSSO_` na conta destino, com a permission policy do set. Cada set tem **session duration própria**, configurável em até 12 horas, o que permite jornadas distintas para devs e auditoria sem tocar em IAM de conta. Alterou o set? Aplique o reprovisionamento das contas para a role espelhar a mudança."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Permission set com sessão de 8 horas\naws sso-admin create-permission-set \\\n  --instance-arn arn:aws:sso:::instance/ssoins-8f2a21b19a361c14 \\\n  --permission-set-name DevAccess \\\n  --session-duration PT8H\n\n# Anexa uma policy gerenciada da AWS ao set\naws sso-admin attach-managed-policy-to-permission-set \\\n  --instance-arn arn:aws:sso:::instance/ssoins-8f2a21b19a361c14 \\\n  --permission-set-arn arn:aws:sso:::permissionSet/ssoins-8f2a21b19a361c14/ps-9f8a7b6c5d4e3f2a \\\n  --managed-policy-arn arn:aws:iam::aws:policy/AmazonEC2ReadOnlyAccess\n\n# Atribui o set a um grupo em uma conta da organização\naws sso-admin create-account-assignment \\\n  --instance-arn arn:aws:sso:::instance/ssoins-8f2a21b19a361c14 \\\n  --target-id 444455556666 --target-type AWS_ACCOUNT \\\n  --principal-type GROUP \\\n  --principal-id 3f2e1d0c-9b8a-7c6d-5e4f-3a2b1c0d9e8f \\\n  --permission-set-arn arn:aws:sso:::permissionSet/ssoins-8f2a21b19a361c14/ps-9f8a7b6c5d4e3f2a\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Federação com IdP corporativo\n\nQuando a empresa já tem um **Identity Provider**, o Identity Center vira consumidor da identidade dele:\n\n- **SAML 2.0** cuida do login: a pessoa autentica no IdP e a asserção SAML valida o acesso ao portal.\n- **SCIM** cuida do ciclo de vida: cria, atualiza e desativa **usuários e grupos** automaticamente. Contratou, nasce no Identity Center sem toque manual; demitiu, morre em todos os acessos de uma vez.\n\nCom grupos sincronizados, a atribuição de permission sets por grupo espelha a estrutura do diretório. O MFA pode ser exigido no IdP ou no próprio portal do Identity Center."
                    },
                    {
                        "type": "text",
                        "value": "## 5. CLI e console com SSO\n\nA AWS CLI v2 conversa nativamente com o portal:\n\n```bash\naws configure sso          # aponta pro portal e monta perfis\naws sso login              # abre o browser e autentica\n```\n\nCada perfil amarra **conta + permission set**, e a máquina só manipula credenciais temporárias. Nada de `credentials` com chave longa no disco do dev, e `sso logout` encerra as sessões do cache local."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o permission set **não é uma política anexada a um IAM user**. Ele materializa uma role `AWSReservedSSO_` na conta destino, assumida no momento do acesso."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Identity Center centraliza identidade humana: um login, muitas contas, sessões temporárias.\n- Identity source: diretório nativo, Directory Service com AD ou IdP externo via SAML 2.0.\n- Permission set define o que se pode fazer na conta, com session duration própria, atribuído a usuário ou grupo.\n- SCIM sincroniza o ciclo de vida de usuários e grupos do IdP.\n- O acesso sempre termina em role assumida na conta destino, nunca em IAM user."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma empresa tem 15 contas AWS na organização e 200 colaboradores. O time de segurança quer que cada pessoa tenha um único login corporativo para acessar qualquer conta, sem criar IAM users. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "O IAM Identity Center centraliza a identidade humana com portal único e acesso às contas por roles temporárias. Cognito user pool serve aplicações com usuários finais, IAM groups não eliminam os users locais e SCPs limitam permissões, não proveem login.",
                        "options": [
                            {
                                "text": "IAM Identity Center",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Cognito user pool",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM groups em cada conta",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Organizations com SCPs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No IAM Identity Center, o que um permission set define?",
                        "difficulty": "facil",
                        "explanation": "O permission set carrega as permissões de quem acessa uma conta, materializando a role provisionada no destino. Ele não desenha OUs, não é o diretório de usuários nem trata da política de senhas do portal.",
                        "options": [
                            {
                                "text": "As permissões de quem acessa uma conta",
                                "isCorrect": true
                            },
                            {
                                "text": "A estrutura de OUs dentro da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "O diretório onde vivem os usuários",
                                "isCorrect": false
                            },
                            {
                                "text": "A política de senhas do portal de acesso",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O IdP corporativo via SAML 2.0 já é a fonte de verdade de usuários e grupos na integração com o Identity Center. O que o protocolo SCIM adiciona a essa integração?",
                        "difficulty": "medio",
                        "explanation": "SCIM é o provisionamento automático: cria, atualiza e desativa usuários e grupos no Identity Center conforme mudam no IdP. SAML cuida da autenticação, não do ciclo de vida, então sem SCIM o cadastro manual vira fila.",
                        "options": [
                            {
                                "text": "Provisiona e desprovisiona usuários e grupos",
                                "isCorrect": true
                            },
                            {
                                "text": "Assina as respostas de autenticação do portal",
                                "isCorrect": false
                            },
                            {
                                "text": "Substitui o SAML no fluxo de login do portal",
                                "isCorrect": false
                            },
                            {
                                "text": "Publica o catálogo de contas da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Ao clicar em uma conta no portal do Identity Center, o acesso na prática acontece como?",
                        "difficulty": "medio",
                        "explanation": "Cada account assignment provisiona uma role AWSReservedSSO na conta destino, assumida no clique com credenciais temporárias. Não há IAM user temporário, nem chaves do management account, nem Cognito no caminho.",
                        "options": [
                            {
                                "text": "Assumindo uma IAM role provisionada na conta destino",
                                "isCorrect": true
                            },
                            {
                                "text": "Criando um IAM user de longa duração na conta de destino",
                                "isCorrect": false
                            },
                            {
                                "text": "Usando access keys do management account",
                                "isCorrect": false
                            },
                            {
                                "text": "Federando por um user pool do Amazon Cognito",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A política da empresa exige que desenvolvedores mantenham sessão de até 8 horas no console, enquanto o time de auditoria externa precisa de sessões de no máximo 1 hora. Ambos acessam pela mesma identity source. Como atender no Identity Center?",
                        "difficulty": "dificil",
                        "explanation": "Session duration é atributo do permission set, então dois sets com durações próprias resolvem na mesma estrutura. Condition aws:CurrentTime não controla duração de sessão, SCP não limita tempo de sessão e dividir identity sources é desenho errado.",
                        "options": [
                            {
                                "text": "Dois permission sets com session durations distintos",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma condition aws:CurrentTime na política da role destino",
                                "isCorrect": false
                            },
                            {
                                "text": "Um SCP por OU limitando a duração das sessões",
                                "isCorrect": false
                            },
                            {
                                "text": "Duas identity sources, uma para cada público",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Amazon Cognito: user pools e identity pools",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Amazon Cognito: user pools e identity pools\n\nO Identity Center resolve a identidade de quem trabalha na empresa. O **Amazon Cognito** resolve a identidade de quem usa a aplicação: clientes do app mobile, visitantes do site, parceiros que nunca devem virar IAM user. A prova separa user pool de identity pool em quase toda questão do tema."
                    },
                    {
                        "type": "quote",
                        "value": "Grave a divisão: **user pool autentica** (quem é você para a aplicação) e **identity pool autoriza** (o que a AWS deixa você fazer com credenciais temporárias). Misture os dois e a questão cai."
                    },
                    {
                        "type": "text",
                        "value": "## 1. User pool: o diretório da aplicação\n\nUm **user pool** é o diretório de usuários do seu aplicativo. Ele cuida de todo o ciclo:\n\n- **Cadastro** com verificação de e-mail ou telefone.\n- **Login** com usuário e senha, e recuperação de senha.\n- **MFA** opcional ou obrigatório, por código SMS ou TOTP, e passkeys (WebAuthn) com biometria do aparelho. A adaptive authentication do pool avalia o risco de cada login e pode exigir MFA extra ou bloquear o acesso conforme o nível de risco.\n- **Hosted UI**: páginas prontas de login, cadastro e recuperação, com marca própria.\n- **Atributos customizados, grupos e triggers Lambda** para customizar fluxos.\n\nO produto do login é um conjunto de **tokens JWT**. A autenticação do seu backend valida esses tokens; a AWS nunca é consultada a cada request."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"User pool\",\"Identity pool\"],[\"Pergunta que responde\",\"Quem é você na aplicação\",\"O que você pode na AWS\"],[\"O que entrega\",\"Tokens JWT id, access e refresh\",\"Credenciais temporárias via STS\"],[\"Público\",\"Usuários finais do aplicativo\",\"Apps que chamam serviços AWS\"],[\"Fontes de identidade\",\"Diretório próprio, social, OIDC, SAML\",\"User pools, social, OIDC, SAML, anônimo\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os três tokens\n\nTodo login emite três JWT assinados:\n\n- **ID token**: carrega as claims de perfil do usuário (e-mail, atributos). Serviços que autenticam por Cognito validam o ID token quando o objetivo é saber quem é.\n- **Access token**: carrega escopos e os **grupos** do usuário. É o token do **Cognito authorizer** do API Gateway.\n- **Refresh token**: renova o par sem novo login, dentro da validade configurada.\n\nComo são JWT assinados, o backend valida assinatura e claims localmente, sem chamada de rede por request. Chave pública do pool, algoritmo e `token use` fazem parte da validação."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Identity pool: credenciais temporárias\n\nO **identity pool** troca uma identidade federada por **credenciais temporárias da AWS**. As fontes podem ser um user pool, login social, provedor OIDC ou SAML, e até **identidade anônima**.\n\nDuas roles padrão ficam associadas ao pool:\n\n- **Authenticated**: para quem chegou com token válido.\n- **Unauthenticated**: para visitantes, com permissão mínima deliberada.\n\nO **role mapping** decide qual role cada identidade recebe: por regra sobre claims do token ou pela role carimbada no token do grupo, tema da próxima seção. A política da role restrige o que a credencial alcança, por exemplo `s3:PutObject` apenas no prefixo do próprio usuário."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Grupos e roles por grupo\n\nGrupos do user pool podem ter uma **IAM role associada**. O token de acesso lista os grupos em `cognito:groups`, e o identity pool configurado para **escolher a role pelo token** entrega a role do grupo na troca por credenciais.\n\nO efeito prático: o grupo `admins` recebe a role ampla, o grupo `leitores` recebe a restrita, tudo com o mesmo login e sem senha extra. A alternativa ingênua, duplicar usuários no IAM ou manter chaves por perfil, é exatamente o que o desenho com Cognito elimina."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Effect\": \"Allow\",\n  \"Principal\": { \"Federated\": \"cognito-identity.amazonaws.com\" },\n  \"Action\": \"sts:AssumeRoleWithWebIdentity\",\n  \"Condition\": {\n    \"StringEquals\": {\n      \"cognito-identity.amazonaws.com:aud\": \"us-east-1:1a2b3c4d-5678-90ab-cdef-EXAMPLE\"\n    },\n    \"ForAnyValue:StringLike\": {\n      \"cognito-identity.amazonaws.com:amr\": \"authenticated\"\n    }\n  }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Integração com API Gateway e ALB\n\nNa borda HTTP, o Cognito autentica antes do seu código rodar:\n\n- **API Gateway** com **Cognito authorizer**: o cliente manda o header `Authorization` com o access token; o gateway valida contra o user pool e repassa as claims. Restrição de rota por escopo ou grupo sai do seu código.\n- **Application Load Balancer** com a ação **authenticate-cognito** no listener: valida o token do pool antes do forward, redirecionando quem não autenticou. Para IdP próprio sem Cognito, o ALB oferece **authenticate-oidc** no mesmo lugar do listener."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Federação social, OIDC e SAML no pool\n\nO user pool aceita provedores externos sem você escrever o fluxo: **Google, Facebook, Login with Amazon e Sign in with Apple** nativos, qualquer **provedor OIDC** e **IdP SAML** corporativo. O pool unifica as origens em um só diretório: o usuário que entra com Google ganha o mesmo perfil, os mesmos grupos e os mesmos tokens do cadastrado por e-mail."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- User pool autentica: cadastro, login, MFA, hosted UI e tokens JWT.\n- Identity pool autoriza: troca identidade federada por credenciais temporárias STS, com roles authenticated e unauthenticated.\n- Grupos do pool podem carregar IAM role; o identity pool escolhe a role pelo token.\n- API Gateway usa Cognito authorizer com access token; ALB usa authenticate-cognito ou authenticate-oidc.\n- Social, OIDC e SAML federam direto no pool."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um aplicativo mobile precisa de cadastro, login, MFA opcional e recuperação de senha para os próprios usuários finais. Qual serviço gerencia essa identidade?",
                        "difficulty": "facil",
                        "explanation": "O user pool é o diretório de usuários de aplicativo, com cadastro, login, MFA e hosted UI. Identity Center serve colaboradores da empresa e o identity pool entrega credenciais AWS, não gerencia autenticação do app.",
                        "options": [
                            {
                                "text": "Amazon Cognito user pool",
                                "isCorrect": true
                            },
                            {
                                "text": "IAM Identity Center",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM users com MFA",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Cognito identity pool",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que um identity pool do Amazon Cognito entrega a um usuário autenticado?",
                        "difficulty": "facil",
                        "explanation": "O identity pool troca a identidade federada por credenciais temporárias da AWS via STS. JWT e hosted UI são artefatos do user pool, e chave permanente é exatamente o que o desenho evita.",
                        "options": [
                            {
                                "text": "Credenciais temporárias da AWS por STS",
                                "isCorrect": true
                            },
                            {
                                "text": "Um par de chaves de acesso permanente",
                                "isCorrect": false
                            },
                            {
                                "text": "Tokens JWT assinados para a aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Um endpoint de login hospedado pela AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O frontend web precisa gravar arquivos direto em um prefixo do S3 em nome do usuário logado, sem servidor no meio. Qual combinação atende?",
                        "difficulty": "medio",
                        "explanation": "O user pool autentica e emite o token; o identity pool aceita esse token e devolve credenciais temporárias, cuja role restringe a gravação ao prefixo do usuário. User pool sozinho não fala com o S3 e distribuir access key é anti-padrão grave.",
                        "options": [
                            {
                                "text": "User pool para autenticar e identity pool para credenciais",
                                "isCorrect": true
                            },
                            {
                                "text": "User pool com policy IAM anexada ao grupo do usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Access key dedicada distribuída no login do usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "Identity pool com policy inline carimbada dentro do JWT emitido",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma API REST no API Gateway deve aceitar requisições apenas de usuários autenticados pelo user pool do Cognito. Qual configuração atende?",
                        "difficulty": "medio",
                        "explanation": "O Cognito authorizer do API Gateway valida o access token do user pool enviado no header Authorization. Lambda authorizer seria reescrever na mão o que já existe, SigV4 é para chamadas assinadas por credenciais IAM e resource policy não consulta o pool.",
                        "options": [
                            {
                                "text": "Cognito authorizer validando o access token",
                                "isCorrect": true
                            },
                            {
                                "text": "Lambda authorizer com validação manual do JWT",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM authorization com assinatura SigV4 no cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Resource policy do gateway confiando no pool",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No user pool, o grupo `admins` deve receber acesso ampliado a recursos AWS quando passa pelo identity pool. Qual mecanismo nativo faz esse mapeamento?",
                        "difficulty": "dificil",
                        "explanation": "Associa-se a IAM role ao grupo do user pool e o identity pool, configurado para escolher a role pelo token, usa a claim cognito:groups para entregar a role certa. Policy IAM não se anexa a grupo do Cognito e duplicar usuários no IAM é o anti-padrão que o pool elimina.",
                        "options": [
                            {
                                "text": "IAM role associada ao grupo e role mapping pelo token",
                                "isCorrect": true
                            },
                            {
                                "text": "Policy do IAM anexada direto ao grupo do user pool",
                                "isCorrect": false
                            },
                            {
                                "text": "Duplicar os administradores como IAM users",
                                "isCorrect": false
                            },
                            {
                                "text": "Identity pool separado somente para o grupo admins",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Autorização refinada: conditions e ABAC",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Autorização refinada: conditions e ABAC\n\n`Effect`, `Action` e `Resource` decidem o grosso do acesso. O bloco **`Condition`** refina a decisão com contexto da requisição: de qual IP, em qual região, com qual tag, sob TLS ou não. E quando as conditions usam tags como atributos, nasce o ABAC, o modelo que escala permissão sem multiplicar políticas."
                    },
                    {
                        "type": "quote",
                        "value": "Três apostas da prova aqui: **ABAC com `aws:PrincipalTag`** para escalar sem política nova, **permission boundary** limitando sem conceder e **NotAction/NotResource** como faca sem cabo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Anatomia de um Condition\n\nO bloco tem a forma `operador: { chave: valor }`, e a lógica de combinação cai em prova:\n\n- **Chaves diferentes no mesmo bloco** se combinam com **AND**.\n- **Vários valores na mesma chave** se combinam com **OR**.\n- A avaliação é case insensitive para chave e operador.\n\nExemplo: exigir IP corporativo **e** TLS vira um bloco só com `IpAddress` e `Bool`; permitir três regiões vira uma chave `aws:RequestedRegion` com três valores."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Operador\",\"O que compara\",\"Exemplo de chave\"],[\"IpAddress\",\"Faixa de IP da origem da chamada\",\"aws:SourceIp\"],[\"StringEquals\",\"Igualdade exata de string\",\"aws:RequestedRegion\"],[\"StringLike\",\"String com curingas\",\"s3:prefix\"],[\"ArnLike\",\"ARN com curingas por seção\",\"aws:PrincipalArn\"],[\"Bool\",\"Flag booleana da requisição\",\"aws:SecureTransport\"],[\"Null\",\"Se a chave existe no contexto\",\"aws:MultiFactorAuthPresent\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Chaves globais e chaves de serviço\n\n**Chaves globais** valem para todo serviço e começam com `aws:`:\n\n- `aws:SourceIp` e `aws:VpcSourceIp`: origem da chamada, pública ou interna.\n- `aws:RequestedRegion`: regiões onde a chamada pode acontecer.\n- `aws:PrincipalTag/chave`: tags do principal que faz a chamada.\n- `aws:SecureTransport`: se a chamada veio por HTTPS.\n- `aws:MultiFactorAuthPresent`: se o principal autenticou com MFA.\n- `aws:SourceAccount` e `aws:SourceArn`: conta e recurso de origem, úteis em políticas de recurso para serviço chamando serviço.\n\n**Chaves de serviço** trazem contexto próprio:\n\n- `s3:prefix` e `s3:max-keys`: refinam `ListBucket` por pasta e página.\n- `dynamodb:LeadingKeys`: restringe acesso à partição do usuário.\n- `ec2:ResourceTag/chave`: tag do recurso que está sendo tocado.\n- `kms:ViaService` e `kms:EncryptionContext`: contexto de uso da chave."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": [\"s3:ListBucket\", \"s3:GetObject\"],\n    \"Resource\": \"*\",\n    \"Condition\": {\n      \"IpAddress\": { \"aws:SourceIp\": [\"203.0.113.0/24\"] },\n      \"Bool\": { \"aws:SecureTransport\": \"true\" }\n    }\n  }]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. ABAC: autorização por atributos\n\n**ABAC** (attribute based access control) usa tags como atributos da decisão. O par clássico: a tag do principal encontra a tag do recurso dentro da própria política:\n\n```json\n\"Resource\": \"arn:aws:s3:::dados-${aws:PrincipalTag/time}/*\"\n```\n\nO time `pagamentos`, com a tag `time=pagamentos`, cai no prefixo `dados-pagamentos` sem nenhuma política própria. Nasce um time novo? **Tag nova, política parada**: o custo de onboarding de permissão cai a quase zero, onde o modelo RBAC clássico criaria uma política ou um grupo por time.\n\nDois cuidados que a prova cobra:\n\n- Quem pode **criar e alterar tags** precisa estar sob controle, com `aws:TagKeys` e `aws:ResourceTag` nas policies de tagging. Sem isso, um usuário se auto-tagga para `time=admin` e escala.\n- ABAC exige **disciplina de tag** na origem: identidade sem tag não acessa nada, e isso é desejado, mas precisa estar documentado."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n    \"Resource\": [\n      \"arn:aws:s3:::dados-${aws:PrincipalTag/time}\",\n      \"arn:aws:s3:::dados-${aws:PrincipalTag/time}/*\"\n    ]\n  }]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Permission boundaries\n\nUma **permission boundary** é uma política gerenciada que define o **teto** do que um principal pode ganhar. A permissão efetiva é a interseção: o que a identity policy permite **e** o que a boundary permite **e** o que os limites acima (como SCPs da organização) permitem.\n\nA regra que resolve questões: **boundary não concede nada por si só**. Ela só recorta. O caso de uso canônico: o time de plataforma cria roles para os devs, e a boundary garante que nenhuma role nova passe do teto, mesmo que a política interna erre generosa. Combine com SCP para o mesmo efeito no nível da conta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. NotAction e NotResource com cautela\n\nOs elementos negativos invertem a leitura e são fáceis de errar:\n\n- **`Allow` com `NotAction`** concede **tudo que não está na lista**. Um `NotAction: s3:*` em Allow com `Resource: *` libera o mundo menos S3: quase sempre um acidente de escopo.\n- **`Deny` com `NotAction`** é o uso clássico e seguro: `NotAction: s3:*` com o `Resource` de um bucket específico nega **tudo exceto S3** naquele recurso.\n- **`NotResource`** inverte o alvo: a statement vale para todos os recursos menos os listados, o que em Deny vira uma negação de proporção continental.\n\nRegra de ouro: elemento negativo em Allow pede revisão dupla; em Deny, ele é ferramenta legítima de exceção."
                    },
                    {
                        "type": "text",
                        "value": "## 6. MFA em condition\n\nExigir MFA em política usa `aws:MultiFactorAuthPresent`. A pegadinha: principals federados e roles assumidas **não têm essa chave** no contexto. Testar `Bool true` em Allow então falha para federado.\n\nO desenho robusto usa o operador **`Null`** com deny: negar quando a chave **não existe ou é falsa** cobre ambos os casos sem quebrar federação legítima."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Condition combina chaves com AND e valores com OR; operador errado troca a lógica inteira.\n- Chaves `aws:` valem para tudo; chaves de serviço carregam contexto próprio como `s3:prefix`.\n- ABAC casa tag do principal com tag do recurso: time novo é tag nova, política parada.\n- Permission boundary é teto que limita sem conceder; permissão efetiva é interseção.\n- NotAction em Allow abre escopo; em Deny, é a forma canônica de exceção."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma política deve permitir chamadas somente quando partem da faixa de IP corporativa. Qual bloco Condition atende?",
                        "difficulty": "facil",
                        "explanation": "IpAddress com a chave global aws:SourceIp compara a origem da chamada com a faixa declarada. SecureTransport cuida de TLS, ArnLike casa ARNs e aws:PrincipalIp não existe.",
                        "options": [
                            {
                                "text": "IpAddress com a chave aws:SourceIp",
                                "isCorrect": true
                            },
                            {
                                "text": "StringEquals com a chave aws:PrincipalIp",
                                "isCorrect": false
                            },
                            {
                                "text": "Bool com a chave aws:SecureTransport",
                                "isCorrect": false
                            },
                            {
                                "text": "ArnLike com a chave aws:PrincipalArn",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual é a promessa central do ABAC com tags?",
                        "difficulty": "facil",
                        "explanation": "ABAC decide pelo atributo: a policy casa a tag do principal com a do recurso, então times novos entram com tag, sem política nova. Criptografia, trilha de auditoria e limite de região não são o que o modelo entrega.",
                        "options": [
                            {
                                "text": "Autorizar por atributos, sem política por time",
                                "isCorrect": true
                            },
                            {
                                "text": "Criptografar recursos conforme a tag do time",
                                "isCorrect": false
                            },
                            {
                                "text": "Registrar acessos por tag em trails de auditoria",
                                "isCorrect": false
                            },
                            {
                                "text": "Limitar cada conta a uma única região da AWS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma deny policy precisa bloquear TODAS as ações sobre um bucket específico, EXCETO as do S3. Qual construção atende?",
                        "difficulty": "medio",
                        "explanation": "Deny com NotAction s3:* e Resource do bucket nega tudo que não é S3 naquele recurso, exatamente a exceção pedida. Allow com NotAction liberaria quase tudo e Deny com Action * bloquearia também o S3.",
                        "options": [
                            {
                                "text": "Deny com NotAction s3:* e Resource do bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Allow com NotAction s3:* e Resource do bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Deny com Action * e Resource de tudo na conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Allow com NotResource apontando o bucket alvo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de plataforma cria IAM roles para os desenvolvedores, e a segurança quer garantir que nenhuma role nova exceda um teto de permissões. O que é uma permission boundary nesse contexto?",
                        "difficulty": "medio",
                        "explanation": "A boundary define o teto: a permissão efetiva é a interseção entre o que a policy da role concede e o que a boundary permite, então ela limita sem conceder nada. Aplicar a contas inteiras é papel do SCP.",
                        "options": [
                            {
                                "text": "Um teto que limita sem conceder nada por si",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma política que amplia o que a role pode fazer",
                                "isCorrect": false
                            },
                            {
                                "text": "Um limite aplicado a todas as contas da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma cópia da policy da role usada na simulação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dezenas de times serão criados nos próximos meses, cada um com um prefixo de bucket próprio. O acesso deve ser concedido sem criar política nova a cada time. Qual desenho atende?",
                        "difficulty": "dificil",
                        "explanation": "Uma política única com ${aws:PrincipalTag/time} no Resource casa a tag do principal com o prefixo do bucket, então cada time novo entra só com a tag certa. Política por time é o custo que se quer evitar, e SCP e grupo IAM por time não removem a multiplicação.",
                        "options": [
                            {
                                "text": "Uma policy única com ${aws:PrincipalTag/time} no Resource",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma política nova por time apontando o bucket correspondente",
                                "isCorrect": false
                            },
                            {
                                "text": "Um SCP por time dentro da OU correta da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Um grupo IAM por time com a política anexada ao grupo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Depurando acesso: simulador e Access Analyzer",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Depurando acesso: simulador e Access Analyzer\n\nPermissão é interseção de políticas, e interseções falham de formas criativas. Antes do incidente, você quer testar o que uma role pode fazer; depois do erro, quer saber por que a chamada foi negada e o que está exposto. Esta aula mapeia a caixa de ferramentas de diagnóstico do domínio IAM."
                    },
                    {
                        "type": "quote",
                        "value": "Trio cobrado em prova: **Policy Simulator** reproduz a decisão sem chamada real, **Access Analyzer** aponta o que está compartilhado fora da zona de confiança e **CloudTrail** guarda o AccessDenied com hora e identidade."
                    },
                    {
                        "type": "text",
                        "value": "## 1. IAM Policy Simulator\n\nO simulador responde a pergunta exata: **esta identidade pode chamar esta ação, neste recurso, com estes parâmetros?** Você escolhe user, group ou role, adiciona ações e recursos, define cenários de condition, e recebe a decisão: `allowed`, `explicitDeny` ou `implicitDeny`, junto com **qual statement decidiu** o resultado.\n\nPontos que valem ponto na prova:\n\n- A simulação **não executa a operação**: zero efeito colateral, pode testar ações destrutivas.\n- Via CLI, `aws iam simulate-principal-policy` testa o principal; `simulate-custom-policy` testa um rascunho de política antes de publicar.\n- A decisão pode **divergir da chamada real**, porque o simulador avalia as políticas do principal e não considera controles de fora do IAM, como **SCPs**, políticas de VPC endpoint e políticas baseadas em recurso de alguns serviços. Simulação allowed não garante chamada liberada."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# A role AppRole pode gravar no bucket de financeiro?\naws iam simulate-principal-policy \\\n  --policy-source-arn arn:aws:iam::444455556666:role/AppRole \\\n  --action-names s3:PutObject \\\n  --resource-arns arn:aws:s3:::relatorios-financeiros/2026/*\n\n# a resposta traz EvaluationDecision: allowed, explicitDeny ou implicitDeny\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. IAM Access Analyzer\n\nO **IAM Access Analyzer** usa **automated reasoning** para provar propriedades das políticas, e o achado mais famoso é o **finding de acesso externo**: um recurso com política de recurso que permite acesso a um principal **fora da zona de confiança**.\n\nOs conceitos que a prova cobra:\n\n- Cada analyzer define uma **zone of trust**: suas contas, ou toda a organização no analyzer de organização, que herda contas novas automaticamente.\n- Principals fora da zona são **externos**: outra conta, um usuário arbitrário, até o curinga que representa acesso público.\n- Os recursos analisados são os que têm **resource policy**: buckets S3, chaves KMS, filas SQS, funções e camadas Lambda, segredos do Secrets Manager, repositórios ECR, entre outros.\n\nO analyzer é habilitado **por região** (o de organização, a partir da management account). Um bucket exposto por uma statement `Principal: *` aparece como finding em minutos, com o recurso, o principal externo e a statement culpada."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Além do finding externo\n\nO Access Analyzer cresceu além do compartilhamento externo:\n\n- **Policy validation**: analisa rascunhos de política e aponta erros, avisos e sugestões antes de salvar.\n- **Custom policy checks**: verificações configuráveis, como detectar acesso público e ações críticas em uma política.\n- **Unused access analyzer**: gera findings contínuos de **identidades, chaves, políticas e ações não usadas**, o insumo direto para cortar permissões por evidência.\n- **Policy generation**: propõe uma política com o mínimo necessário a partir do histórico de acesso no CloudTrail."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ferramenta\",\"Pergunta que responde\"],[\"IAM Policy Simulator\",\"Esta identidade pode chamar esta ação neste recurso?\"],[\"IAM Access Analyzer\",\"O que está compartilhado fora da zona de confiança?\"],[\"CloudTrail\",\"Quem tentou o quê, quando e com qual resultado?\"],[\"DecodeAuthorizationMessage\",\"O que diz a mensagem de erro codificada?\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. CloudTrail e o AccessDenied\n\nQuando a chamada falha, o **CloudTrail** registra o evento com o erro. O event history mostra a API, o principal, o IP de origem e a mensagem; o **role session name** distingue quem assumiu a role naquele momento.\n\nAlguns erros chegam como uma string codificada ilegível. É a mensagem que o **`aws sts decode-authorization-message`** decodifica, revelando qual serviço, qual ação e quais conditions derrubaram o request. Cenário típico de prova: pipeline falha com erro opaco, e a resposta pede a decodificação pra achar a condition que negou."
                    },
                    {
                        "type": "text",
                        "value": "## 5. S3: erro explícito contra implícito\n\nO S3 responde de forma diferente conforme o que falta:\n\n- **Deny explícito**: uma statement `Deny` casa a requisição. Resposta: `403 AccessDenied`, e o caminho é achar a deny na bucket policy, na SCP ou em outra camada.\n- **Falta de permissão** (deny implícito): nenhuma Allow casa. Também `403 AccessDenied`, o que confunde quem debuga.\n- **Objeto inexistente, sem `s3:ListBucket`**: o S3 devolve `403 AccessDenied` em vez de `404`, para não revelar a existência do objeto. Com `s3:ListBucket` concedido, o mesmo GET devolve `404 NoSuchKey`.\n\nNa prática de troubleshooting: 403 em objeto que existe é permissão ou deny; 403 em objeto que não existe sem ListBucket é comportamento normal do serviço. Confundir os dois leva horas de caça ao deny inexistente."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: o GET retorna 403 num objeto que nunca existiu. Não há deny nenhum; falta `s3:ListBucket` para o S3 poder responder 404."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Simulador reproduz allow e deny sem executar nada, mas ignora SCPs e políticas de recurso de alguns serviços.\n- Access Analyzer prova propriedades e aponta recursos compartilhados fora da zona de confiança, com findings por região ou por organização.\n- Unused access findings sustentam cortes de permissão por evidência de não uso.\n- CloudTrail registra o AccessDenied; mensagens codificadas abrem com decode-authorization-message.\n- No S3, 403 pode ser deny, falta de permissão ou objeto inexistente sem ListBucket."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual ferramenta aponta recursos como buckets S3 e chaves KMS compartilhados com entidades fora da zona de confiança da conta ou organização?",
                        "difficulty": "facil",
                        "explanation": "O IAM Access Analyzer gera findings de acesso externo analisando políticas de recurso. Inspector avalia vulnerabilidades de carga de trabalho, Macie encontra dados sensíveis no S3 e o simulador testa decisões de política.",
                        "options": [
                            {
                                "text": "IAM Access Analyzer",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Inspector",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Macie",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM Policy Simulator",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Antes de publicar uma role nova, o time quer saber se ela pode chamar s3:PutObject em um bucket, sem executar a operação de fato. Qual ferramenta atende?",
                        "difficulty": "facil",
                        "explanation": "O Policy Simulator avalia a decisão sem promover a chamada, mostrando allowed ou denied e a statement que decidiu. CloudTrail registra o que já aconteceu, Access Analyzer olha compartilhamento externo e GuardDuty detecta ameaças.",
                        "options": [
                            {
                                "text": "IAM Policy Simulator",
                                "isCorrect": true
                            },
                            {
                                "text": "IAM Access Analyzer",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon GuardDuty",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um GET em um objeto que NÃO existe no bucket retorna 403 AccessDenied, embora o objeto simplesmente não esteja lá. O que explica o comportamento?",
                        "difficulty": "medio",
                        "explanation": "Sem a permissão s3:ListBucket, o S3 não confirma nem nega a existência do objeto e responde 403 para não vazar informação. Com ListBucket concedida, o mesmo pedido devolve 404 NoSuchKey; criptografia e deny não explicam o caso do objeto inexistente.",
                        "options": [
                            {
                                "text": "Sem s3:ListBucket, o S3 não confirma existência",
                                "isCorrect": true
                            },
                            {
                                "text": "O bucket exige SSE-KMS e falta kms:Decrypt ao principal",
                                "isCorrect": false
                            },
                            {
                                "text": "Existe um deny explícito na bucket policy do bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "A sessão usada expirou durante a transferência do GET",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O Policy Simulator devolve allowed, mas a chamada real da API falha com AccessDenied. Qual a causa mais provável dessa divergência?",
                        "difficulty": "medio",
                        "explanation": "O simulador avalia as políticas do principal e não considera SCPs, políticas de VPC endpoint e políticas de recurso de alguns serviços, então pode ser mais permissivo que a realidade. Região de execução e expiração de credencial são falhas de operação, não de avaliação de política.",
                        "options": [
                            {
                                "text": "SCPs e políticas de recurso fora da simulação",
                                "isCorrect": true
                            },
                            {
                                "text": "As credenciais em cache estavam expiradas na hora",
                                "isCorrect": false
                            },
                            {
                                "text": "O simulador rodou em região diferente do recurso",
                                "isCorrect": false
                            },
                            {
                                "text": "A API avalia a política apenas no primeiro uso",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A auditoria pede uma lista contínua de roles, políticas, chaves e ações que ninguém está usando, para cortar permissões com evidência. Qual recurso gera esses findings?",
                        "difficulty": "dificil",
                        "explanation": "O unused access analyzer do Access Analyzer produz findings contínuos de acesso não usado, de identidades a ações granulares. O credential report cobre só IAM users, o Access Advisor mostra último uso por serviço sem findings automáticos e CloudTrail Lake exige query manual do histórico.",
                        "options": [
                            {
                                "text": "Unused access findings do Access Analyzer",
                                "isCorrect": true
                            },
                            {
                                "text": "O credential report da conta AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "O IAM Access Advisor de cada política",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma query recorrente no CloudTrail Lake",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 3 - Detecção e monitoramento",
        "aulas": [
            {
                "titulo": "CloudTrail: a trilha de auditoria",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# CloudTrail: a trilha de auditoria\n\nSe a pergunta da prova é \"quem fez o quê, quando e de onde\", a resposta começa no CloudTrail. No SCS-C03 ele aparece menos como arquivo para decorar e mais como ferramenta para configurar: qual tipo de evento capturar, em quais contas e regiões, com qual garantia de integridade e com qual reação em tempo quase real. Esta aula monta esse leque de decisões, a base do domínio de Detection, que pesa 16% do exame."
                    },
                    {
                        "type": "quote",
                        "value": "A prova removeu \"formato e componentes do log\" do conteúdo cobrado: não cai decoreba de campos do JSON. O que cai é decisão: tipo de evento, custo, centralização à prova de desligamento e prova de integridade."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Eventos de gestão e eventos de dados\n\nO CloudTrail registra duas famílias principais de atividade:\n\n- **Eventos de gestão** (management events): operações no plano de controle, como `CreateTrail`, `AttachRolePolicy`, `RunInstances` e `CreateVpc`. Cobrem leitura e escrita, e a primeira cópia desses eventos em cada região não gera custo.\n- **Eventos de dados** (data events): operações no plano de dados, de alto volume, como `GetObject` e `PutObject` em objetos do S3, `Invoke` em funções Lambda e `GetItem`/`PutItem` em itens do DynamoDB. Não são registrados por padrão, são cobrados por evento e devem ser ligados com critério.\n\nA pegadinha clássica é achar que ligar o CloudTrail já dá auditoria de download de arquivo. Sem evento de dados, o `GetObject` no bucket sensível não aparece em lugar nenhum."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo de evento\",\"Plano\",\"Exemplos de API\",\"Cobrança\"],[\"Eventos de gestão\",\"controle da conta\",\"CreateTrail, AttachRolePolicy, RunInstances\",\"primeira cópia por região sem custo\"],[\"Eventos de dados\",\"dados em si\",\"GetObject, Invoke, GetItem\",\"cobrados por evento registrado\"],[\"Eventos de insight\",\"anomalias de API\",\"picos de write-only da conta\",\"proteção opcional por trail\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Multi-region trail: uma trail pra todas as regiões\n\nUma **trail** é a configuração que entrega os eventos num bucket do S3, opcionalmente também no CloudWatch Logs. Uma trail **single-region** grava só os eventos da região onde mora; uma **multi-region trail** grava os eventos de todas as regiões num único destino.\n\nO console já cria a trail como multi-região por padrão, e é a escolha certa em quase todo cenário de segurança: ataque raramente respeita a região onde você opera. A entrega de arquivos acontece tipicamente em minutos, várias vezes por hora, com prefixo organizado por conta, região e data."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Organization trail: auditoria central da empresa\n\nCom **AWS Organizations**, dá pra criar uma **organization trail** na conta de gerenciamento: ela se aplica automaticamente a todas as contas membro, entrega tudo num bucket central do time de segurança, e as contas membro apenas enxergam, sem poder apagar nem desligar.\n\nÉ a resposta padrão quando o enunciado pede auditoria central \"que os times de aplicação não consigam desligar\". Cada conta membro pode manter trails próprias além da organization trail; o que ela não pode é interferir na trail da organização."
                    },
                    {
                        "type": "quote",
                        "value": "\"Central, todas as contas, todas as regiões, ninguém desliga\": organization trail criada na conta de gerenciamento. Se o enunciado contar que cada time criou trail na própria conta, a auditoria tem buraco: quem apaga a trail apaga o rastro."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Integridade e proteção da entrega\n\nDuas garantias diferentes, que a prova cobra separadas:\n\n- **Log file validation**: a trail gera arquivos **digest** a cada hora com hash de cada arquivo entregue. Com `aws cloudtrail validate-logs`, você prova que nenhum arquivo foi alterado, movido ou apagado desde a entrega. É a resposta pra \"o auditor quer prova de que ninguém mexeu nos logs\".\n- **SSE-KMS no bucket**: os arquivos são cifrados com chave da sua conta; sem permissão de `Decrypt` na política da chave, o conteúdo não é lido. Resolve confidencialidade, não integridade.\n\nComplemento clássico: bucket policy que nega `s3:DeleteObject` e, em cenários extremos, MFA Delete no bucket de logs."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Trail de organization, multi-região, com validação e SSE-KMS\naws cloudtrail create-trail \\\n  --name auditoria-central \\\n  --s3-bucket-name logs-auditoria-central \\\n  --is-multi-region-trail \\\n  --is-organization-trail \\\n  --enable-log-file-validation \\\n  --kms-key-id alias/auditoria \\\n  --profile conta-gestao\n\n# Trail criada por CLI nao comeca sozinha\naws cloudtrail start-logging --name auditoria-central\n\n# Prova de integridade da janela auditada\naws cloudtrail validate-logs \\\n  --trail-arn arn:aws:cloudtrail:sa-east-1:111122223333:trail/auditoria-central \\\n  --start-time 2026-11-01T00:00:00Z \\\n  --end-time 2026-11-30T23:59:59Z\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. EventBridge: reagindo à chamada de API\n\nCada evento gravado também vai pro **Amazon EventBridge**, em média em poucos minutos, sem esperar o arquivo agregado no S3. Uma regra com `source` igual a `aws.cloudtrail` e um pattern de detalhe (usuário root, `StopLogging`, chamada específica) dispara SNS, Lambda ou Step Functions.\n\nÉ a peça de tempo quase real do CloudTrail: alerta e até contenção enquanto o arquivo ainda nem chegou ao bucket."
                    },
                    {
                        "type": "text",
                        "value": "## 6. CloudTrail Lake em uma passada\n\nO **CloudTrail Lake** é a camada de consulta: eventos vão pra um **event data store**, guardados no formato OCSF (voltaremos a ele na aula 5), com retenção configurável em anos e consulta por SQL direto no console ou CLI, pagando pela ingestão e pelo armazenamento.\n\nUse quando a pergunta for \"consultar eventos de API dos últimos dois anos com SQL, sem montar tabelas sobre arquivos no S3\". Pra auditoria fria e barata, a entrega em arquivos no S3 consultados com Athena continua válida; o Lake troca esse trabalho por custo de ingestão."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Gestão captura o plano de controle; dados captura `GetObject`, `Invoke`, `GetItem`: cobrados, ligados com critério.\n- Multi-region por padrão; organization trail pra centralizar todas as contas à prova de desligamento.\n- Log file validation prova integridade; SSE-KMS protege confidencialidade: não confunda.\n- EventBridge dá reação em minutos; CloudTrail Lake dá SQL sobre anos de eventos."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma empresa com 60 contas na AWS Organizations precisa de um registro de auditoria central e à prova de desligamento: todas as contas, todas as regiões, entregues num único bucket do time de segurança. Qual configuração atende?",
                        "difficulty": "facil",
                        "explanation": "A organization trail criada na conta de gerenciamento se aplica a todas as contas e regiões, entrega num bucket central e as contas membro não conseguem desligar. Trails criadas conta por conta deixam cada dono apagar o próprio registro, e o Event history cobre só 90 dias sem entrega central. CloudWatch Logs é log de aplicação, não auditoria de API.",
                        "options": [
                            {
                                "text": "Organization trail criada na conta de gerenciamento",
                                "isCorrect": true
                            },
                            {
                                "text": "Trail single-region criada separadamente em cada conta membro",
                                "isCorrect": false
                            },
                            {
                                "text": "Depurar o Event history do console conta por conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Enviar os logs da aplicação pro CloudWatch Logs em cada região",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual tipo de evento do CloudTrail registra operações como `GetObject` e `PutObject` em objetos do S3 e a invocação de funções Lambda?",
                        "difficulty": "facil",
                        "explanation": "Operações no plano de dados sobre recursos individuais são eventos de dados, não registrados por padrão e cobrados quando habilitados. Eventos de gestão cobrem o plano de controle, como `CreateBucket`, e eventos de insight analisam anomalias. O Config registra configuração de recurso, não chamada de API.",
                        "options": [
                            {
                                "text": "Eventos de gestão",
                                "isCorrect": false
                            },
                            {
                                "text": "Eventos de insight",
                                "isCorrect": false
                            },
                            {
                                "text": "Eventos de dados",
                                "isCorrect": true
                            },
                            {
                                "text": "Eventos de configuração registrados pelo Config",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time ligou eventos de dados para todos os buckets da conta e a fatura do CloudTrail explodiu. A auditoria de verdade só precisa cobrir três buckets com dados de clientes. Qual ação resolve o custo mantendo a auditoria necessária?",
                        "difficulty": "medio",
                        "explanation": "Eventos de dados são cobrados por evento registrado e o volume do S3 é o que mais dói; os advanced event selectors permitem gravar só os buckets que importam. Desligar a trail abre buraco de auditoria; gzip e região do bucket não mudam a cobrança por evento; o Athena resume o gasto depois de ele acontecer.",
                        "options": [
                            {
                                "text": "Limitar os eventos de dados aos três buckets com advanced event selectors",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar a trail nos fins de semana pra reduzir o volume gravado",
                                "isCorrect": false
                            },
                            {
                                "text": "Manter tudo ligado e criar uma consulta agendada no Athena para resumir o gasto",
                                "isCorrect": false
                            },
                            {
                                "text": "Comprimir os arquivos entregues com gzip antes de gravar no S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um auditor exige prova de que os arquivos de log do CloudTrail não foram alterados nem apagados desde a entrega. Qual recurso fornece essa prova?",
                        "difficulty": "medio",
                        "explanation": "O log file validation gera arquivos digest a cada hora com hash dos entregues, e o comando validate-logs confere a cadeia e aponta alteração, exclusão ou ausência. SSE-KMS cifra o repouso mas não prova integridade; a bucket policy dificulta apagar sem detectar; a replicação só copia o problema pra outra região.",
                        "options": [
                            {
                                "text": "Ligar log file validation e rodar validate-logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Cifrar o bucket de destino com SSE-KMS e rotação de chave",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma bucket policy que nega s3:DeleteObject e s3:PutObject",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicar o bucket de logs para uma segunda região",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa alertar e reagir em minutos quando acontecer login de root no console. Esperar o arquivo agregado no S3 não é opção. Qual peça entrega o evento em tempo quase real?",
                        "difficulty": "dificil",
                        "explanation": "O CloudTrail publica cada evento no EventBridge em poucos minutos em média, sem esperar o arquivo no S3, e a regra dispara SNS ou Lambda. Athena e CloudTrail Lake consultam depois da entrega; Logs Insights é pra logs de aplicação, não pra eventos de API.",
                        "options": [
                            {
                                "text": "Regra do EventBridge sobre o evento do CloudTrail",
                                "isCorrect": true
                            },
                            {
                                "text": "Consulta agendada no Athena sobre o bucket da trail",
                                "isCorrect": false
                            },
                            {
                                "text": "CloudWatch Logs Insights no grupo de logs da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Query do CloudTrail Lake agendada a cada quinze minutos",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "GuardDuty: detecção de ameaças",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# GuardDuty: detecção de ameaças\n\nO GuardDuty é o serviço de detecção de ameaças gerenciado: sem agentes, sem servidores, sem regras pra escrever. Ele analisa as fontes de telemetria da conta, cruza com inteligência de ameaças e machine learning e produz **findings** com severidade. Na prova, ele é a resposta padrão pra \"detectar comportamento anômalo\"."
                    },
                    {
                        "type": "quote",
                        "value": "Decore o trio nativo: eventos de gestão do CloudTrail, VPC flow logs e logs de DNS. As proteções adicionais (S3, EKS, RDS, malware no EBS) são itens separados que a prova cobra um a um."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As fontes de telemetria\n\nAo habilitar o GuardDuty, ele já passa a consumir, por conta própria:\n\n- **Eventos de gestão do CloudTrail**: base do perfil comportamental de cada identidade, com dados de login e uso de API.\n- **VPC flow logs**: comunicação de rede das instâncias e interfaces, acessados diretamente pelo serviço, sem você configurar entrega.\n- **Logs de DNS**: resolução de nomes das cargas na VPC, essenciais pra achar comando e controle e exfiltração.\n\nAlém disso, o serviço cruza tudo com **feeds de inteligência de ameaças** mantidos pela AWS e por terceiros parceiros, listas de IPs e domínios maliciosos conhecidos."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte\",\"O que revela\",\"Como entra\"],[\"Eventos de gestão do CloudTrail\",\"uso de credenciais e APIs\",\"nativa, sem configuração\"],[\"VPC flow logs\",\"comunicação suspeita de rede\",\"acesso direto do serviço\"],[\"Logs de DNS\",\"comando e controle por nome\",\"acesso direto do serviço\"],[\"Eventos de dados do S3\",\"acesso anômalo a objetos\",\"proteção S3 opcional\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Findings e severidade\n\nCada detecção vira um **finding** com tipo, severidade de 0.1 a 8.9 (baixa até 3.9, média de 4.0 a 6.9, alta de 7.0 a 8.9) e detalhes do recurso envolvido.\n\nOs tipos clássicos que a prova usa em cenário:\n\n- **Uso anômalo de credencial**: a mesma chave usada de dois lugares incompatíveis no tempo, o famoso impossible travel. O conceito é comportamental: o perfil de uso da identidade é a linha de base, e o desvio vira finding.\n- **Credencial de instância usada de fora**: segredo do IAM role da EC2 reaparecendo em outro lugar.\n- **Crypto mining, port scanning, exfiltração por DNS e reconhecimento** de rede.\n\nExistem findings de exemplo (sample findings) pra testar o pipeline de resposta sem incidente real."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Proteções adicionais, uma a uma\n\n- **S3 Protection**: analisa eventos de dados do S3 pra detectar acesso anômalo a buckets e objetos, inclusive de identidades não autorizadas dentro da conta.\n- **EKS Protection**: agrega análise dos audit logs do EKS e do runtime dos pods.\n- **RDS Protection**: analisa tentativas de login nas bases pra achar força bruta e acesso anômalo.\n- **Malware protection for EBS**: varre volumes anexados a instâncias EC2 quando há comportamento suspeito, sem instalar antivírus.\n\nCada proteção aumenta cobertura e custo; a prova descreve o sintoma, como \"varrer volume por malware sem agente\", e espera o nome da proteção."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Trusted IP list e threat IP list\n\nDuas listas com efeitos opostos:\n\n- **Trusted IP list**: IPs que você considera legítimos, como parceiro de penteste e escritório remoto. O GuardDuty **suprime** findings originados dessas fontes.\n- **Threat IP list**: IPs que você sabe serem maliciosos. Qualquer atividade vinda dessas origens **gera** finding.\n\nInverter as duas é a pegadinha: quem quer calar o ruído do penteste sobe trusted IP list, não threat IP list."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Multi-account com administrador delegado\n\nCom AWS Organizations, você designa um **administrador delegado** do GuardDuty na conta de segurança. Ele gerencia todas as contas membro de um só console: habilita o serviço e as proteções em lote, vê findings centralizados e organiza a resposta.\n\nÉ o padrão de prova pra \"habilitar detecção de ameaças em todas as contas da organization com gestão central\"."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resposta automática: EventBridge e Lambda\n\nTodo finding é publicado no EventBridge em minutos. Uma regra com `source` igual a `aws.guardduty`, filtrando severidade e tipo, dispara uma função Lambda ou runbook do SSM que contém: revogar a chave de acesso, isolar a instância, trocar o security group.\n\nEsse trio GuardDuty, EventBridge e Lambda é a resposta de \"conter em minutos sem intervenção humana\" que aparece em toda prova de segurança."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"source\": [\"aws.guardduty\"],\n  \"detail-type\": [\"GuardDuty Finding\"],\n  \"detail\": {\n    \"severity\": [{ \"numeric\": [\">=\", 7] }],\n    \"type\": [\"UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration\"]\n  }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Fontes nativas: CloudTrail de gestão, VPC flow logs e DNS; proteções extras são itens separados.\n- Findings com severidade 0.1 a 8.9; comportamento anômalo de credencial é o achado clássico.\n- Trusted IP list suprime finding; threat IP list gera.\n- Multi-account com administrador delegado; resposta automática com EventBridge e Lambda."
                    }
                ],
                "questions": [
                    {
                        "statement": "Os logs mostram a mesma chave de acesso sendo usada em São Paulo e, nove minutos depois, em outro continente, com APIs que o usuário nunca havia chamado. Qual serviço levanta esse alerta de comportamento impossível?",
                        "difficulty": "facil",
                        "explanation": "O GuardDuty constrói o perfil comportamental das credenciais a partir dos eventos de gestão do CloudTrail e emite finding de uso anômalo, o cenário de impossible travel. O Inspector varre vulnerabilidades de software; o Detective entra depois, pra investigar; o Security Hub consolida findings.",
                        "options": [
                            {
                                "text": "Amazon GuardDuty",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Inspector",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Detective",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Security Hub",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual fonte de telemetria o GuardDuty já analisa por padrão, sem o time habilitar ou configurar entrega de log nenhum além do próprio serviço?",
                        "difficulty": "facil",
                        "explanation": "O GuardDuty acessa diretamente os logs de DNS e os VPC flow logs da conta; nada precisa ser entregue a ele. Access logs do ALB, logs de aplicação no CloudWatch e métricas não são fonte nativa do serviço.",
                        "options": [
                            {
                                "text": "Logs de DNS da VPC",
                                "isCorrect": true
                            },
                            {
                                "text": "Access logs do Application Load Balancer",
                                "isCorrect": false
                            },
                            {
                                "text": "Grupos de logs do CloudWatch da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Métricas de bytes do NAT Gateway",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Depois de um finding de comportamento suspeito numa instância EC2, o time quer varredura automática de malware nos volumes anexados, sem instalar antivírus nem manter agente. Qual proteção do GuardDuty atende?",
                        "difficulty": "medio",
                        "explanation": "A malware protection for EBS varre os volumes anexados quando o GuardDuty detecta comportamento suspeito, sem agente instalado. As proteções de RDS, EKS e S3 olham login de banco, cargas de contêiner e acesso a objetos, respectivamente.",
                        "options": [
                            {
                                "text": "Malware protection para volumes EBS",
                                "isCorrect": true
                            },
                            {
                                "text": "Runtime Monitoring dos workloads de EKS",
                                "isCorrect": false
                            },
                            {
                                "text": "Proteção de tentativas de login no RDS",
                                "isCorrect": false
                            },
                            {
                                "text": "Proteção de eventos de dados no S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um penteste autorizado está disparando findings de reconhecimento no GuardDuty a partir dos IPs do fornecedor. Como eliminar esse ruído sem perder os demais findings?",
                        "difficulty": "medio",
                        "explanation": "A trusted IP list marca aqueles IPs como confiáveis e o GuardDuty deixa de gerar findings originados deles, mantendo o resto da detecção ativa. A threat IP list faz o oposto, gera finding; suspender o serviço cega a conta inteira; filtrar por severidade descarta sinais de valor.",
                        "options": [
                            {
                                "text": "Subir uma trusted IP list com os IPs do fornecedor",
                                "isCorrect": true
                            },
                            {
                                "text": "Subir uma threat IP list com os IPs do fornecedor",
                                "isCorrect": false
                            },
                            {
                                "text": "Suspender o GuardDuty durante a janela do teste",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtrar por severidade e ignorar findings baixos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um finding de severidade alta indica credencial comprometida. O time quer conter em minutos sem intervenção humana: revogar a chave e isolar o recurso. Qual arquitetura é o padrão?",
                        "difficulty": "dificil",
                        "explanation": "O GuardDuty publica os findings no EventBridge em minutos; uma regra por severidade e tipo dispara Lambda ou SSM que revoga credenciais em segundos. Consulta Athena tem latência de arquivo; alarme do CloudWatch apenas avisa; o Detective é ferramenta de investigação, não de contenção.",
                        "options": [
                            {
                                "text": "Regra do EventBridge que dispara Lambda de contenção",
                                "isCorrect": true
                            },
                            {
                                "text": "Consulta Athena agendada a cada hora sobre o bucket do CloudTrail",
                                "isCorrect": false
                            },
                            {
                                "text": "Alarme do CloudWatch na contagem de findings com ação de email",
                                "isCorrect": false
                            },
                            {
                                "text": "Painel do Detective monitorado pelo plantão de segurança",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Security Hub: consolidando findings",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Security Hub: consolidando findings\n\nDetectar é fácil, juntar é o problema: GuardDuty num console, Inspector em outro, Macie num terceiro, mais os produtos de terceiros da empresa. O **AWS Security Hub** é o consolidador: recebe tudo no formato comum ASFF, pontua a conta contra standards e vira o painel único do time de segurança."
                    },
                    {
                        "type": "quote",
                        "value": "Security Hub é a palavra mágica \"consolidar\". Se o enunciado pede visão única de achados de vários serviços e de terceiros, com score de conformidade, é ele."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Um formato comum: o ASFF\n\nO **AWS Security Finding Format (ASFF)** padroniza título, severidade, recurso afetado e remediação sugerida. Serviços AWS como GuardDuty, Inspector, Macie, Firewall Manager e IAM Access Analyzer publicam nativamente; produtos de terceiros usam a API de integração com `BatchImportFindings` e aparecem no mesmo painel.\n\nCom tudo num formato só, dá pra priorizar por severidade, filtrar por recurso e acionar automação sem um conector por fonte."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fonte\",\"Exemplo de finding\"],[\"GuardDuty\",\"acesso anômalo de credencial\"],[\"Inspector\",\"CVE crítico em instância EC2\"],[\"Macie\",\"dado pessoal exposto em bucket do S3\"],[\"Terceiro via API\",\"bloqueio suspeito no firewall parceiro\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Standards, controls e score\n\nO Security Hub avalia a conta contra **standards**, coleções de **controls**, boas práticas verificadas por recurso:\n\n- **AWS Foundational Security Best Practices (FSBP)**: o standard da própria AWS, habilitado por padrão.\n- **CIS AWS Foundations Benchmark**: o benchmark externo que auditor adora, habilitável em segundos.\n- Standards de setores, como PCI DSS, disponíveis conforme a região.\n\nCada control gera finding de pass ou fail. O **security score** do standard é o percentual de controles aprovados, a régua que a diretoria acompanha; **insights** agrupam findings por tema, como buckets públicos e MFA desativado."
                    },
                    {
                        "type": "quote",
                        "value": "Conformidade contínua de configuração se resolve com AWS Config e Security Hub. O AWS Audit Manager foi encerrado: se aparecer em opção de prova, não é a resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Multi-account e agregação central\n\nComo os demais serviços de segurança, o Security Hub trabalha com **administrador delegado** na conta de segurança: ele enxerga e gerencia as contas membro, e a configuração central padroniza quais standards rodam em cada conta e região.\n\nOs findings da conta de aplicação nascem já centralizados na visão de segurança: o time de aplicação não precisa exportar nada, e ninguém abre console conta por conta pra montar relatório."
                    },
                    {
                        "type": "text",
                        "value": "## 4. EventBridge, custom actions e remediação\n\nTodo finding do Security Hub vai pro EventBridge, e **custom actions** no console transformam um clique em evento: encaminhar, abrir ticket, disparar runbook.\n\nA remediação automática clássica: regra do EventBridge que filtra o finding do control, por exemplo bucket S3 público no FSBP, e dispara um **runbook do SSM Automation** ou uma Lambda que corrige a configuração. Importante: o Security Hub detecta, agrega e pontua, não corrige sozinho; quem corrige é a automação que você conecta."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Habilitar o Security Hub com os standards padrão (FSBP incluso)\naws securityhub enable-security-hub --enable-default-standards\n\n# Listar standards disponíveis na região\naws securityhub describe-standards \\\n  --query 'Standards[?contains(Name, `CIS`)].[Name,StandardsArn]' --output text\n\n# Inscrever a conta num standard adicional\naws securityhub batch-enable-standards --standards-subscription-requests \\\n  StandardsArn=arn:aws:securityhub:sa-east-1::standards/cis-aws-foundations-benchmark/v/1.2.0\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Security Hub consolida findings de serviços AWS e de terceiros no formato ASFF.\n- FSBP e CIS são os standards cobrados; o score é o percentual de controles aprovados.\n- Administrador delegado e configuração central resolvem o multi-account.\n- Remediação não é nativa: EventBridge com runbook do SSM ou Lambda."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time de segurança quer um único painel com os achados do GuardDuty, do Inspector e do Macie, além dos produtos de terceiros da empresa, todos num formato comum. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "O Security Hub é o consolidador: recebe findings de serviços AWS e de terceiros no formato ASFF num painel único. Detective investiga, Config audita configuração de recursos, CloudWatch cuida de métricas e logs de operação.",
                        "options": [
                            {
                                "text": "AWS Security Hub",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Detective",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Config",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon CloudWatch",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O auditor pede avaliação contínua do CIS AWS Foundations Benchmark, com resultado por control e score acompanhado mês a mês. Onde habilitar?",
                        "difficulty": "facil",
                        "explanation": "O Security Hub mantém o CIS AWS Foundations Benchmark como standard pronto, com findings por control e score por percentual de aprovação. O GuardDuty detecta ameaças, não conformidade de benchmark; Inspector e CloudWatch não avaliam o CIS.",
                        "options": [
                            {
                                "text": "Security Hub, no standard CIS",
                                "isCorrect": true
                            },
                            {
                                "text": "GuardDuty, nas listas de ameaças",
                                "isCorrect": false
                            },
                            {
                                "text": "Inspector, nas regras de rede",
                                "isCorrect": false
                            },
                            {
                                "text": "CloudWatch, no painel do benchmark",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O painel mostra score de 72% no standard FSBP de uma conta. O que o número significa exatamente?",
                        "difficulty": "medio",
                        "explanation": "O score é o percentual de controles do standard em estado aprovado naquela conta; os 28% restantes têm ao menos um finding de fail. Não mede cobertura de contas nem redução de risco, e não muda com o volume de findings de detecção de ameaças.",
                        "options": [
                            {
                                "text": "Percentual de controles do standard em estado aprovado",
                                "isCorrect": true
                            },
                            {
                                "text": "Percentual das contas da organization que enviaram findings",
                                "isCorrect": false
                            },
                            {
                                "text": "Percentual de recursos cobertos pelo delegated admin",
                                "isCorrect": false
                            },
                            {
                                "text": "Redução percentual do risco desde a avaliação anterior",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma organization com 40 contas quer visão central dos findings de segurança de todas, sem abrir console conta por conta. Qual configuração é a padrão?",
                        "difficulty": "medio",
                        "explanation": "O Security Hub com administrador delegado na conta de segurança gerencia as contas membro e agrega os findings de todas numa visão única. Replicar buckets do GuardDuty é montagem manual frágil; SCP não exporta findings; script sobre tags não dá painel nem formato comum.",
                        "options": [
                            {
                                "text": "Administrador delegado com configuração central",
                                "isCorrect": true
                            },
                            {
                                "text": "Replicar os buckets do GuardDuty pra conta de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "SCP que obriga times a exportar findings toda semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Tags de conta consultadas por script no SQL do Athena",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um control do FSBP aponta um bucket S3 público. O time quer corrigir automaticamente assim que o finding surgir, sem humano no meio. Qual padrão atende?",
                        "difficulty": "dificil",
                        "explanation": "O finding do Security Hub chega ao EventBridge; uma regra que filtra o control dispara runbook do SSM Automation ou Lambda que aplica a correção, como bloquear o acesso público. Não existe botão de correção automática no Security Hub; score e alarme apenas informam, não remediaram.",
                        "options": [
                            {
                                "text": "Regra do EventBridge acionando runbook do SSM Automation",
                                "isCorrect": true
                            },
                            {
                                "text": "Habilitar a correção automática nativa do painel do Security Hub",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultar o score diário e abrir chamado pro time de dados",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar alarme de CloudWatch no número de findings do control",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Inspector e Macie",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Inspector e Macie\n\nDuas ferramentas de descoberta que a prova adora cruzar: o **Amazon Inspector** acha falha no software, vulnerabilidade e CVE, em EC2, ECR e Lambda; o **Amazon Macie** acha dado sensível no conteúdo dos objetos do S3. Um varre o que roda, o outro varre o que está guardado."
                    },
                    {
                        "type": "quote",
                        "value": "Se o enunciado fala CVE, pacote desatualizado, imagem de contêiner ou dependência: Inspector. Se fala PII, dado pessoal e classificação de sensibilidade em bucket: Macie."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Inspector: varredura contínua sem agente\n\nO Inspector moderno varre continuamente, sem instalar nada nas instâncias: pra EC2 ele conversa com o **SSM Agent**, que já vem nas AMIs mantidas pela AWS, e cruza o inventário de software com bancos de vulnerabilidade. Basta habilitar o serviço por conta e região.\n\nNão existe mais histórico de \"agente clássico do Inspector\" pra baixar: se uma opção de prova mandar instalar agente na mão, ela está desatualizada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Alvo\",\"Quando varre\",\"O que acha\"],[\"EC2\",\"contínuo, via SSM Agent\",\"CVE de sistema operacional e pacotes\"],[\"ECR\",\"no push e de forma contínua depois\",\"CVE nas camadas da imagem\"],[\"Lambda\",\"contínuo, conforme o código muda\",\"CVE no código e nas dependências\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. ECR no push e Lambda no código\n\nPra **ECR**, o Inspector varre a imagem empurrada e continua reavaliando conforme novas vulnerabilidades são divulgadas: o achado aparece sem ninguém reagendar nada.\n\nPra **Lambda**, a varredura cobre o código da função e o grafo de dependências do pacote, apontando bibliotecas com CVE conhecido. O achado aponta a função, o pacote afetado e a versão corrigida disponível."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Findings por CVE, com score\n\nCada achado carrega o identificador do CVE, o **score CVSS** com severidade e o recurso afetado. A triagem começa pelo crítico em recurso exposto, e os findings seguem pro Security Hub e pro EventBridge, entrando no mesmo fluxo de automação das aulas anteriores.\n\nA pergunta de priorização da prova é estável: entre dois achados, o que compromete recurso público com score alto vem primeiro."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Macie: dado sensível no S3\n\nO Macie faz **descoberta e classificação** do conteúdo dos objetos do S3:\n\n- **Identificadores gerenciados**: padrões mantidos pela AWS pra dados pessoais comuns, como e-mail e número de cartão.\n- **Identificadores customizados**: regex e palavras-chave da sua política, como código de projeto e formato interno de documento.\n\nJobs de descoberta varrem buckets inteiros ou por amostragem, e o resultado ranqueia os buckets por sensibilidade, com findings por tipo de dado encontrado. A descoberta automática contínua aprende onde vale rodar job completo."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Inspector x Macie na prova\n\nA distinção cobrada em uma linha: **Inspector varre software em busca de vulnerabilidade; Macie varre conteúdo em busca de dado sensível**.\n\nCenário típico de privacidade: \"onde estamos guardando dado pessoal de clientes\" é Macie. \"Nossa imagem de contêiner tem pacote vulnerável\" é Inspector. Um não substitui o outro, e os dois alimentam o Security Hub com findings no ASFF."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cobertura do Inspector (EC2, ECR e Lambda) na conta\naws inspector2 list-coverage --max-results 20\n\n# Achados críticos abertos\naws inspector2 list-findings \\\n  --filter-criteria '{\"severity\":[{\"comparison\":\"EQUALS\",\"value\":\"CRITICAL\"}]}' \\\n  --max-results 10\n\n# Job pontual do Macie num bucket de dados de clientes\naws macie2 create-classification-job --job-type ONE_TIME \\\n  --name audit-pii-clientes \\\n  --s3-job-definition '{\"bucketDefinitions\":[{\"accountId\":\"111122223333\",\"bucketName\":\"dados-clientes\"}]}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Inspector: EC2 via SSM Agent, ECR no push com reescaneamento, Lambda em código e dependências.\n- Findings por CVE com score CVSS, priorizados por severidade e exposição.\n- Macie: identificadores gerenciados e customizados, jobs de descoberta, ranking de sensibilidade.\n- Vulnerabilidade de software é Inspector; dado sensível no S3 é Macie."
                    }
                ],
                "questions": [
                    {
                        "statement": "Imagens empurradas pro Amazon ECR precisam ser varridas automaticamente por vulnerabilidades no momento do push, e reavaliadas quando novas CVEs surgem. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "O Inspector varre a imagem do ECR no push e continua reavaliando as camadas conforme vulnerabilidades são divulgadas. Macie procura dado sensível, GuardDuty detecta ameaças de comportamento, Security Hub consolida achados.",
                        "options": [
                            {
                                "text": "Amazon Inspector",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Macie",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon GuardDuty",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Security Hub",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de privacidade precisa descobrir em quais buckets do S3 há dados pessoais de clientes, como e-mails e números de documentos, e classificar a sensibilidade de cada um. Qual serviço?",
                        "difficulty": "facil",
                        "explanation": "O Macie examina o conteúdo dos objetos do S3 com identificadores de dado pessoal e classifica a sensibilidade dos buckets. Inspector varre software, Detective investiga comportamento, Config audita configuração de recurso.",
                        "options": [
                            {
                                "text": "Amazon Macie",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Inspector",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Detective",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Config",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A frota EC2 precisa de varredura contínua de vulnerabilidades sem instalar agente adicional nas instâncias. Como o Inspector acessa o inventário de software?",
                        "difficulty": "medio",
                        "explanation": "O Inspector moderno conversa com o SSM Agent, já presente nas AMIs mantidas pela AWS, sem instalar nada extra. O agente clássico do Inspector é passado; contêiner lado a lado e API de metadados não são mecanismo de varredura do serviço.",
                        "options": [
                            {
                                "text": "Através do SSM Agent já presente nas instâncias",
                                "isCorrect": true
                            },
                            {
                                "text": "Instalando o agente clássico do Inspector por script de boot",
                                "isCorrect": false
                            },
                            {
                                "text": "Através de um contêiner lado a lado em cada instância",
                                "isCorrect": false
                            },
                            {
                                "text": "Expondo a API de metadados pra varredura externa",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Funções Lambda com dependências desatualizadas precisam gerar achados de CVE no código da função e nos pacotes que ela importa. Qual varredura cobre esse caso?",
                        "difficulty": "medio",
                        "explanation": "A varredura de Lambda do Inspector cobre o código da função e o grafo de dependências, apontando o pacote e a versão corrigida. A varredura de ECR olha imagem de contêiner; CloudWatch Lambda Insights é métrica de runtime; security group não é objeto de varredura de CVE.",
                        "options": [
                            {
                                "text": "A varredura de código e dependências do Lambda",
                                "isCorrect": true
                            },
                            {
                                "text": "A varredura de imagem de contêiner no repositório ECR",
                                "isCorrect": false
                            },
                            {
                                "text": "A varredura de rede do security group da função",
                                "isCorrect": false
                            },
                            {
                                "text": "O perfil de runtime do CloudWatch Lambda Insights",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Auditoria de privacidade: a empresa tem milhares de objetos espalhados em dezenas de buckets e precisa ranquear onde existe dado pessoal de verdade no conteúdo dos arquivos. Qual abordagem atende?",
                        "difficulty": "dificil",
                        "explanation": "Jobs de descoberta do Macie examinam o conteúdo dos objetos com identificadores gerenciados e customizados e ranqueiam os buckets por sensibilidade. Athena sobre inventário olha nomes e metadados, não conteúdo; Inspector varre software das instâncias; o standard CIS checa configuração do bucket, não o que está dentro dele.",
                        "options": [
                            {
                                "text": "Jobs de descoberta do Macie com identificadores gerenciados e customizados",
                                "isCorrect": true
                            },
                            {
                                "text": "Consultas no Athena sobre o inventário de buckets procurando nomes suspeitos",
                                "isCorrect": false
                            },
                            {
                                "text": "Varredura contínua do Inspector nos servidores que acessam os buckets",
                                "isCorrect": false
                            },
                            {
                                "text": "Ativar o standard CIS do Security Hub e acompanhar os controles de S3",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Detective, CloudWatch e o formato OCSF na borda",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Detective, CloudWatch e o formato OCSF na borda\n\nA detecção levantou o finding; agora o ciclo precisa de três reforços: investigar o que aconteceu (Detective), operar métricas, logs e alarmes (CloudWatch, com mascaramento de dado sensível) e padronizar a telemetria de segurança num esquema aberto (OCSF), inclusive na borda, com regras de WAF de terceiros. Esta aula fecha o módulo com esse mapa."
                    },
                    {
                        "type": "quote",
                        "value": "Pergunta de prova: aprofundar, operar ou normalizar? Detective aprofunda o incidente, CloudWatch opera o dia a dia, OCSF (com Security Lake e CloudTrail Lake) padroniza a telemetria."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Detective: o grafo de comportamento\n\nO **Amazon Detective** constrói um **behavior graph**, grafo de comportamento, a partir dos findings do GuardDuty, dos eventos do CloudTrail e dos VPC flow logs das contas membro. O pré-requisito clássico é ter o GuardDuty habilitado.\n\nNa prática, você abre o finding no Detective e vê o principal suspeito conectado a tudo que ele tocou: chamadas de API, recursos, endereços, janelas de tempo e comparativos do que é normal praquela identidade. É a resposta de \"qual o escopo do incidente\", depois da detecção."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A divisão do trabalho na investigação\n\n- **GuardDuty** detecta e emite o finding.\n- **Detective** aprofunda: escopo, relações e linha de base de comportamento.\n- **CloudTrail Lake** responde consultas pontuais por SQL, como quais chamadas de API esse usuário fez nesses dois anos.\n- **EventBridge e Lambda** contêm em tempo quase real.\n\nA prova mistura os quatro no mesmo enunciado; separe o verbo, detectar, investigar, consultar ou conter, e o serviço aparece."
                    },
                    {
                        "type": "text",
                        "value": "## 3. CloudWatch: métricas, logs e alarmes\n\nO **CloudWatch** é a casa da operação: **métricas** dos serviços e customizadas, **logs** centralizados da aplicação, **Logs Insights** pra consultas rápidas, **metric filters** que transformam padrão em log de métrica e **alarmes** que cruzam limiares com ações de SNS, Auto Scaling e EC2.\n\nNo SCS-C03, o CloudWatch aparece menos como painel bonito e mais como peça de detecção: alarme em queda suspeita de tráfego, filtro de métrica contando negativas de autorização, log de aplicação alimentando a investigação."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Data protection do CloudWatch Logs\n\nLogs de aplicação engolem dado que não devia: e-mail, cartão, token. A **proteção de dados** do CloudWatch Logs varre na ingestão com **detectores gerenciados**, tipos de dado pessoal prontos, e **mascara** os valores na visualização e na entrega, com política por grupo de logs e registro de auditoria do que foi detectado.\n\nMascaramento não é cifração: `SSE-KMS` protege o dado em repouso, mas quem tem permissão de leitura do log vê o valor em claro. A prova cobra a diferença."
                    },
                    {
                        "type": "quote",
                        "value": "\"Console compartilhado não pode exibir cartão em texto claro\" é data protection com masking, não SSE-KMS. Um resolve exibição, o outro resolve repouso."
                    },
                    {
                        "type": "text",
                        "value": "## 5. OCSF: um esquema aberto pra telemetria de segurança\n\nO **Open Cybersecurity Schema Framework (OCSF)** é um esquema aberto que normaliza evento de segurança de qualquer fonte num formato comum. Na AWS, ele aparece em dois lugares:\n\n- **CloudTrail Lake**: os event data stores guardam os eventos já em OCSF.\n- **Amazon Security Lake**: centraliza telemetria de serviços AWS, de várias contas e regiões, e de fontes de terceiros, normalizando tudo em OCSF e entregando parquet no seu bucket S3, pronto pro SIEM e pro Athena.\n\nÉ o acordo novo da prova: quando o enunciado falar em unificar eventos de segurança de fontes diferentes num esquema padrão, a resposta é OCSF, com o Security Lake como o serviço que faz a ingestão normalizada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Regras de WAF de terceiros na borda\n\nO **AWS WAF** protege CloudFront, ALB, API Gateway e outros pontos de borda com regras próprias e managed rule groups da AWS. A peça que entrou no acordo do SCS-C03: **managed rule groups de terceiros**, assinados no AWS Marketplace, escritos e mantidos por fabricantes de segurança.\n\nVocê assina o rule group do fornecedor, aplica na web ACL e as regras são atualizadas por ele, sem escrever regex nem acompanhar indicadores de comprometimento. É a resposta de \"bloqueio na borda com inteligência curada por especialista, sem manter regras internas\"."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta do enunciado\",\"Serviço\"],[\"Qual o escopo e quem interagiu com quem?\",\"Detective\"],[\"Volume de erros cruzou o limiar?\",\"CloudWatch\"],[\"Unificar telemetria num esquema aberto?\",\"OCSF com Security Lake\"],[\"Bloquear na borda com regra de fabricante?\",\"WAF com rule group de terceiros\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Mascaramento de dado pessoal num grupo de logs\naws logs put-data-protection-policy \\\n  --log-group-name /prod/api \\\n  --policy-document '{\n    \"Name\": \"mascara-cartao-e-email\",\n    \"Version\": \"2021-06-01\",\n    \"Statement\": [\n      {\n        \"Sid\": \"audit\",\n        \"DataIdentifier\": [\"EmailAddress\", \"CreditCardNumber\"],\n        \"Operation\": {\n          \"Audit\": {\n            \"FindingsDestination\": {\n              \"CloudWatchLogs\": { \"LogGroup\": \"/prod/auditoria-pii\" }\n            }\n          }\n        }\n      },\n      {\n        \"Sid\": \"redact\",\n        \"DataIdentifier\": [\"EmailAddress\", \"CreditCardNumber\"],\n        \"Operation\": { \"Deidentify\": { \"MaskConfig\": {} } }\n      }\n    ]\n  }'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Detective aprofunda o finding num grafo de comportamento sobre GuardDuty, CloudTrail e flow logs.\n- CloudWatch opera: métricas, Logs Insights e alarmes; data protection mascara dado pessoal na exibição.\n- OCSF normaliza telemetria: CloudTrail Lake guarda em OCSF, Security Lake centraliza AWS e terceiros.\n- WAF aceita managed rule groups de terceiros do Marketplace na borda."
                    }
                ],
                "questions": [
                    {
                        "statement": "Depois de um finding do GuardDuty sobre uma credencial suspeita, o analista precisa do mapa de comportamento: com quais recursos, endereços e identidades o usuário interagiu nas últimas semanas. Qual serviço aprofunda assim?",
                        "difficulty": "facil",
                        "explanation": "O Detective constrói o grafo de comportamento a partir de GuardDuty, CloudTrail e VPC flow logs, mostrando escopo e relações do incidente. Inspector varre software, Security Hub consolida achados, CloudWatch opera métricas e logs.",
                        "options": [
                            {
                                "text": "Amazon Detective",
                                "isCorrect": true
                            },
                            {
                                "text": "Amazon Inspector",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Security Hub",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon CloudWatch",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Logs de aplicação exibidos em consoles compartilhados não podem expor números de cartão em texto claro. Qual recurso do CloudWatch Logs atende?",
                        "difficulty": "facil",
                        "explanation": "A proteção de dados do CloudWatch Logs varre na ingestão e mascara os valores na visualização e na entrega, com auditoria do detectado. SSE-KMS protege o repouso mas quem lê o log vê o valor; bucket privado não muda o console; filtro de métrica conta sem esconder.",
                        "options": [
                            {
                                "text": "Data protection com masking de identificadores",
                                "isCorrect": true
                            },
                            {
                                "text": "Cifração SSE-KMS do grupo de logs com chave da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Entrega dos logs num bucket privado com bloqueio MFA",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtro de métrica que conta ocorrências de cartão por minuto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O SOC quer eventos de segurança da AWS e de um firewall de terceiro num mesmo esquema aberto e normalizado, pronto pro SIEM da empresa. Qual caminho?",
                        "difficulty": "medio",
                        "explanation": "O Security Lake centraliza telemetria de serviços AWS e de fontes parceiras normalizando tudo no formato OCSF, entregue em parquet no S3. Logs Insights consulta sem normalizar; trails só cobrem eventos de API; parse próprio com Athena é construir à mão o que o OCSF já padroniza.",
                        "options": [
                            {
                                "text": "Security Lake normalizando tudo em OCSF",
                                "isCorrect": true
                            },
                            {
                                "text": "CloudWatch Logs Insights com queries por fonte",
                                "isCorrect": false
                            },
                            {
                                "text": "Trails separadas por fonte entregues no mesmo bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Conversores customizados com Athena sobre o S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer bloqueio de ataques na borda com regras curadas por um fabricante de segurança, sem escrever nem manter assinaturas próprias. O que assinar?",
                        "difficulty": "medio",
                        "explanation": "Managed rule groups de terceiros, assinados no AWS Marketplace e aplicados na web ACL do WAF, são escritos e atualizados pelo fabricante. Regras próprias com regex são exatamente o trabalho manual que o cenário descarta; Shield Advanced cobre DDoS, não regras de aplicação.",
                        "options": [
                            {
                                "text": "Managed rule groups de terceiros no Marketplace",
                                "isCorrect": true
                            },
                            {
                                "text": "Regras personalizadas com regex mantidas pelo time",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Shield Advanced com engenheiro do suporte",
                                "isCorrect": false
                            },
                            {
                                "text": "Network Firewall com assinaturas do repositório público",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa consultar com SQL dois anos de eventos de API de um usuário específico, sem servidor de consulta e sem montar tabelas sobre arquivos no S3. Qual recurso mantém esses eventos consultáveis o tempo todo?",
                        "difficulty": "dificil",
                        "explanation": "O CloudTrail Lake cria event data stores, já em OCSF, com retenção configurável em anos e consulta por SQL, pagando por ingestão e armazenamento. O Event history do console cobre só 90 dias; o Detective não é ferramenta de query SQL; Logs Insights é pra logs de aplicação.",
                        "options": [
                            {
                                "text": "Event data store do CloudTrail Lake",
                                "isCorrect": true
                            },
                            {
                                "text": "O Event history do console com filtro por usuário",
                                "isCorrect": false
                            },
                            {
                                "text": "O grafo de comportamento exportado do Detective",
                                "isCorrect": false
                            },
                            {
                                "text": "Consultas agendadas do CloudWatch Logs Insights",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 4 - Infraestrutura e borda",
        "aulas": [
            {
                "titulo": "VPC: security groups e NACLs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# VPC: security groups e NACLs\n\nA primeira linha de defesa de uma carga de trabalho na AWS não é um produto que se compra: é o desenho de rede que você faz na VPC. Duas ferramentas controlam o tráfego nesse território, o security group e a network ACL, e a prova SCS-C03 cobra a diferença entre elas em quase todo cenário de infraestrutura. Esta aula fixa o modelo mental que separa os dois."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três contrastes: **stateful contra stateless**, **nível de instância contra nível de sub-rede** e **só regras allow contra allow e deny**. Security group é stateful, liga na instância e apenas permite; NACL é stateless, liga na sub-rede e permite e nega."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Duas camadas com papéis diferentes\n\nTodo pacote que entra ou sai de uma instância EC2 atravessa duas barreiras em sequência:\n\n- O **security group (SG)** é anexado ao **ENI**, a interface de rede da instância. Lambda, RDS e outros serviços com ENI também recebem SG. É um firewall **stateful**: quando uma conexão é permitida, o tráfego de retorno dela é liberado automaticamente, sem regra extra.\n- A **network ACL (NACL)** é anexada à **sub-rede** e vale para todos os recursos dentro dela. É um firewall **stateless**: cada pacote é avaliado isoladamente, e o retorno de uma conexão precisa de regra própria pra passar.\n\nA diferença de estado é a que gera mais questões: no SG você libera a ida e a volta vem junto; na NACL você precisa pensar nos dois sentidos, incluindo as portas efêmeras."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Security group\",\"NACL\"],[\"Nível\",\"ENI da instância, Lambda, RDS\",\"Sub-rede inteira\"],[\"Estado\",\"Stateful, retorno liberado sozinho\",\"Stateless, retorno precisa de regra\"],[\"Regras\",\"Só allow, não existe deny\",\"Allow e deny\"],[\"Avaliação\",\"Todas as regras se somam\",\"Em ordem numérica, a primeira que casa define\"],[\"Retorno de conexão\",\"Automático\",\"Exige liberar portas efêmeras\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Security group em detalhe\n\nO SG avalia **todas as regras antes de decidir**: não há ordem nem prioridade, o tráfego que casa com qualquer regra de allow passa. Como só existem regras de allow, o SG serve pra **permitir** tráfego, nunca pra negar algo especificamente. O que não casa com nenhuma regra é descartado por padrão.\n\nO recurso mais cobrado é a **referência cruzada**: uma regra de SG pode apontar o **ID de outro security group** como origem em vez de um CIDR. O SG da aplicação libera a porta 443 vinda do SG do balanceador, e pronto: se o IP do balanceador muda, nada quebra. A referência atravessa contas via VPC peering e funciona com prefix lists.\n\nOutros pontos que a prova cita: mudanças em SG aplicam em segundos nas conexões existentes e novas; o SG default permite comunicação entre instâncias que o compartilham; e o limite de regras por SG é uma cota do serviço, consultável no Service Quotas."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Cria o SG da camada de aplicação\naws ec2 create-security-group \\\n  --group-name app-pedidos \\\n  --description \"Camada de aplicacao do servico de pedidos\" \\\n  --vpc-id vpc-0a1b2c3d4e5f6a7b8\n\n# Entrada de HTTPS referenciando o SG do ALB, sem CIDR duro\naws ec2 authorize-security-group-ingress \\\n  --group-id sg-0111222333444a5b6 \\\n  --protocol tcp \\\n  --port 443 \\\n  --source-group sg-099a8b7c6d5e4f3g2\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. NACL em detalhe\n\nA NACL avalia regras **numeradas em ordem crescente, e a primeira que casa com o pacote define o veredito**, mesmo que uma regra posterior diga o contrário. Você avalia em ordem: regra 10 primeiro, depois 20, e assim até a regra `*`, que fecha a lista.\n\nDois comportamentos decorados pela prova:\n\n- A **NACL default permite todo** o tráfego de entrada e saída. Ela nasce aberta pra não quebrar a VPC no primeiro dia.\n- Uma **NACL customizada nega todo** o tráfego até você adicionar regras, incluindo a regra que libera o tráfego de retorno da sub-rede.\n\nComo é stateless, a resposta de um servidor volta pro cliente na **porta efêmera de origem** (faixa alta de portas TCP que o cliente escolheu ao abrir a conexão). A NACL de saída do servidor precisa liberar essa faixa, tipicamente de 1024 a 65535, pro CIDR do cliente."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: o enunciado pede pra **bloquear um IP ou CIDR específico** que está atacando a sub-rede. Security group não tem regra deny; a resposta é uma entrada **deny de número baixo na NACL** associada à sub-rede."
                    },
                    {
                        "type": "text",
                        "value": "## 4. NACL como camada contra IP malicioso\n\nO caso de uso que justifica manter a NACL no desenho: um IP conhecido está varrendo sua sub-rede pública e você quer barrar na borda da sub-rede, antes que qualquer instância processe o pacote.\n\nA receita: adicionar na NACL uma regra **deny** com **número menor** que as regras de allow existentes. Como a avaliação para na primeira regra que casa, o deny com número baixo vence qualquer allow genérico que venha depois.\n\nEsse é o padrão de defesa em profundidade cobrado: SG com regras mínimas por camada de aplicação, NACL com bloqueios grosseiros por sub-rede, e os dois juntos cobrindo falhas um do outro."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Bloqueia o IP malicioso com regra de número baixo na NACL da sub-rede\naws ec2 create-network-acl-entry \\\n  --network-acl-id acl-0c1d2e3f4a5b6c7d8 \\\n  --rule-number 10 \\\n  --protocol -1 \\\n  --rule-action deny \\\n  --cidr-block 203.0.113.45/32\n\n# protocol -1 significa todos os protocolos; a regra 10 é avaliada\n# antes de qualquer allow de número maior na mesma NACL\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- SG: stateful, nível de ENI, só allow, todas as regras avaliadas em conjunto, aceita referência a outro SG.\n- NACL: stateless, nível de sub-rede, allow e deny, avaliação numérica em ordem, exige portas efêmeras.\n- Bloquear IP específico é trabalho de NACL; microssegmentação por camada é trabalho de SG.\n- NACL default nasce aberta; NACL custom nasce fechada."
                    }
                ],
                "questions": [
                    {
                        "statement": "O time de operações detectou o IP `203.0.113.45` fazendo varredura de portas contra a sub-rede pública e precisa bloquear todo o tráfego desse endereço na sub-rede. Qual alteração atende ao requisito?",
                        "difficulty": "facil",
                        "explanation": "Apenas a NACL aceita regras deny, e ela atua no nível da sub-rede, que é exatamente o escopo pedido. Uma regra deny de número baixo na NACL vence qualquer allow posterior porque a avaliação para na primeira regra que casa. O security group não possui regra deny, e blackhole na route table bloqueia destino, não origem.",
                        "options": [
                            {
                                "text": "Adicionar uma regra deny de número baixo na NACL da sub-rede",
                                "isCorrect": true
                            },
                            {
                                "text": "Adicionar uma regra deny no security group das instâncias da sub-rede",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma rota blackhole para o IP na route table da sub-rede",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o security group default por um novo sem regras de entrada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma instância tem security group que permite saída HTTPS pra internet. Um cliente externo inicia uma conexão TLS com a instância, que é permitida. Como o tráfego de RETORNO dessa conexão é tratado?",
                        "difficulty": "facil",
                        "explanation": "O security group é stateful: conexão permitida em um sentido libera o retorno automaticamente, sem regra adicional. A alternativa das portas efêmeras descreve a NACL, que é stateless e avalia cada pacote isoladamente.",
                        "options": [
                            {
                                "text": "É liberado automaticamente porque o SG é stateful",
                                "isCorrect": true
                            },
                            {
                                "text": "Precisa de regra de entrada liberando a faixa de portas efêmeras",
                                "isCorrect": false
                            },
                            {
                                "text": "É negado até existir regra explícita pro IP do cliente no SG",
                                "isCorrect": false
                            },
                            {
                                "text": "Depende da NACL da sub-rede permitir o retorno da conexão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma aplicação em sub-rede privada só pode receber tráfego HTTPS do ALB que vive na sub-rede pública, e o time quer que a liberação continue válida mesmo se o IP do balanceador mudar. Como escrever a regra?",
                        "difficulty": "medio",
                        "explanation": "Referenciar o SG do balanceador na regra de entrada do SG da aplicação amarra a permissão à identidade da origem, não ao IP, e sobrevive a mudanças de IP. Liberar o CIDR da sub-rede pública quebraria se o balanceador mudasse de sub-rede, e NACL é camada de sub-rede, não o mecanismo indicado aqui.",
                        "options": [
                            {
                                "text": "Regra de entrada no SG da app com origem no SG do ALB",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra de entrada no SG da app com o CIDR da sub-rede pública",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra na NACL da sub-rede privada liberando o IP do balanceador",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra de saída no SG do ALB com destino no CIDR da sub-rede privada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma NACL tem, nesta ordem de números: regra 80 com deny de TCP 443 vindo de `0.0.0.0/0`, regra 100 com allow de todo o tráfego e regra `*` com deny de todo o tráfego. Um pacote HTTPS chega de um cliente qualquer. Qual o resultado?",
                        "difficulty": "medio",
                        "explanation": "A NACL avalia as regras em ordem numérica crescente e para na primeira que casa: a 80 casa com qualquer origem e nega o pacote, e as regras 100 e `*` nem são consultadas. Dizer que o allow genérico prevalece ignora a ordem de avaliação, que é o ponto central das NACLs.",
                        "options": [
                            {
                                "text": "Negado pela regra 80, a primeira que casa com o pacote",
                                "isCorrect": true
                            },
                            {
                                "text": "Permitido pela regra 100, que autoriza todo o tráfego",
                                "isCorrect": false
                            },
                            {
                                "text": "Negado pela regra asterisco, que tem prioridade sobre as demais",
                                "isCorrect": false
                            },
                            {
                                "text": "Permitido, pois o allow posterior sobrepõe o deny anterior na NACL",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma NACL customizada de uma sub-rede de servidores web tem apenas: entrada liberando TCP 443 de `0.0.0.0/0` e saída liberando TCP 443 pra `0.0.0.0/0`. Os clientes externos iniciam conexões de portas altas aleatórias, mas ninguém consegue carregar as páginas. Qual ajuste resolve mantendo o princípio do menor privilégio?",
                        "difficulty": "dificil",
                        "explanation": "A NACL é stateless: a resposta do servidor volta pro cliente na porta efêmera de origem, então a saída precisa liberar a faixa alta de portas TCP pro CIDR dos clientes. A entrada na 443 já está correta, e o problema não está no security group, pois sem a NACL liberar o retorno nada chega ao SG.",
                        "options": [
                            {
                                "text": "Liberar na saída a faixa de portas efêmeras TCP pro CIDR do cliente",
                                "isCorrect": true
                            },
                            {
                                "text": "Liberar na entrada a faixa de portas efêmeras TCP de qualquer origem",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar a regra de saída 443 por uma regra que libere todo o tráfego",
                                "isCorrect": false
                            },
                            {
                                "text": "Adicionar no SG dos servidores a porta 443 como origem da conexão",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "AWS Network Firewall e inspeção de rede",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# AWS Network Firewall e inspeção de rede\n\nSecurity groups e NACLs filtram por IP, porta e protocolo, camadas 3 e 4, e nada mais. Quando o requisito é inspecionar conteúdo, filtrar domínios de saída ou rodar regras de IPS dentro da VPC, entra o AWS Network Firewall: um firewall gerenciado que você posiciona na própria rede e escala com ela. Esta aula cobre o serviço e o padrão de rota que faz o tráfego realmente passar por ele."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o mecanismo mais que o produto: o tráfego só é inspecionado se a **tabela de rotas** apontar pro **endpoint do firewall**. E o cenário multi-account pede **AWS Firewall Manager** distribuindo a política de firewall."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que SG e NACL não bastam\n\nFiltrar por 5-tuple (origem, destino, protocolo, portas) não enxerga o conteúdo do pacote. Requisitos comuns que SG e NACL não atendem:\n\n- Bloquear acesso de saída a **domínios específicos**, como exfiltração pra um servidor de comando e controle.\n- Rodar **assinaturas de IPS** contra exploits conhecidos no payload.\n- Fazer inspeção profunda com regras abertas do ecossistema Suricata.\n\nO Network Firewall entrega isso como serviço gerenciado: você cria um **firewall** associado à VPC, o serviço implanta um **endpoint por AZ** nas sub-redes que você escolher, e você anexa uma **firewall policy** com grupos de regras stateless e stateful. Sem instância de firewall pra patchear, sem escala pra planejar."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Grupos de regras stateless e stateful\n\nA firewall policy combina dois tipos de grupo, e a prova confunde os dois de propósito:\n\n- **Stateless rule groups**: avaliação por 5-tuple, pacote a pacote, sem memória de conexão, com ações `forward` ou `drop`. Igualzinha à lógica de NACL, com a diferença de estar no caminho de inspeção centralizado.\n- **Stateful rule groups**: com memória de conexão, inspecionam o conteúdo. Três formas: o **Suricata compatible IPS rule set**, onde você escreve regras na linguagem do Suricata e escolhe ação como `pass`, `drop` ou `alert`; a **domain list**, que permite ou nega domínios por nome, resolvida pelo próprio firewall; e as regras stateful do tipo 5-tuple simples.\n\nCada grupo stateful opera em uma ordem definida na política, e a ação padrão da política (`drop` ou `forward`) decide o destino do tráfego que não casou com regra nenhuma."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"Tipo\",\"O que faz\"],[\"Stateless rule group\",\"Stateless\",\"Casa 5-tuple pacote a pacote com forward ou drop\"],[\"Suricata IPS rules\",\"Stateful\",\"Regras compatíveis com Suricata inspecionando conteúdo\"],[\"Domain list\",\"Stateful\",\"Permite ou nega domínios por nome no tráfego de saída\"],[\"Firewall policy\",\"Contêiner\",\"Combina os grupos e define as ações padrão do firewall\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O tráfego só é inspecionado se a rota mandar\n\nO Network Firewall não intercepta nada sozinho: ele expõe endpoints, e quem direciona o tráfego pra eles é você na **tabela de rotas**. O padrão clássico de inspeção de saída usa sub-redes dedicadas:\n\n1. A sub-rede de carga tem rota default apontando pro **endpoint do firewall** na mesma AZ.\n2. A sub-rede do firewall tem rota default apontando pro **NAT gateway** (ou pro IGW, na entrada).\n3. Assim, saída pra internet percorre carga, firewall, NAT, internet, e volta pelo mesmo caminho.\n\nComo o endpoint é **por AZ**, a arquitetura de referência replica a sub-rede de firewall em cada AZ da VPC pra não cruzar tráfego entre zonas nem criar ponto único de falha."
                    },
                    {
                        "type": "code",
                        "value": "```text\n# Regra Suricata que bloqueia upload de credenciais pra domínio suspeito\ndrop tls $HOME_NET any -> $EXTERNAL_NET any (\\n  tls.sni; content:\"exemplo-malicioso.com\";\\n  msg:\"Bloqueia exfiltracao para dominio malicioso\";\\n  sid:1000001; rev:1;)\n\n# Regra Suricata que derruba user-agent conhecido de scanner\nalert http $EXTERNAL_NET any -> $HOME_NET any (\\n  http.user_agent; content:\"sqlmap\";\\n  msg:\"Scanner sqlmap detectado na entrada\";\\n  sid:1000002; rev:1;)\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Hub-and-spoke e Firewall Manager\n\nEm landing zones multi-account, a inspeção costuma ser **centralizada**: uma VPC de inspeção (hub) conecta as VPCs de carga (spokes) por transit gateway, e o Network Firewall do hub filtra tudo que atravessa a malha. As VPCs spoke não têm rota pra internet, só pro hub, e o firewall vira o único ponto de saída da organização.\n\nPra operar firewall em dezenas de contas, entra o **AWS Firewall Manager**, que exige **AWS Organizations** e uma conta designada como administrador de firewall. Com ele você define a política uma vez e ela é aplicada às contas e VPCs do escopo escolhido, com remediação automática de recursos fora de conformidade. O Firewall Manager gerencia Network Firewall, web ACLs do WAF, proteções do Shield Advanced, security groups comuns e grupos de regras de Network Firewall, sempre de forma centralizada."
                    },
                    {
                        "type": "quote",
                        "value": "Cenário que se repete na prova: várias contas na Organizations precisam da MESMA política de firewall, sem configurar conta por conta. A resposta é Firewall Manager, não copiar a política manualmente."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- Network Firewall é gerenciado, vive na sua VPC e inspeciona o que SG e NACL não veem: domínios e conteúdo.\n- Stateless avalia 5-tuple; stateful lembra a conexão e aceita regras compatíveis com Suricata.\n- A tabela de rotas direciona o tráfego ao endpoint do firewall, um por AZ.\n- Multi-account: política central em hub de inspeção, distribuída pelo Firewall Manager."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma empresa precisa filtrar o tráfego de SAÍDA da VPC por nome de domínio, bloqueando acesso a sites de comando e controle, com serviço gerenciado e sem manter instâncias de firewall. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "O Network Firewall oferece domain list stateful que permite ou nega domínios por nome, como serviço gerenciado dentro da VPC. O WAF filtra HTTP na borda de aplicações específicas e não é filtro de rede geral, e a NACL não enxerga domínios, apenas 5-tuple.",
                        "options": [
                            {
                                "text": "AWS Network Firewall com domain list stateful",
                                "isCorrect": true
                            },
                            {
                                "text": "NACL com regras deny para os IPs resolvidos dos domínios",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS WAF com web ACL anexada ao ALB da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Security group de saída com deny para o CIDR do domínio",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um firewall do Network Firewall foi implantado na VPC com política correta, mas o tráfego de saída das instâncias continua chegando à internet sem passar pela inspeção. Qual é a causa mais provável?",
                        "difficulty": "medio",
                        "explanation": "O firewall não intercepta tráfego por si: as sub-redes de carga precisam de rota apontando para o endpoint do firewall, que então segue para o NAT ou IGW. Se a rota default continua indo direto ao NAT, o firewall fica fora do caminho por mais correta que seja a política.",
                        "options": [
                            {
                                "text": "A route table da sub-rede ainda aponta direto pro NAT gateway",
                                "isCorrect": true
                            },
                            {
                                "text": "A firewall policy não tem regra stateful de saída configurada",
                                "isCorrect": false
                            },
                            {
                                "text": "O security group da instância libera a saída antes do firewall",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta anexar a web ACL do WAF ao endpoint do firewall",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação descreve corretamente um grupo de regras STATELESS do Network Firewall?",
                        "difficulty": "medio",
                        "explanation": "Regras stateless avaliam cada pacote isoladamente pelo 5-tuple, sem memória de conexão, com ações forward ou drop, e por isso costumam exigir regras nos dois sentidos. Memória de conexão, inspeção de conteúdo e regras Suricata são características dos grupos stateful.",
                        "options": [
                            {
                                "text": "Avalia o 5-tuple de cada pacote sem lembrar a conexão",
                                "isCorrect": true
                            },
                            {
                                "text": "Escreve regras na sintaxe Suricata inspecionando o payload",
                                "isCorrect": false
                            },
                            {
                                "text": "Resolve nomes de domínio do tráfego de saída em tempo real",
                                "isCorrect": false
                            },
                            {
                                "text": "Libera automaticamente o retorno das conexões permitidas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma organização com 40 contas AWS precisa que todo o tráfego entre VPCs de carga e internet passe por inspeção central de firewall, com a MESMA política aplicada em todas as contas e remediação automática de VPCs fora de conformidade. Qual combinação atende?",
                        "difficulty": "dificil",
                        "explanation": "O padrão pedido é hub-and-spoke com VPC de inspeção central ligada por transit gateway, e o Firewall Manager distribuindo a política de Network Firewall para as contas da Organizations, com remediação automática. Replicar firewalls manualmente por conta não escala nem remedia, e WAF com Shield atuam na camada de aplicação, não na de rede.",
                        "options": [
                            {
                                "text": "VPC de inspeção central com Firewall Manager distribuindo a política",
                                "isCorrect": true
                            },
                            {
                                "text": "Firewall do Network Firewall criado manualmente em cada conta da org",
                                "isCorrect": false
                            },
                            {
                                "text": "WAF com web ACL global replicada para cada conta por script próprio",
                                "isCorrect": false
                            },
                            {
                                "text": "Shield Advanced com health checks em cada VPC das contas membros",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer bloquear requisições cujo user-agent indica o scanner `sqlmap` dentro do tráfego HTTP inspecionado pelo Network Firewall. Qual recurso escreve essa regra?",
                        "difficulty": "facil",
                        "explanation": "Inspeção de conteúdo HTTP com correspondência em campos como user-agent é o território das regras compatíveis com Suricata em grupo stateful. Domain list filtra por nome de domínio e o grupo stateless só enxerga 5-tuple, sem payload.",
                        "options": [
                            {
                                "text": "Suricata IPS rules em um grupo stateful",
                                "isCorrect": true
                            },
                            {
                                "text": "Domain list em um grupo de regras stateful",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra 5-tuple em um grupo de regras stateless",
                                "isCorrect": false
                            },
                            {
                                "text": "Prefix list anexada à firewall policy do firewall",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "PrivateLink e endpoints VPC",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# PrivateLink e endpoints VPC\n\nSem endpoints, uma instância sem IP público fala com o S3 pela internet, via NAT gateway. O tráfego sai da rede da AWS e volta, com custo de NAT e superfície de exposição. Os VPC endpoints revertem isso: conexão privada, dentro da malha da AWS, entre sua VPC e serviços da AWS ou serviços seus hospedados em outra conta. Esta aula separa os dois tipos de endpoint e a diferença para VPC peering."
                    },
                    {
                        "type": "quote",
                        "value": "Decore a divisão: **gateway endpoint** é só pra S3 e DynamoDB, entra como rota na tabela e não tem custo; **interface endpoint** é um ENI com IP privado, serve quase todos os serviços da AWS e serviços próprios via PrivateLink, e é cobrado por hora e por GB."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O problema que os endpoints resolvem\n\nO cenário clássico de prova: instâncias em sub-rede privada precisam ler um bucket S3. Sem endpoint, a saída atravessa NAT gateway e internet pública:\n\n- Custo de processamento de dados do NAT e de transferência.\n- Tráfego de serviço exposto à lógica de internet, com endereços públicos no caminho.\n- Dependência de um componente que vira ponto único de saída.\n\nCom endpoint, o mesmo acesso acontece por **conexão privada dentro da AWS**: o tráfego não sai da malha, o endereço resolvido é privado e a política de acesso fica no seu controle com IAM e endpoint policy juntas."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Gateway endpoint: S3 e DynamoDB\n\nO **gateway endpoint** existe para exatamente dois serviços: **Amazon S3 e DynamoDB**. Não cria ENI nem IP: ele aparece como uma **rota na tabela de rotas** apontando para a prefix list do serviço. O tráfego que casaria com a rota de internet agora segue pelo gateway, sem NAT e sem sair da rede da AWS.\n\nPontos que a prova cobra:\n\n- **Sem custo** adicional pelo endpoint em si.\n\n- Só atende consumo **dentro da própria VPC**: tráfego que chega por peering, VPN ou Direct Connect não usa esse atalho, cenário que pede interface endpoint.\n- Suporta **endpoint policy**, que restringe ações e recursos acessíveis por ele.\n- É redundante por natureza em cada AZ da VPC, por ser rota, não appliance."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Interface endpoint: ENI com IP privado\n\nO **interface endpoint** serve a maioria dos serviços da AWS com API pública: KMS, CloudWatch, STS, CloudTrail, Secrets Manager, SQS, SNS, ECS, ECR e o próprio S3, entre outros. A mecânica:\n\n- O serviço provisiona um **ENI com IP privado** nas sub-redes que você escolher (uma por AZ pra alta disponibilidade).\n- Com o **private DNS** habilitado, o nome público do serviço, como `kms.sa-east-1.amazonaws.com`, resolve direto pro IP privado do endpoint. A aplicação nem percebe a mudança.\n- Cada endpoint tem **custo por hora e por GB processado**, e não substitui IAM: credenciais seguem sendo checadas no serviço de destino.\n\nO mesmo mecanismo expõe **serviços seus**: você hospeda um Network Load Balancer na sua conta, cria um **endpoint de serviço** com PrivateLink, e consumidores de outras contas criam interface endpoints pra consumir seu serviço com IP privado, sem peering nem internet."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Gateway endpoint\",\"Interface endpoint\"],[\"Serviços\",\"Só S3 e DynamoDB\",\"Quase todos os serviços AWS e serviços próprios\"],[\"Mecanismo\",\"Rota na tabela de rotas com prefix list\",\"ENI com IP privado nas suas sub-redes\"],[\"Custo\",\"Sem custo\",\"Cobrado por hora e por GB processado\"],[\"DNS\",\"Não usa, é puramente rota\",\"Private DNS resolve o nome público pro IP privado\"],[\"Acesso externo\",\"Só de dentro da própria VPC\",\"Acessível via VPN, Direct Connect e peering\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Endpoint policy: a válvula do endpoint\n\nTodo endpoint aceita uma **endpoint policy**, um documento IAM que restringe o que passa por ele. Sem política customizada, o default é acesso total do principal que invoca, ainda sujeito às políticas IAM do chamador. Com política, você limita por ação e por recurso.\n\nO padrão de prova é o gateway endpoint de S3 com política que permite ler apenas um bucket específico: mesmo que uma credencial vazada na VPC tente abrir outro bucket pelo endpoint, a política do endpoint barra antes do S3. É camada extra em cima do IAM, não substituto dele."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"SomenteLeituraDoBucketVendas\",\n      \"Effect\": \"Allow\",\n      \"Principal\": { \"AWS\": \"*\" },\n      \"Action\": [\"s3:GetObject\", \"s3:ListBucket\"],\n      \"Resource\": [\n        \"arn:aws:s3:::vendas-curadas\",\n        \"arn:aws:s3:::vendas-curadas/*\"\n      ]\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. PrivateLink contra VPC peering\n\nA comparação que encerra a aula:\n\n- **VPC peering** conecta duas redes inteiras: rotas são propagadas entre VPCs, qualquer recurso de um lado alcança qualquer recurso do outro se as rotas e security groups permitirem. Não é transitivo, e os blocos CIDR das duas VPCs **não podem se sobrepor**.\n- **PrivateLink** expõe **um serviço específico** por trás de um NLB, consumido via interface endpoint com IP privado. Não propaga rotas, não exige CIDR compatível entre as VPCs, não dá ao consumidor visão da sua rede além daquele endpoint.\n\nNa prova, quando o cenário diz expor um serviço pra outra conta **com IP privado e sem abrir peering entre as redes**, a resposta é PrivateLink. Quando o cenário pede conectividade ampla entre VPCs, é peering ou transit gateway."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: o enunciado diz que as VPCs envolvidas têm blocos CIDR sobrepostos e ainda assim é preciso consumir um serviço da outra conta. Peering está fora de questão; PrivateLink resolve porque não depende de roteamento entre as redes."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Gateway endpoint: S3 e DynamoDB, rota na tabela, sem custo, consumo só dentro da VPC.\n- Interface endpoint: ENI com IP privado, private DNS, cobrado, serve serviços AWS e próprios.\n- Endpoint policy restringe ações e recursos do tráfego que usa o endpoint.\n- PrivateLink expõe um serviço com IP privado sem peering e sem sobreposição de CIDR."
                    }
                ],
                "questions": [
                    {
                        "statement": "Instâncias em uma sub-rede privada precisam ler objetos de um bucket S3, e o time quer eliminar o tráfego pela internet e o custo do NAT gateway, sem custo adicional de endpoint. Qual solução atende?",
                        "difficulty": "facil",
                        "explanation": "O gateway endpoint de S3 entra como rota na tabela de rotas e direciona o tráfego do bucket pela malha privada da AWS sem cobrança pelo endpoint. O interface endpoint também privatiza o acesso mas tem custo por hora e por GB, e o NAT gateway é exatamente o custo que se quer eliminar.",
                        "options": [
                            {
                                "text": "Gateway endpoint para S3 na VPC",
                                "isCorrect": true
                            },
                            {
                                "text": "Interface endpoint para S3 com private DNS",
                                "isCorrect": false
                            },
                            {
                                "text": "NAT gateway na sub-rede privada do bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "VPC peering com a VPC do serviço S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa oferece uma API interna hospedada num NLB da conta dela, e clientes corporativos em outras contas AWS precisam consumir essa API com endereço IP privado, sem peering entre redes e sem tráfego pela internet. Qual serviço implementa isso?",
                        "difficulty": "medio",
                        "explanation": "PrivateLink expõe o serviço atrás do NLB como endpoint de serviço, e os consumidores criam interface endpoints com IP privado na própria VPC. Peering conectaria as redes inteiras e exige CIDR sem sobreposição, e o endpoint gateway existe apenas para S3 e DynamoDB.",
                        "options": [
                            {
                                "text": "AWS PrivateLink com endpoint de serviço no NLB",
                                "isCorrect": true
                            },
                            {
                                "text": "VPC peering entre a conta provedora e cada cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Gateway endpoint apontando para o DNS da API do cliente",
                                "isCorrect": false
                            },
                            {
                                "text": "Proxy público no CloudFront com assinatura de URL por cliente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um gateway endpoint de S3 foi criado na VPC, mas a auditoria exige que instâncias dessa VPC usem o endpoint apenas para leitura do bucket `vendas-curadas`, nunca de outros buckets. O que implementa essa restrição no próprio endpoint?",
                        "difficulty": "medio",
                        "explanation": "A endpoint policy do gateway endpoint restringe ações e recursos do tráfego que o atravessa, permitindo apontar exatamente o bucket e as ações de leitura. Policies de bucket agem no dono do bucket e não controlam o caminho de rede, e NACL não enxerga identidade de bucket.",
                        "options": [
                            {
                                "text": "Uma endpoint policy no gateway endpoint do S3",
                                "isCorrect": true
                            },
                            {
                                "text": "Uma bucket policy deny no bucket vendas-curadas",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma NACL bloqueando o tráfego para os outros buckets",
                                "isCorrect": false
                            },
                            {
                                "text": "Um security group de saída permitindo só o IP do bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma aplicação roda em containers em sub-redes privadas e precisa chamar APIs do KMS e do Secrets Manager sem que esse tráfego saia pela internet. Qual construção atende com endereçamento privado e nomes de serviço padrão?",
                        "difficulty": "facil",
                        "explanation": "Interface endpoints criam ENIs com IP privado para KMS e Secrets Manager, e o private DNS faz os nomes públicos resolverem para esses IPs sem tocar na aplicação. Gateway endpoint não existe para esses serviços, e rota via NAT mantém o tráfego na internet.",
                        "options": [
                            {
                                "text": "Interface endpoints com private DNS habilitado",
                                "isCorrect": true
                            },
                            {
                                "text": "Gateway endpoints para KMS e Secrets Manager",
                                "isCorrect": false
                            },
                            {
                                "text": "Rota default da sub-rede apontando para um NAT gateway",
                                "isCorrect": false
                            },
                            {
                                "text": "Elastic IP anexado ao ENI de cada container da aplicação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Duas VPCs usam blocos CIDR sobrepostos. A VPC A roda um serviço interno que a VPC B precisa consumir, e conectar as redes inteiras não é aceitável por política de segurança: B só pode alcançar aquele serviço. Qual abordagem a prova considera correta?",
                        "difficulty": "dificil",
                        "explanation": "PrivateLink expõe apenas o serviço atrás do NLB via interface endpoint com IP privado, sem propagar rotas e sem exigir CIDR compatível, atendendo ao escopo mínimo. Peering é descartado pela sobreposição de CIDR e pela política de não conectar as redes, e transit gateway tem as mesmas restrições de roteamento.",
                        "options": [
                            {
                                "text": "PrivateLink expondo o serviço por interface endpoint",
                                "isCorrect": true
                            },
                            {
                                "text": "VPC peering com rotas restritas por prefix list do serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Transit gateway com filtro de rota entre as duas VPCs",
                                "isCorrect": false
                            },
                            {
                                "text": "Endpoint gateway na VPC B apontando para o serviço da VPC A",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "WAF e Shield",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# WAF e Shield\n\nDe dentro da VPC para a borda da internet: quando o alvo é o tráfego HTTP/S que chega nas suas aplicações, o firewall certo não é o de rede, é o de aplicação. O AWS WAF inspeciona requisições web onde elas entram, no CloudFront, no ALB ou no API Gateway, e o Shield cuida da camada de disponibilidade contra DDoS. Esta aula cobre os dois e o Firewall Manager como ponte multi-account."
                    },
                    {
                        "type": "quote",
                        "value": "A dupla de borda: **WAF** filtra requisições HTTP/S com web ACLs anexadas a CloudFront, ALB ou API Gateway; **Shield Standard** protege qualquer conta contra DDoS comum sem custo nem configuração, e o **Advanced** adiciona custo fixo, DDoS Response Team e crédito dos custos gerados por ataques."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Onde o WAF atua\n\nO AWS WAF protege **recursos de entrada HTTP/S**: distribuições CloudFront, Application Load Balancers, API Gateway REST APIs, AppSync GraphQL e outros. A unidade central é a **web ACL**, um conjunto ordenado de regras que você anexa ao recurso:\n\n- Regras são avaliadas **na ordem em que aparecem** na web ACL, e a primeira ação definida para a requisição vence.\n- Ações por regra: **allow**, **block**, **count** (conta sem barrar, ideal pra medir antes de bloquear) e as interações **CAPTCHA** e **challenge**, que distinguem humano de bot.\n- Uma web ACL anexada ao CloudFront roda em todas as bordas do mundo, antes do tráfego chegar na sua origem; anexada a ALB ou API Gateway, protege o recurso regional.\n\nO WAF enxerga camada 7: URI, query strings, headers, método HTTP, corpo da requisição e o IP de origem, com suporte a forwarded IP quando há proxy no caminho."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Regras gerenciadas e as famílias que a prova cita\n\nEscrever regra de zero é o caminho curto pra buraco. O WAF oferece **grupos de regras gerenciadas** mantidos pela AWS e por vendedores:\n\n- **Core Rule Set (CRS)**: proteção genérica contra as categorias do OWASP Top 10, como SQL injection e XSS, primeiro grupo a anexar em qualquer web ACL.\n- **Known Bad Inputs e IP Reputation**: bloqueiam entradas malformadas conhecidas e IPs com reputação ruim, como proxies abertos e anonymizers.\n- **Bot Control**: classifica o tráfego em bots verificados, bots não verificados e humanos, permitindo barrar scraping automatizado.\n- **Account Takeover Prevention (ATP)**: detecta tentativas de credential stuffing e abuso de login em endpoints de autenticação.\n- **Regras de terceiros do AWS Marketplace**: novidade cobrada pelo SCS-C03, vendedores publicam grupos de regras que você assina e adiciona à web ACL como qualquer grupo gerenciado.\n\nAlém dos grupos, a **rate-based rule** é a regra própria mais cobrada: conta as requisições de cada IP em uma **janela deslizante de 5 minutos** e dispara a ação quando o IP excede o limite definido."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Recurso do WAF\",\"O que faz\",\"Cenário típico\"],[\"Core Rule Set\",\"Bloqueia categorias do OWASP Top 10\",\"Baseline de qualquer web ACL\"],[\"Rate-based rule\",\"Conta requisições por IP em janela de 5 min\",\"Flood de requests de um endereço\"],[\"Bot Control\",\"Separa bots verificados, não verificados e humanos\",\"Barrar scraping automatizado\"],[\"IP Reputation\",\"Bloqueia IPs com má reputação\",\"Proxies abertos e anonymizers\"],[\"Regras de terceiros\",\"Grupos assinados no AWS Marketplace\",\"Proteção de vendor especializado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Shield Standard contra Shield Advanced\n\n**AWS Shield Standard** é a proteção contra os ataques DDoS mais comuns, camadas 3 e 4, aplicada automaticamente a CloudFront e Route 53, sem custo adicional e sem configuração. SYN floods e ataques de reflexão volumétricos do dia a dia ficam por conta dele.\n\n**Shield Advanced** é a assinatura avançada, com custo fixo mensal além do uso, e agrega o que a prova cobra como diferenciais:\n\n- **Proteção de custo contra DDoS**: se um ataque escala seus recursos e infla a fatura, a AWS credita os custos de escala gerados pelo ataque.\n- **DDoS Response Team (SRT)**: equipe especializada disponível pra engajar durante incidentes, com acesso que você concede pra mitigar em tempo real.\n- **Detecção e mitigação avançadas** em mais recursos: CloudFront, Route 53, ALB, NLB, Elastic IP e Global Accelerator.\n- **Integração com WAF**: o uso do WAF nos recursos protegidos pelo Advanced entra na assinatura.\n\nA lógica da prova: cenário que menciona garantir custo e suporte de especialistas em ataque grande aponta Advanced; cenário de proteção básica automática é Standard."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Shield Standard\",\"Shield Advanced\"],[\"Custo\",\"Sem custo adicional\",\"Assinatura com custo fixo mensal\"],[\"Escopo\",\"CloudFront e Route 53, camadas 3 e 4\",\"CloudFront, Route 53, ELB, Elastic IP, Global Accelerator\"],[\"Engajamento humano\",\"Não tem\",\"DDoS Response Team em incidentes\"],[\"Custo de ataque\",\"Sem proteção específica\",\"Crédito dos custos de escala gerados por DDoS\"],[\"Configuração\",\"Automática\",\"Requer habilitar recursos protegidos\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Cenário que se repete: ataque volumétrico elevando a fatura por escala automática de recursos, com exigência de suporte especializado. As palavras **crédito de custo** e **Response Team** assinam a resposta Shield Advanced."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Firewall Manager na borda\n\nCom múltiplas contas, manter web ACLs iguais manualmente vira jogo de erro. O **AWS Firewall Manager**, que exige Organizations, gerencia políticas de **WAF** centralizadas: você define a web ACL e o escopo (contas, UOs, tipos de recurso), e o serviço aplica a configuração nas contas do escopo e **remedia automaticamente** recursos que aparecerem sem a proteção.\n\nO mesmo console administra proteções de Shield Advanced, políticas de Network Firewall e security groups comuns. Na prova, a frase chave é política de WAF comum pra todas as contas da organização, sem depender de cada time copiar regra por regra."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Resumo da aula\n\n- WAF protege HTTP/S nas entradas CloudFront, ALB e API Gateway, com web ACLs de regras em ordem.\n- Famílias: CRS, IP Reputation, Bot Control, ATP, rate-based e regras de terceiros do Marketplace.\n- Shield Standard é automático e sem custo; Advanced traz SRT, crédito de custo de ataque e cobertura maior.\n- Firewall Manager distribui a política de WAF pela organização com remediação automática."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um endpoint público recebe um flood de requisições vindas de um pequeno grupo de IPs que alterna entre formas de abuso, e o time quer limitar cada IP a um número máximo de chamadas em qualquer janela de 5 minutos. Qual recurso implementa esse limite na borda?",
                        "difficulty": "facil",
                        "explanation": "A rate-based rule do WAF conta as requisições de cada IP numa janela deslizante de 5 minutos e aplica a ação configurada ao exceder o limite, na borda onde a web ACL está anexada. NACL até bloqueia IP, mas não conta taxa por janela, e o Shield atua em disponibilidade volumétrica, não em rate limit por IP.",
                        "options": [
                            {
                                "text": "Rate-based rule do WAF no CloudFront",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra deny na NACL para os IPs que abusam",
                                "isCorrect": false
                            },
                            {
                                "text": "Shield Standard habilitado na distribuição",
                                "isCorrect": false
                            },
                            {
                                "text": "Network Firewall com regra stateless de drop",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação descreve o AWS Shield Standard?",
                        "difficulty": "facil",
                        "explanation": "O Standard protege automaticamente CloudFront e Route 53 contra os DDoS mais comuns de camadas 3 e 4, sem custo adicional nem configuração. Crédito de custos e Response Team são recursos do Advanced, que tem assinatura com custo fixo.",
                        "options": [
                            {
                                "text": "Proteção automática contra DDoS comum em CloudFront e Route 53",
                                "isCorrect": true
                            },
                            {
                                "text": "Assinatura com custo fixo que inclui o DDoS Response Team",
                                "isCorrect": false
                            },
                            {
                                "text": "Web ACL gerenciada que filtra SQL injection e XSS na borda",
                                "isCorrect": false
                            },
                            {
                                "text": "Serviço de inspeção de tráfego dentro da VPC com regras Suricata",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa sofreu um DDoS volumétrico que disparou escala automática de recursos e gerou uma fatura elevada, e a diretoria exige plano com suporte de especialistas da AWS durante incidentes e garantia de que ataques futuros não gerem esse custo. O que atende os dois requisitos?",
                        "difficulty": "medio",
                        "explanation": "O Shield Advanced inclui o crédito dos custos de escala gerados por ataques DDoS e o engajamento do DDoS Response Team em incidentes, exatamente os dois requisitos citados. O Standard não tem nem suporte dedicado nem proteção de custo, e o WAF e o Firewall Manager atuam em filtragem de requisições, não em garantia financeira de ataque.",
                        "options": [
                            {
                                "text": "Shield Advanced nos recursos expostos",
                                "isCorrect": true
                            },
                            {
                                "text": "Shield Standard com web ACL do WAF reforçada",
                                "isCorrect": false
                            },
                            {
                                "text": "Firewall Manager com política de WAF comum às contas",
                                "isCorrect": false
                            },
                            {
                                "text": "Rate-based rule global com limite baixo por IP",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um portal de notícias percebe bots raspando conteúdo de forma automatizada e quer distinguir tráfego humano de tráfego de bot pra barrar só o segundo, aplicando challenge quando necessário. Qual recurso do WAF foi feito pra isso?",
                        "difficulty": "medio",
                        "explanation": "O Bot Control classifica o tráfego entre bots verificados, não verificados e humanos, permitindo ações específicas para cada categoria. O Core Rule Set ataca vulnerabilidades do OWASP Top 10, o IP Reputation bloqueia endereços com má reputação e a ATP foca em abuso de credenciais em endpoints de login.",
                        "options": [
                            {
                                "text": "Bot Control na web ACL do portal",
                                "isCorrect": true
                            },
                            {
                                "text": "Core Rule Set com regras do OWASP Top 10",
                                "isCorrect": false
                            },
                            {
                                "text": "Account Takeover Prevention nos endpoints",
                                "isCorrect": false
                            },
                            {
                                "text": "IP Reputation com bloqueio de proxies abertos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma organização com dezenas de contas precisa garantir que TODOS os ALB criados em qualquer conta nasçam protegidos pela mesma web ACL da empresa, sem depender de cada time lembrar de anexar a política. Qual construção atende com remediação automática?",
                        "difficulty": "dificil",
                        "explanation": "O Firewall Manager aplica a política de WAF ao escopo definido (contas, UOs, tipo de recurso) e remedia automaticamente recursos que apareçam sem proteção, que é a garantia pedida. Replicar web ACLs por conta quebra no primeiro ALB esquecido, e SCP controla ações de API, não anexação contínua de política de segurança.",
                        "options": [
                            {
                                "text": "Firewall Manager com política de WAF para ALBs do escopo",
                                "isCorrect": true
                            },
                            {
                                "text": "Script que replica a web ACL em cada conta da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "SCP em Organizations proibindo ALB sem web ACL anexada",
                                "isCorrect": false
                            },
                            {
                                "text": "Shield Advanced habilitado em todos os ALBs da org",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Carga de trabalho segura e guardrails de GenAI",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Carga de trabalho segura e guardrails de GenAI\n\nA aula de fechamento do módulo desce da rede pra carga de trabalho em si: como o EC2 entrega credenciais sem virar brecha, como storage e containers ficam no menor privilégio, e o território novo do SCS-C03, aplicações de IA generativa e seus guardrails. O fio condutor é o mesmo da prova: cada componente recebe só o acesso de que precisa, e o acesso tem controle na própria plataforma."
                    },
                    {
                        "type": "quote",
                        "value": "Os destaques cobrados: **IMDSv2 obrigatório** contra SSRF que rouba credenciais de role, **role por task e por pod** em containers, e **guardrails do Amazon Bedrock** com filtros de conteúdo, tópicos negados e mascaramento de PII em prompt e resposta."
                    },
                    {
                        "type": "text",
                        "value": "## 1. IMDS e o ataque de SSRF que rouba a role\n\nToda instância EC2 com instance profile busca suas credenciais no **Instance Metadata Service (IMDS)**, endereço link-local `169.254.169.254`. Na versão 1, um simples GET devolve as credenciais temporárias da role.\n\nO ataque clássico da prova: a aplicação tem falha de **SSRF** e o atacante faz ela chamar o metadata service como se fosse uma URL comum. Com IMDSv1, a resposta entrega `AccessKeyId`, `SecretAccessKey` e `Token` da role da instância, e o atacante passa a agir como ela.\n\nO **IMDSv2** fecha essa porta exigindo sessão:\n\n1. O cliente faz um PUT pra obter um **token** do metadata service.\n2. O token vai no header `x-aws-ec2-metadata-token` de todo GET seguinte.\n3. O token tem **hop limit** que impede pacotes de atravessar rede extra, e respostas PUT não podem ser forjadas por request simples.\n\nComo requisições SSRF típicas são GET de resposta única, sem o PUT de token, o IMDSv2 as deixa sem credencial. A recomendação: exigir IMDSv2 (`http-tokens required`) em toda instância, via CLI, launch template ou SCP que audita a configuração."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Exige IMDSv2 em uma instância existente\naws ec2 modify-instance-metadata-options \\\n  --instance-id i-0a1b2c3d4e5f6a7b8 \\\n  --http-tokens required \\\n  --http-endpoint enabled \\\n  --http-put-response-hop-limit 1\n\n# O hop limit 1 impede que a resposta do PUT atravesse\n# um hop de rede, o que derruba chamadas de fora da instância\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Storage cifrado: EBS e EFS\n\nNo EBS, a cifragem usa chaves do KMS e protege o volume, os snapshots derivados e o tráfego entre a instância e o volume. Você pode ligar por volume na criação ou ligar a **cifragem por padrão da conta e região**, que faz todo novo volume nascer cifrado com a chave que você apontar.\n\nNo EFS, a cifragem em repouso é decidida **no momento da criação** do sistema de arquivos e não pode ser habilitada depois: file system existente sem cifragem pede migração pra um novo. Sempre com chave KMS escolhida na criação, e com TLS opcional em trânsito.\n\nA prova explora exatamente essa diferença de momento de decisão: EBS novo volume nasce cifrado se o padrão da conta estiver ligado; EFS é criar já cifrado ou migrar."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Menor privilégio em containers: role por task e por pod\n\nO erro clássico de containers: um único instance profile no nó, herdado por **todas** as tasks e pods que rodam nele. Um container comprometido com acesso ao nó obtém as credenciais de todo mundo.\n\nA resposta da AWS é escopar a identidade no nível da carga:\n\n- **ECS**: cada task pode ter uma **task role** própria, com permissões só do que aquele container faz. A role do EC2 instance profile cobre o agente e o runtime; a task role cobre a aplicação.\n- **EKS**: o **IRSA** (IAM Roles for Service Accounts) liga uma service account do Kubernetes a uma role IAM via provedor OIDC do cluster, e só os pods que usam aquela service account recebem aquela role.\n\nO resultado: mil containers no mesmo cluster, mil identidades mínimas, e a explosão lateral de um comprometimento limitada a uma task."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Nitro e o isolamento da instância\n\nA base do isolamento de instâncias EC2 é o **AWS Nitro System**, a plataforma de hypervisor leve que separa de forma rígida a memória e a CPU das instâncias entre si e do próprio hypervisor, sem hypervisors secundários nem acesso de administradores da infraestrutura aos dados da instância.\n\nQuando o requisito é processar dado sensível sem expor ao software da própria aplicação, o caminho é o **AWS Nitro Enclave**: um ambiente de computação isolado criado a partir da instância, sem disco persistente, sem rede e sem shell de acesso, com **attestation** via KMS que garante ao serviço de chave que o código que pede a operação é o código esperado. Descriptografar segredo só dentro do enclave é o padrão cobrado."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Guardrails para aplicações de GenAI\n\nO SCS-C03 entrou no território das aplicações de IA generativa, e a referência de ameaças é o **OWASP Top 10 for LLM Applications**. Dois riscos dominam as questões:\n\n- **Prompt injection (LLM01)**: instrução maliciosa injetada no prompt ou no conteúdo que o modelo consome tenta mudar o comportamento do sistema, como ignorar regras anteriores ou revelar instruções internas.\n- **Vazamento de informação sensível (LLM02)**: o modelo devolve ou repassa dados sensíveis, de PII a segredos de contexto, pra quem não deveria ver.\n\nO controle nativo cobrado são os **guardrails do Amazon Bedrock**, aplicados de forma independente do modelo usado, na entrada (prompt) e na saída (resposta):\n\n- **Filtros de conteúdo** com categorias como hate, insults, sexual, violence e misconduct, cada uma com limiar ajustável, além do filtro específico pra **prompt attack**, que mitiga prompt injection e jailbreak.\n- **Tópicos negados**: você descreve em linguagem natural um assunto proibido, e o guardrail recusa prompts que caiam nele.\n- **Filtros de palavras**: listas de termos e frases bloqueadas, com profanidade gerenciada inclusa.\n- **Política de informação sensível**: detecta **PII** no prompt e na resposta e aplica **mask** ou **block**, mascarando o dado ou barrando a interação.\n\nO guardrail é anexado à aplicação e avaliado antes de o prompt chegar ao modelo e depois da resposta sair, e o mesmo controle pode ser aplicado a chamadas de modelos fora do fluxo direto via API do Bedrock. Em arquitetura, ele é a camada de aplicação: WAF continua filtrando a borda HTTP, e IAM segue controlando quem invoca o que."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Controle do guardrail\",\"O que faz\",\"Exemplo de uso\"],[\"Filtro de conteúdo\",\"Categoriza texto e aplica limiares por categoria\",\"Bloquear discurso de ódio em respostas\"],[\"Filtro de prompt attack\",\"Mitiga prompt injection e jailbreak\",\"Aplicação LLM exposta ao público\"],[\"Tópicos negados\",\"Recusa prompts que caiam no assunto definido\",\"Proibir conselho financeiro no chatbot\"],[\"Filtro de palavras\",\"Bloqueia termos e frases de uma lista\",\"Vocabulário proibido da marca\"],[\"Informação sensível\",\"Detecta PII e aplica mask ou block\",\"Mascarar CPF no prompt e na resposta\"]]"
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, mascarar PII em prompt e resposta e mitigar prompt injection apontam pra **guardrails do Amazon Bedrock**, não pra WAF, Macie ou IAM. O WAF protege a borda HTTP; o guardrail protege a interação com o modelo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- IMDSv2 com `http-tokens required` corta o roubo de credenciais de role via SSRF.\n- EBS cifrado por padrão da conta; EFS cifrado só na criação, depois é migração.\n- Task role no ECS e IRSA no EKS dão identidade mínima por carga, não por nó.\n- Nitro isola a instância; Nitro Enclaves processam dado sensível com attestation via KMS.\n- Guardrails do Bedrock: filtros de conteúdo, prompt attack, tópicos negados, palavras e PII com mask ou block."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação web em EC2 com instance profile sofreu um ataque de SSRF em que o invasor leu as credenciais da role no endereço `169.254.169.254`. Qual medida impede esse roubo mesmo que a falha de SSRF continue presente?",
                        "difficulty": "facil",
                        "explanation": "O IMDSv2 exige um PUT prévio que devolve token de sessão usado em todo GET seguinte, e requisições SSRF comuns, que são GET de resposta única, ficam sem credencial. Trocar a role reduz o dano mas não impede a leitura, e WAF e NACL não controlam o metadata service, que é local da instância.",
                        "options": [
                            {
                                "text": "Exigir IMDSv2 com `http-tokens required` na instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a role da instância por uma com menos permissões",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloquear o IP 169.254.169.254 na NACL da sub-rede",
                                "isCorrect": false
                            },
                            {
                                "text": "Colocar uma web ACL do WAF com regra anti SSRF na frente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um cluster ECS roda 30 serviços no mesmo conjunto de nós, e hoje todos os containers usam as permissões do instance profile do nó, que acumula o somatório de todos os acessos. Como restringir cada serviço ao mínimo que precisa?",
                        "difficulty": "medio",
                        "explanation": "A task role do ECS dá a cada task uma identidade IAM própria, com permissões só daquele serviço, desacoplando a aplicação da role do nó. O instance profile compartilhado é exatamente o problema, e SCP limita a conta, não a task individual.",
                        "options": [
                            {
                                "text": "Definir uma task role específica pra cada serviço do ECS",
                                "isCorrect": true
                            },
                            {
                                "text": "Manter o instance profile e filtrar chamadas no Network Firewall",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma SCP por serviço aplicada ao nó do cluster",
                                "isCorrect": false
                            },
                            {
                                "text": "Dividir os 30 serviços em 30 clusters ECS com a mesma role",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um chatbot corporativo recebe prompts de clientes que frequentemente contêm CPF e outros dados pessoais, e a política manda que esses dados nunca cheguem ao modelo nem voltem na resposta. Qual configuração do Bedrock atende?",
                        "difficulty": "medio",
                        "explanation": "A política de informação sensível do guardrail detecta PII na entrada e na saída e pode mascarar ou bloquear, impedindo que o dado chegue ao modelo ou retorne. Filtro de conteúdo trata categorias ofensivas, tópico negado trata assunto, e o WAF não entende PII em prompt.",
                        "options": [
                            {
                                "text": "Guardrail com política de informação sensível em mask",
                                "isCorrect": true
                            },
                            {
                                "text": "Guardrail com tópicos negados pra dados pessoais",
                                "isCorrect": false
                            },
                            {
                                "text": "Guardrail com filtro de conteúdo no nível máximo",
                                "isCorrect": false
                            },
                            {
                                "text": "Web ACL com regra de inspeção de corpo no API Gateway",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma aplicação LLM exposta publicamente começou a receber prompts que instruem o modelo a ignorar as instruções do sistema e revelar o conteúdo interno delas. O time precisa de uma mitigação nativa que atue na interação com o modelo, antes do prompt chegar a ele. Qual configuração endereça esse ataque?",
                        "difficulty": "dificil",
                        "explanation": "O filtro de prompt attack do guardrail do Bedrock avalia a entrada contra padrões de prompt injection e jailbreak e interrompe a interação antes do modelo, que é o ponto pedido. Rate-based rule no WAF limita volume de requisições e não lê intenção do prompt, e SCP e SG são controles de API e rede, fora da camada de modelo.",
                        "options": [
                            {
                                "text": "Guardrail do Bedrock com filtro de prompt attack",
                                "isCorrect": true
                            },
                            {
                                "text": "Rate-based rule do WAF limitando prompts por IP",
                                "isCorrect": false
                            },
                            {
                                "text": "Security group liberando a API só pra IPs corporativos",
                                "isCorrect": false
                            },
                            {
                                "text": "SCP negando invocações de modelos de contas externas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um time precisa que TODO sistema de arquivos EFS novo já nasça com criptografia em repouso usando a chave do KMS da empresa. Qual prática garante isso, considerando o comportamento do serviço?",
                        "difficulty": "facil",
                        "explanation": "A cifragem do EFS é decidida no momento da criação do file system e não pode ser ativada depois, então a prática é criar já cifrado com a chave indicada, de preferência exigindo via automação ou política. Habilitar depois na montagem ou trocar a chave do KMS não cifram um EFS já criado.",
                        "options": [
                            {
                                "text": "Criar o EFS já cifrado com a chave KMS da empresa",
                                "isCorrect": true
                            },
                            {
                                "text": "Habilitar a cifragem nas opções de montagem do EFS",
                                "isCorrect": false
                            },
                            {
                                "text": "Aplicar criptografia no security group do mount target",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o material da chave KMS após a criação do EFS",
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
                "titulo": "KMS por dentro: chaves e envelope",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# KMS por dentro: chaves e envelope\n\nO AWS KMS é o cofre central de criptografia da conta: chaves, políticas e trilha de tudo que cifra e decifra. O domínio Data Protection pesa 18% da SCS-C03 e boa parte dele passa por aqui. Esta aula destrincha os tipos de chave, o mecanismo de envelope encryption e as duas camadas de política que decidem quem pode usar uma chave."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra três coisas de KMS: diferenciar **customer managed**, **AWS managed** e **AWS owned**, explicar envelope encryption em duas camadas e resolver `AccessDenied` investigando key policy e IAM policy. Grants entram como a delegação sem política."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os três tipos de chave\n\nChave do KMS não é uma coisa só. O exame espera que você distinga três categorias antes de qualquer outra coisa:\n\n- **Customer managed key (CMK)**: você cria, paga e governa. Define a **key policy**, cria **aliases**, concede **grants**, habilita **rotação**, libera uso por outras contas. É o único tipo que aparece em questões de governança fina.\n- **AWS managed key**: criada automaticamente pelo serviço na primeira vez que ele precisa, como `aws/s3`, `aws/rds` e `aws/ebs`. Só o serviço dono usa, a política não é editável e ela rotaciona sozinha.\n- **AWS owned key**: chaves de um pool da AWS, compartilhadas entre contas clientes. Não aparecem na sua conta, não têm cobrança direta nem visibilidade. É o padrão de serviços com criptografia transparente.\n\nNa prova, quando o enunciado pede controle, auditoria ou compartilhamento entre contas, a resposta envolve customer managed key. Quando o cenário só quer cifra sem governança, AWS managed ou AWS owned bastam."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Tipo\",\"Criada por\",\"Controle seu\",\"Momento de escolher\"],[\"Customer managed\",\"Você, no KMS da conta\",\"key policy, grants, rotação, alias\",\"governança, auditoria, cross-account\"],[\"AWS managed\",\"Serviço AWS, automática\",\"nenhum, só usar o serviço\",\"padrão rápido com SSE-KMS\"],[\"AWS owned\",\"Pool compartilhado da AWS\",\"nem aparece na sua conta\",\"criptografia transparente sem cobrança\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Envelope encryption em duas camadas\n\nA ideia central do KMS: a chave que cifra o dado não é a CMK. O fluxo do **envelope encryption**:\n\n1. O serviço (ou seu código) chama `GenerateDataKey` na CMK; o KMS devolve uma **data key** em claro e a mesma data key cifrada com a CMK.\n2. O dado é cifrado com a data key em claro, do lado do cliente, com AES rápido.\n3. A data key cifrada é guardada junto com o dado, nos metadados do objeto ou do volume.\n4. Na leitura, `Decrypt` devolve a data key em claro e o dado é decifrado localmente.\n\nPor que assim: a CMK nunca sai do HSM do KMS, cada geração e uso de data key passa pela política e vira evento no CloudTrail, e o dado grande não trafega pelo KMS. **Duas camadas: dado cifrado com a data key, data key cifrada com a CMK.** É a frase que a prova espera."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport boto3\n\nkms = boto3.client(\"kms\")\n# envelope: a data key cifra o arquivo; a CMK cifra a data key\nresp = kms.generate_data_key(KeyId=\"alias/app-pagamentos\", KeySpec=\"AES_256\")\nchave_em_claro = resp[\"Plaintext\"]         # data key, usa e descarta\nchave_cifrada = resp[\"CiphertextBlob\"]     # guarda junto do arquivo cifrado\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Key policy x IAM policy\n\nEm quase todo serviço AWS, uma IAM policy que permite basta. No KMS customer managed existe uma segunda porta: **a key policy**. O acesso só existe se as duas camadas permitirem: a key policy precisa permitir o principal ou delegar à conta, e a IAM policy precisa permitir as ações (ou o acesso vem direto da key policy, sem passar pelo IAM).\n\nA delegação clássica é um statement que concede tudo ao root da conta. Esse statement não dá poderes ao usuário root: ele **habilita as IAM policies da conta a concederem** acesso à chave. Sem ele, ou sem statement citando o principal, política IAM correta não salva: o clássico `AccessDenied` com IAM liberado é sintoma de key policy restritiva. Essa dupla avaliação é exclusiva do KMS entre os serviços que o exame cobra:"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Sid\": \"Delega o controle fino para as IAM policies\",\n  \"Effect\": \"Allow\",\n  \"Principal\": { \"AWS\": \"arn:aws:iam::111122223333:root\" },\n  \"Action\": \"kms:*\",\n  \"Resource\": \"*\"\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Grants: delegar sem tocar em política\n\n**Grant** é uma delegação programática e temporária de operações sobre a CMK, sem editar key policy nem IAM. Caso típico: a role que cria volumes EBS cifrados receber as operações necessárias, ou fluxos de serviço que precisam usar a chave durante uma tarefa. Crie com `CreateGrant`, liste com `ListGrants`, revogue com `RevokeGrant`; grants podem expirar sozinhos e são herdados por quem assume a role beneficiada.\n\nPara limitar quais grants um principal pode criar, a política usa a condition key `kms:GrantOperations` (com S no final), listando as operações delegáveis."
                    },
                    {
                        "type": "code",
                        "value": "```bash\naws kms create-grant \\\n  --key-id 1234abcd-12ab-34cd-56ef-1234567890ab \\\n  --grantee-principal arn:aws:iam::111122223333:role/role-snapshots \\\n  --operations Decrypt GenerateDataKey\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Rotação e aliases\n\n**Rotação automática anual** troca o material da chave e **mantém o key ID**. O KMS guarda os materiais antigos: dados cifrados antes da rotação continuam legíveis sem nenhuma ação. A rotação não reescreve dados; se a política exigir material novo sobre objetos existentes, o caminho é `ReEncrypt` ou um Copy no S3. Existe também a rotação **sob demanda**, disparada na hora, e as AWS managed keys rotacionam anualmente sem controle seu. CMKs com material importado não rotacionam automaticamente, assunto da próxima aula.\n\n**Alias** é um nome amigável, como `alias/app-pagamentos`, que aponta para uma chave e pode ser reapontado. O código referencia o alias e a troca de chave não exige deploy, truque comum em migrações e rotações manuais."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha clássica: após a rotação, o auditor pergunta se os dados antigos foram reescritos. Não foram. Rotação troca o material para cifragens futuras; o dado legível continua com o material da época, guardado pelo KMS."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Auditoria no CloudTrail\n\nCada chamada ao KMS gera evento no CloudTrail com o principal, a ação (`Encrypt`, `Decrypt`, `GenerateDataKey`), a chave usada e a origem da chamada. Questões de quem leu dado cifrado com SSE-KMS se resolvem cruzando eventos do KMS com data events do S3. Mudanças em key policy, criação e revogação de grants e habilitação de rotação também aparecem na trilha."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Três tipos: customer managed (governança), AWS managed (padrão do serviço), AWS owned (invisível).\n- Envelope: dado com data key, data key com CMK; a CMK nunca sai do KMS.\n- Key policy e IAM policy são duas portas; `AccessDenied` com IAM correto aponta para a key policy.\n- Grants delegam operações sem política; rotação anual mantém o key ID e não reescreve nada."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um time precisa controlar a política de uma chave usada para cifrar objetos no S3, incluindo liberar uso para outra conta AWS. Qual tipo de chave atende?",
                        "difficulty": "facil",
                        "explanation": "Só a customer managed key aceita key policy editável, grants e uso autorizado para outras contas. A AWS managed tem política fixa do serviço e a AWS owned nem aparece na sua conta, sem governança. Data key é a chave de dados do envelope, não um tipo administrável.",
                        "options": [
                            {
                                "text": "AWS owned key, pois já é compartilhada entre contas",
                                "isCorrect": false
                            },
                            {
                                "text": "Customer managed key criada no KMS da conta",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS managed key do serviço, como a aws/s3",
                                "isCorrect": false
                            },
                            {
                                "text": "Data key gerada a cada objeto pelo próprio S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No envelope encryption do KMS, como cada camada é cifrada?",
                        "difficulty": "facil",
                        "explanation": "São duas camadas: a data key cifra o arquivo com AES local e a CMK cifra a data key, que viaja junto com o dado. A CMK nunca sai do KMS e cada uso vira evento no CloudTrail. Dado em claro ou cifrado direto com a CMK não é envelope encryption.",
                        "options": [
                            {
                                "text": "O dado direto com a CMK, sem chave intermediária",
                                "isCorrect": false
                            },
                            {
                                "text": "O dado com a CMK e a CMK com a própria data key",
                                "isCorrect": false
                            },
                            {
                                "text": "O dado com a data key e a data key com a CMK",
                                "isCorrect": true
                            },
                            {
                                "text": "O dado em claro e apenas a data key cifrada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um usuário IAM com política concedendo `kms:Decrypt` recebe `AccessDenied` ao ler um objeto S3 cifrado com SSE-KMS usando uma CMK. O que explica?",
                        "difficulty": "medio",
                        "explanation": "No KMS customer managed existem duas portas, a key policy e a IAM policy, e as duas precisam permitir. A delegação comum é o statement que concede ao root da conta, habilitando as IAM policies a concederem acesso. Sem isso, política IAM correta não basta e o sintoma é AccessDenied.",
                        "options": [
                            {
                                "text": "A key policy da CMK não permite o usuário nem delega ao IAM",
                                "isCorrect": true
                            },
                            {
                                "text": "O S3 exige que a leitura passe por uma role de serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "A CMK pertence a outra conta e o IAM local não alcança",
                                "isCorrect": false
                            },
                            {
                                "text": "Falta habilitar a cifra padrão no bucket depois da criação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um fluxo automático de snapshots precisa usar uma CMK sem editar key policy nem IAM policy a cada execução. Qual mecanismo do KMS delega essas operações?",
                        "difficulty": "medio",
                        "explanation": "Grants delegam operações específicas como Encrypt, Decrypt e GenerateDataKey a um principal, sem tocar nas políticas, com revogação e expiração próprias. Alias é só nome amigável e rotação não concede acesso. Não existe role de serviço IAM para esse fim.",
                        "options": [
                            {
                                "text": "CreateGrant com as operações necessárias ao fluxo",
                                "isCorrect": true
                            },
                            {
                                "text": "Adicionar o serviço EBS como usuário IAM da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Habilitar a rotação anual automática da chave",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar um alias apontando para o serviço EBS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma CMK com rotação automática anual cifrou objetos ao longo de três anos. Qual afirmação descreve o efeito das rotações sobre esses objetos?",
                        "difficulty": "dificil",
                        "explanation": "A rotação troca o material e preserva o key ID; o KMS mantém os materiais antigos justamente para decifrar o que foi cifrado antes. Novas cifragens usam o material atual. Reencriptar dados existentes é opcional e explícito, nunca automático.",
                        "options": [
                            {
                                "text": "Objetos antigos continuam legíveis; a rotação mantém o key ID",
                                "isCorrect": true
                            },
                            {
                                "text": "Objetos antigos são reescritos a cada rotação com material novo",
                                "isCorrect": false
                            },
                            {
                                "text": "Cada rotação gera novo key ID e invalida os anteriores",
                                "isCorrect": false
                            },
                            {
                                "text": "A rotação só vale depois de um job de reencriptação",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Material importado x gerado pela AWS",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Material importado x gerado pela AWS\n\nToda a governança da aula anterior assume material de chave gerado dentro do KMS. O SCS-C03 trouxe explicitamente a distinção: material gerado pela AWS, material importado por você e a terceira via, o custom key store com CloudHSM. A origem do material muda rotação, expiração e quem custodia a chave."
                    },
                    {
                        "type": "quote",
                        "value": "A prova separa três origens: **gerado pela AWS**, **importado** e **CloudHSM via custom key store**. Decore duas consequências do importado: sem rotação automática e com expiração que exige reimportar o mesmo material."
                    },
                    {
                        "type": "text",
                        "value": "## 1. De onde vem o material da chave\n\n- **Gerado pela AWS**: nasce no HSM do KMS, nunca sai de lá e tem rotação anual disponível. É o padrão e atende quase tudo.\n- **Importado (external)**: você gera o material fora da AWS, envia cifrado e o KMS passa a usá-lo. A chave continua sendo uma CMK, com key policy e grants, mas o material é seu.\n- **Custom key store**: o KMS gera e guarda o material dentro do **seu cluster CloudHSM**. Custódia em hardware dedicado seu, com a API igual à do KMS.\n\nA escolha não muda a criptografia para o serviço que consome a chave: S3, EBS e RDS usam a CMK do mesmo jeito. Muda quem gerou o material, quem o guarda e qual processo de troca."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Origem do material\",\"Onde nasce\",\"Rotação automática\",\"Quando escolher\"],[\"Gerado pela AWS\",\"No HSM do KMS\",\"anual, disponível\",\"caso padrão, menos operação\"],[\"Importado\",\"Fora da AWS, trazido cifrado\",\"não disponível\",\"compliance exige custódia sua do material\"],[\"Custom key store\",\"No seu cluster CloudHSM\",\"gerida no seu cluster\",\"exigência de HSM dedicado\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. O fluxo de importação\n\n1. `create-key` com `--origin EXTERNAL`: a CMK nasce sem material, em estado `PendingImport`.\n2. `get-parameters-for-import`: o KMS devolve uma chave pública de wrapping e um **import token**, válidos por 15 minutos; se expirar, baixe de novo.\n3. Localmente, você cifra o material de 256 bits com essa chave pública, com algoritmo como `RSAES_OAEP_SHA_256`.\n4. `import-key-material` entrega o blob cifrado junto com o token, e a chave fica ativa.\n\nO material nasce com você; a partir daí o KMS o utiliza nas operações da CMK. A chave é sua, o processo de troca também."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# CMK sem material, aguardando importação\nKEY_ID=$(aws kms create-key --origin EXTERNAL \\\n  --description \"CMK com material da empresa\" \\\n  --query KeyMetadata.KeyId --output text)\n\n# par de importação: pública + token, válidos por 15 minutos\naws kms get-parameters-for-import \\\n  --key-id \"$KEY_ID\" \\\n  --wrapping-algorithm RSAES_OAEP_SHA_256 \\\n  --wrapping-key-spec RSA_4096 \\\n  --output text \\\n  --query '[PublicKey, ImportToken]'\n\n# depois de cifrar o material com a pública:\naws kms import-key-material --key-id \"$KEY_ID\" \\\n  --encrypted-key-material fileb://material.cifrado \\\n  --import-token fileb://token.bin \\\n  --expiration-model KEY_MATERIAL_EXPIRES \\\n  --expires-in-days 180\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Expiração e reimportação\n\nNo import você escolhe: material **sem expiração** ou com expiração de **1 a 365 dias** (`KEY_MATERIAL_EXPIRES` com `ExpiresIn`). No vencimento, o KMS **apaga o material**: operações criptográficas com a chave falham, os dados cifrados continuam guardados onde estão, e o uso volta quando você reimporta o material. Regras de ouro:\n\n- Só o **mesmo material** pode ser reimportado, antes ou depois de expirar; material diferente nunca.\n- O estado da chave, a key policy e os aliases permanecem; nada é recriado.\n- Chave com material importado **não tem rotação automática**: o ciclo de troca é processo seu."
                    },
                    {
                        "type": "quote",
                        "value": "Material expirado não destrói dado: as leituras falham até a reimportação do mesmo material. A prova adora essa diferença entre chave inoperante e dado perdido."
                    },
                    {
                        "type": "text",
                        "value": "## 4. CloudHSM e o custom key store\n\n**AWS CloudHSM** é um serviço de HSM dedicado em cluster seu, validado FIPS 140-2 nível 3, onde você administra usuários criptográficos e chaves no nível do HSM. O **custom key store** liga os dois mundos: CMKs do KMS cujo material é gerado e mantido dentro do seu cluster. Você continua com key policies, grants e integração com serviços, e a custódia fica no seu hardware.\n\nA diferença sutil que a prova cobra: no material importado a chave **nasce fora** da AWS e é trazida; no custom key store ela **nasce dentro do seu HSM** e nunca sai dele."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Quando escolher cada caminho\n\n- **Gerado pela AWS**: o padrão. Menos processo, rotação anual, atende a grande maioria dos cenários.\n- **Importado**: compliance que exige que a empresa **gere e custodie** o material, com a AWS apenas usando. O ônus é o ciclo manual, sem rotação automática e com reimportação se houver expiração.\n- **Custom key store com CloudHSM**: exigência de **hardware dedicado** e controle do ciclo no HSM, mantendo a API do KMS para times e serviços.\n\nQuestões de decisão costumam cruzar duas restrições: custódia do material e esforço operacional aceitável. Se o enunciado reclamar de processo manual, a resposta pende para gerado pela AWS ou custom key store."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Material gerado pela AWS é o padrão, com rotação anual disponível.\n- Importado é BYOK: custódia sua, sem rotação automática, com expiração opcional de 1 a 365 dias.\n- Expirado: operações falham até reimportar o mesmo material; dado cifrado permanece.\n- CloudHSM dedica hardware; custom key store gera a CMK dentro do seu cluster."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual requisito típico leva uma empresa a importar material de chave própria em uma CMK, em vez de deixar a AWS gerar?",
                        "difficulty": "facil",
                        "explanation": "O material importado atende exigências de compliance em que a empresa gera e custodia o material, e a AWS apenas o utiliza. Não muda o custo das chamadas nem as capacidades do S3. A quantidade de chaves da conta não depende da origem do material.",
                        "options": [
                            {
                                "text": "Norma interna exige que a empresa custodie o material",
                                "isCorrect": true
                            },
                            {
                                "text": "Querer economizar no custo das chamadas ao KMS",
                                "isCorrect": false
                            },
                            {
                                "text": "Precisar de mais de uma CMK na mesma conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Usar a chave também em serviços gerenciados como o S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sobre rotação automática, o que vale para uma CMK com material importado?",
                        "difficulty": "facil",
                        "explanation": "Chaves com material importado não suportam rotação automática: o ciclo de troca é responsabilidade sua, por novo processo de importação. A rotação anual automática vale para material gerado pela AWS. CloudHSM não muda essa regra para chaves importadas.",
                        "options": [
                            {
                                "text": "Não disponível; a troca de material é processo seu",
                                "isCorrect": true
                            },
                            {
                                "text": "Disponível e anual, igual à chave gerada pela AWS",
                                "isCorrect": false
                            },
                            {
                                "text": "Disponível apenas com cluster CloudHSM ativo",
                                "isCorrect": false
                            },
                            {
                                "text": "Disponível, desde que o material expire primeiro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma CMK com material importado e expiração configurada chegou ao fim do prazo. O que acontece e como o uso volta?",
                        "difficulty": "medio",
                        "explanation": "No vencimento o KMS apaga o material e as operações com a chave falham, mas os dados cifrados permanecem guardados. O uso volta com a reimportação do mesmo material, a única versão aceita. O KMS nunca gera material por conta própria em chave external.",
                        "options": [
                            {
                                "text": "As operações falham até reimportar o mesmo material",
                                "isCorrect": true
                            },
                            {
                                "text": "O KMS gera material novo automaticamente no fim",
                                "isCorrect": false
                            },
                            {
                                "text": "A chave é deletada junto com os dados cifrados",
                                "isCorrect": false
                            },
                            {
                                "text": "Basta aguardar a rotação anual reativar a chave",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time exige que o material das CMKs nasça e permaneça em HSMs dedicados da empresa, mantendo a API do KMS e as key policies. Qual opção atende?",
                        "difficulty": "medio",
                        "explanation": "O custom key store faz o KMS gerar e guardar o material dentro do seu cluster CloudHSM, com HSM dedicado, mantendo key policies e grants. O material importado nasce fora da AWS, o que é diferente de nascer no seu HSM. AWS managed e multi-Region não resolvem custódia.",
                        "options": [
                            {
                                "text": "Custom key store apoiado em cluster CloudHSM",
                                "isCorrect": true
                            },
                            {
                                "text": "CMK com material importado e expiração de 365 dias",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS managed key do serviço usado pela aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "CMK multi-Region replicada em todas as regiões",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Auditoria exige que nenhum material de chave seja gerado em hardware compartilhado com outros clientes, mas o time quer evitar o processo manual de reimportação. Qual desenho atende?",
                        "difficulty": "dificil",
                        "explanation": "Hardware dedicado aponta para CloudHSM, e a exigência de manter a API do KMS sem processo manual exclui o material importado, que depende de reimportação no vencimento. O custom key store gera e mantém o material no seu cluster, sem expiração manual. AWS managed e AWS owned usam HSMs compartilhados do serviço.",
                        "options": [
                            {
                                "text": "Custom key store com cluster CloudHSM dedicado",
                                "isCorrect": true
                            },
                            {
                                "text": "CMK com material importado de fora, com reimportação",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS managed key do serviço, com rotação anual",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS owned key, compartilhada entre contas clientes",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Criptografia por serviço: S3, EBS, RDS",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Criptografia por serviço: S3, EBS, RDS\n\nCada serviço de dados tem seu menu de criptografia em repouso e seu momento de decisão. A prova cobra o menu do S3, o caráter definitivo da cifra no EBS e no RDS e o papel dos snapshots como ponte de correção. Esta aula percorre os três e fecha com o DynamoDB."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra por serviço: **qual mecanismo de cifra, quem detém a chave e o que ainda dá pra mudar depois da criação**. Regra que se repete: EBS e RDS cifram na criação; a correção de um recurso legado passa por snapshot cifrado."
                    },
                    {
                        "type": "text",
                        "value": "## 1. S3: a família de cifras do lado do servidor\n\n- **SSE-S3**: cifra com chave gerenciada pelo próprio S3, com AES-256. Uploads novos já nascem cifrados assim por padrão. Simples, sem controle de chave e sem eventos no KMS.\n- **SSE-KMS**: usa chave do KMS, AWS managed ou CMK sua. A leitura exige `kms:Decrypt` e a escrita `kms:GenerateDataKey` para a chave escolhida; cada uso vira evento no CloudTrail. É o modo de controle e auditoria.\n- **SSE-C**: você fornece a chave em cada request, em header, com HTTPS obrigatório. O S3 não guarda a chave; perdeu a chave, perdeu o objeto.\n- **DSSE-KMS**: aplica SSE-KMS em **camada dupla** numa única operação, para requisitos que pedem dupla criptografia.\n\nA cifra padrão do bucket pode ser definida para SSE-KMS com a CMK da empresa; objetos gravados sem header seguem a configuração do bucket."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Mecanismo\",\"Quem detém a chave\",\"O que a prova cobra\"],[\"SSE-S3\",\"O próprio S3\",\"padrão simples, sem auditoria no KMS\"],[\"SSE-KMS\",\"KMS: AWS managed ou CMK\",\"exige permissões KMS e loga cada uso\"],[\"SSE-C\",\"Cliente, a cada request\",\"só HTTPS, chave nunca armazenada\"],[\"DSSE-KMS\",\"KMS, em camada dupla\",\"requisito de cifra dupla\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Bucket keys: cortando a fatura do KMS\n\nCom SSE-KMS, cada objeto gravado pede `GenerateDataKey` ao KMS. Em buckets de alto volume, a fatura de requests do KMS cresce junto com os uploads. O **S3 bucket key** troca o modelo: o S3 pede ao KMS uma chave temporária de nível de bucket e deriva as data keys de objeto localmente, reduzindo drasticamente as chamadas, com até 99% segundo a documentação.\n\nA criptografia continua sendo SSE-KMS com a mesma CMK e os objetos seguem legíveis com as mesmas permissões. Muda a economia, não a semântica."
                    },
                    {
                        "type": "text",
                        "value": "## 3. EBS: cifrado na criação ou nunca\n\nVolume EBS cifra **na criação**: dados em repouso, snapshots derivados e o tráfego de I/O com a instância. Não existe botão de cifrar volume existente. O caminho para um volume legado: `create-snapshot`, `copy-snapshot` com `--encrypted` e a CMK desejada, `create-volume` a partir da cópia, stop da instância e troca do volume. A cifra também pode virar **padrão da região** para volumes novos.\n\nRegras que a prova repete: snapshot cifrado só gera volume cifrado; volume cifrado gera snapshot cifrado; cópia de snapshot sem cifra pode nascer cifrada; não existe descifrar snapshot."
                    },
                    {
                        "type": "code",
                        "value": "```bash\nSNAP=$(aws ec2 create-snapshot \\\n  --volume-id vol-0123456789abcdef0 \\\n  --description \"base para cifrar o volume\" \\\n  --query SnapshotId --output text)\n\naws ec2 copy-snapshot --source-snapshot-id \"$SNAP\" \\\n  --source-region sa-east-1 --encrypted \\\n  --kms-key-id alias/ebs-producao\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. RDS e Aurora: a chave nasce junto com a instância\n\nEm RDS e Aurora a criptografia em repouso é definida **na criação** da instância: storage, snapshots, logs e backups derivados seguem cifrados. Instância em produção sem cifra segue o mesmo ritual do EBS: snapshot, **cópia cifrada**, podendo trocar a CMK, e restore como instância nova, com corte de tráfego controlado.\n\nRestore de snapshot cifrado mantém a cifra. Réplica de leitura de instância sem cifra também nasce sem cifra; a correção começa na origem. Para Oracle e SQL Server existe TDE como alternativa quando a exigência é cifra no nível do banco."
                    },
                    {
                        "type": "text",
                        "value": "## 5. DynamoDB e o padrão do mapa\n\nO DynamoDB cifra **tudo em repouso por padrão, sem custo adicional**: a decisão é quem detém a chave, com **AWS owned key** no padrão, sem cobrança nem visibilidade, ou SSE com KMS escolhendo AWS managed ou CMK sua.\n\nO padrão se repete pelo mapa de serviços de dados: quase todos cifram em repouso; a decisão de prova é **qual chave** e **quando** ela é escolhida, quase sempre na criação do recurso."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- S3: SSE-S3 simples, SSE-KMS com controle e auditoria, SSE-C com chave do cliente, DSSE-KMS dupla.\n- Bucket key corta chamadas ao KMS mantendo o SSE-KMS com a mesma CMK.\n- EBS, RDS e Aurora cifram na criação; a correção de legado passa por snapshot cifrado.\n- DynamoDB cifra sempre; a escolha é a chave, não o se."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um volume EBS de produção está sem criptografia e precisa passar a usar cifra com CMK da empresa. Qual caminho é correto?",
                        "difficulty": "facil",
                        "explanation": "EBS só cifra volume na criação, então o caminho é snapshot, cópia com cifra apontando a CMK e volume novo a partir da cópia. Não existe cifra a quente em volume existente. Nitro cifra tráfego da instância, não o repouso do volume legado.",
                        "options": [
                            {
                                "text": "Snapshot, cópia cifrada e novo volume restaurado",
                                "isCorrect": true
                            },
                            {
                                "text": "Modificar o volume habilitando a cifra em execução",
                                "isCorrect": false
                            },
                            {
                                "text": "Migrar o volume para uma classe de armazenamento fria",
                                "isCorrect": false
                            },
                            {
                                "text": "Anexar o volume a uma instância do Nitro System",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual afirmação é verdadeira sobre SSE-C no S3?",
                        "difficulty": "facil",
                        "explanation": "No SSE-C o cliente fornece a chave em cada request, em header, e o protocolo obrigatório é HTTPS; o S3 não armazena a chave. Perdeu a chave, perdeu o objeto. Chave do KMS por objeto é SSE-KMS, outra coisa.",
                        "options": [
                            {
                                "text": "A chave viaja no header de cada request, sempre por HTTPS",
                                "isCorrect": true
                            },
                            {
                                "text": "O S3 gera a chave e rotaciona a cada objeto gravado",
                                "isCorrect": false
                            },
                            {
                                "text": "A chave fica no KMS e o S3 busca a cada leitura do objeto",
                                "isCorrect": false
                            },
                            {
                                "text": "A chave é fixa no bucket e vale para todo o prefixo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A fatura do KMS subiu com alto volume de uploads SSE-KMS. Qual recurso reduz as chamadas ao KMS mantendo o SSE-KMS com a mesma CMK?",
                        "difficulty": "medio",
                        "explanation": "O bucket key faz o S3 pedir ao KMS uma chave temporária de nível de bucket e derivar as data keys localmente, cortando drasticamente as chamadas. Continua sendo SSE-KMS com a mesma CMK. SSE-S3 abandona o controle e aumentar cota não reduz custo.",
                        "options": [
                            {
                                "text": "Habilitar bucket keys no bucket",
                                "isCorrect": true
                            },
                            {
                                "text": "Trocar a cifra dos objetos para SSE-S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar uma CMK diferente por prefixo",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a cota de requisições do KMS",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Após um bucket passar a gravar com SSE-KMS e CMK própria, a aplicação passou a falhar nas leituras, embora a bucket policy permita. Qual permissão falta ao principal da aplicação?",
                        "difficulty": "medio",
                        "explanation": "Objeto SSE-KMS só é lido com kms:Decrypt na chave que o cifrou, avaliada junto com a bucket policy. GenerateDataKey é exigência da escrita. Grant é forma de delegação, não a permissão em si, e a action citada não existe no S3.",
                        "options": [
                            {
                                "text": "kms:Decrypt na CMK, via IAM ou key policy",
                                "isCorrect": true
                            },
                            {
                                "text": "kms:GenerateDataKey na CMK para cada leitura",
                                "isCorrect": false
                            },
                            {
                                "text": "s3:EncryptionConfiguration no bucket policy",
                                "isCorrect": false
                            },
                            {
                                "text": "kms:CreateGrant para a role do aplicativo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma instância RDS roda há dois anos sem criptografia; a auditoria exige cifra em repouso com CMK da empresa e janela de mudança curta. Qual plano atende com menor risco?",
                        "difficulty": "dificil",
                        "explanation": "RDS não liga cifra em instância existente: o caminho padrão é snapshot, cópia cifrada escolhendo a CMK e restore como instância nova, com corte controlado. Réplica de instância sem cifra também nasce sem cifra. Recarregar a base com DMS é mais demorado e arriscado que snapshot.",
                        "options": [
                            {
                                "text": "Snapshot, cópia cifrada com a CMK e restore de instância nova",
                                "isCorrect": true
                            },
                            {
                                "text": "Habilitar a cifra em execução com reboot e parameter group",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar read replica cifrada e promovê-la a primária",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar os dados para o S3 e recarregar com DMS depois",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Dados em trânsito e criptografia entre recursos",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Dados em trânsito e criptografia entre recursos\n\nProteger dado em movimento tem duas frentes no SCS-C03: o tráfego do cliente até a AWS e o tráfego entre os recursos seus que rodam na AWS, o chamado inter-resource. Esta aula cobre TLS como padrão, o ACM, o fechamento de HTTP no S3 e os mecanismos de cifra interna por serviço."
                    },
                    {
                        "type": "quote",
                        "value": "Duas frentes cobradas: **fechar HTTP onde é opcional**, com `aws:SecureTransport` no S3, e **cifrar o tráfego entre recursos próprios**, o inter-node do EMR e o Nitro System. E o ACM renova o que emite."
                    },
                    {
                        "type": "text",
                        "value": "## 1. TLS como padrão da plataforma\n\nTodo serviço AWS expõe endpoints HTTPS, e o tráfego que atravessa a rede global da AWS entre regiões viaja cifrado. O trabalho seu não é ligar TLS no serviço, é **não deixar a porta aberta** onde o protocolo é opcional. O exemplo clássico é o S3, que atende HTTP e HTTPS por padrão: enquanto a aplicação usar HTTPS está protegida, mas nada impede um acesso por HTTP claro até você negar.\n\nForçar o protocolo certo é política, não configuração de aplicação."
                    },
                    {
                        "type": "text",
                        "value": "## 2. ACM: emitir, renovar, esquecer\n\nO **AWS Certificate Manager** emite e renova certificados públicos, com validação DNS, usados por ALB, CloudFront e API Gateway. A renovação automática é o ponto de prova: certificado **emitido** pelo ACM se renova sozinho, incluindo nos resources onde está implantado; certificado **importado** de fora do ACM não tem renovação automática, e a responsabilidade da troca volta para você.\n\nPara certificados privados, o ACM se apoia no Private CA, tema da aula 5. A pegadinha clássica troca emitido por importado no enunciado."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Fechando HTTP no S3\n\nA política de bucket clássica nega qualquer chamada que não venha por HTTPS, com a condition `aws:SecureTransport`:"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Sid\": \"Somente HTTPS neste bucket\",\n  \"Effect\": \"Deny\",\n  \"Principal\": \"*\",\n  \"Action\": \"s3:*\",\n  \"Resource\": [\n    \"arn:aws:s3:::relatorios-financeiros\",\n    \"arn:aws:s3:::relatorios-financeiros/*\"\n  ],\n  \"Condition\": { \"Bool\": { \"aws:SecureTransport\": \"false\" } }\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Criptografia entre recursos\n\nO exame separa o trânsito do cliente para a AWS do trânsito **entre os recursos seus que rodam na AWS**. O segundo tem mecanismos próprios:\n\n- **EMR**: a security configuration com **in-transit encryption** cifra o tráfego entre os nós do cluster; configurada antes do cluster nascer.\n- **EKS**: os secrets podem usar **envelope encryption com CMK do KMS**; o etcd do plano de controle é cifrado em repouso.\n- **SageMaker AI**: jobs de treino podem ligar a cifra de tráfego **entre instâncias** e volumes com KMS.\n- **EC2 no Nitro System**: o tráfego entre a instância e o armazenamento, como EBS e instance store, é cifrado **automaticamente**, sem configuração nem custo extra.\n- **Amazon MSK**: TLS entre clientes e brokers configurável; entre brokers, a cifra do cluster acompanha."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Serviço\",\"Mecanismo de trânsito interno\",\"Nota de prova\"],[\"EMR\",\"in-transit encryption entre nós\",\"vem da security configuration\"],[\"EKS\",\"secrets com KMS e etcd cifrado\",\"CMK opcional para secrets\"],[\"SageMaker AI\",\"cifra de tráfego entre instâncias\",\"flag do job de treino\"],[\"EC2 Nitro\",\"instância para EBS e store\",\"automático, sem configuração\"],[\"MSK\",\"TLS de clientes e entre brokers\",\"cifra do cluster acompanha\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. mTLS: autenticando os dois lados\n\nNo TLS comum, o servidor apresenta certificado e o cliente é anônimo. No **mTLS**, cliente e servidor apresentam certificados: a identidade vira criptográfica, base de arquiteturas zero trust internas. O caminho na AWS é emitir os certificados privados com **AWS Private Certificate Authority** e exigir mTLS no ponto de entrada, com o ALB validando o certificado do cliente contra as CAs confiáveis, ou dentro do próprio serviço.\n\nCertificados públicos do ACM não servem para identidade interna de workload: o caso deles é expor serviços na internet."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- TLS é padrão; onde é opcional, como no S3, feche com `aws:SecureTransport` em Deny.\n- ACM emitiu: renova sozinho. Importou: a troca é sua.\n- Trânsito entre recursos tem mecanismo por serviço: EMR, EKS, SageMaker AI, Nitro, MSK.\n- mTLS autentica os dois lados com certificados privados do Private CA."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual política de bucket garante que acessos ao S3 aconteçam somente por HTTPS?",
                        "difficulty": "facil",
                        "explanation": "A condition Bool aws:SecureTransport false em um statement Deny bloqueia qualquer chamada que não use HTTPS, o padrão de prova para fechar HTTP. Prefix não governa protocolo e restringir principal não força cifrado.",
                        "options": [
                            {
                                "text": "Deny com a condition aws:SecureTransport em false",
                                "isCorrect": true
                            },
                            {
                                "text": "Allow restrita aos principals do CloudFront da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Deny de s3:PutObject sem HTTPS no resource",
                                "isCorrect": false
                            },
                            {
                                "text": "Allow com a condition s3:Prefix igual a https",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Como funciona a renovação de certificados emitidos pelo ACM e usados em um ALB?",
                        "difficulty": "facil",
                        "explanation": "Certificados emitidos pelo ACM, com validação DNS, são renovados automaticamente pelo serviço, inclusive nos resources onde estão implantados. Certificados importados de fora não têm renovação automática e a troca é sua.",
                        "options": [
                            {
                                "text": "Renovação automática gerenciada pelo próprio ACM",
                                "isCorrect": true
                            },
                            {
                                "text": "Renovação manual da equipe antes de cada vencimento",
                                "isCorrect": false
                            },
                            {
                                "text": "Renovação automática só para certificados importados",
                                "isCorrect": false
                            },
                            {
                                "text": "Sem renovação: certificado do ACM é vitalício",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Dados sensíveis trafegam entre os nós de um cluster EMR e a política exige cifra nesse tráfego interno. Como atender?",
                        "difficulty": "medio",
                        "explanation": "A in-transit encryption entre nós do EMR vem da security configuration, aplicada na criação do cluster. O ALB cifra a entrada do cliente, não o tráfego nó a nó. Logs em S3 e Network Firewall não cifram comunicação interna.",
                        "options": [
                            {
                                "text": "Security configuration do EMR com in-transit encryption",
                                "isCorrect": true
                            },
                            {
                                "text": "Colocar o cluster atrás de um ALB com certificado ACM",
                                "isCorrect": false
                            },
                            {
                                "text": "Habilitar TLS no bucket de logs do cluster no S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar o cluster em VPC com Network Firewall ativo",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sobre instâncias EC2 construídas sobre o Nitro System, o que é verdade para dados em trânsito?",
                        "difficulty": "medio",
                        "explanation": "O Nitro System cifra automaticamente o tráfego em trânsito entre a instância e o armazenamento, como EBS e instance store, sem configuração nem custo. Security group não cifra nada e EBS encryption cobre o repouso do volume.",
                        "options": [
                            {
                                "text": "Tráfego entre instância e armazenamento cifrado automaticamente",
                                "isCorrect": true
                            },
                            {
                                "text": "Tráfego entre instâncias cifrado apenas em peering ou Transit Gateway",
                                "isCorrect": false
                            },
                            {
                                "text": "A cifra exige EBS encryption habilitado no volume anexado",
                                "isCorrect": false
                            },
                            {
                                "text": "Nada é cifrado sem security group com regra TLS de saída",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Microsserviços internos precisam se autenticar mutuamente com certificados da CA interna da empresa, revogáveis, sem custo de CA pública por emissão. Qual combinação atende?",
                        "difficulty": "dificil",
                        "explanation": "Autenticação mútua com certificados privados é o caso do Private CA, que emite e permite revogar sem CA pública. O TLS comum do ACM autentica o servidor, não o cliente. IAM é identidade de conta, não identidade criptográfica de workload, e Secrets Manager guarda segredos, não emite certificados.",
                        "options": [
                            {
                                "text": "AWS Private CA emite os certificados e os serviços exigem mTLS",
                                "isCorrect": true
                            },
                            {
                                "text": "ACM emite certificados públicos e o ALB termina o TLS comum",
                                "isCorrect": false
                            },
                            {
                                "text": "Roles do IAM entre contas substituem os certificados internos",
                                "isCorrect": false
                            },
                            {
                                "text": "Secrets Manager guarda os certificados e faz a rotação por schedule",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Secrets Manager, mascaramento e Private CA",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Secrets Manager, mascaramento e Private CA\n\nO fechamento do módulo reúne três ferramentas de proteção de dados que a prova compara e contrasta: onde mora cada segredo, como mascarar dado sensível que vaza em log e mensagem e como emitir chaves e certificados que atravessam regiões e fronteiras internas."
                    },
                    {
                        "type": "quote",
                        "value": "A prova troca os serviços por preço: **rotação nativa mora no Secrets Manager**; **mascaramento de PII mora nas políticas de proteção do CloudWatch Logs e do SNS**; **certificado privado de CA própria mora no Private CA**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Secrets Manager x Parameter Store\n\n- **AWS Secrets Manager**: feito para segredos. Rotação **automática com Lambda**, versionamento, replicação entre regiões e cobrança **por segredo**.\n- **Parameter Store do SSM**: feito para configuração. Standard sem custo, Advanced pago por parâmetro e **sem rotação nativa**: você consulta, notifica e rotaciona por fora.\n\nA troca que a prova cobra: senha que troca sozinha é Secrets Manager; feature flag de baixo custo é Parameter Store. O meio errado mais comum em questão é pagar segredo por parâmetro de configuração ou esperar rotação do Parameter Store."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Aspecto\",\"Secrets Manager\",\"Parameter Store\"],[\"Rotação\",\"automática com Lambda\",\"manual, por sua conta\"],[\"Cobrança\",\"por segredo ativo\",\"Standard grátis, Advanced pago\"],[\"Caso típico\",\"credencial de banco\",\"feature flag e config\"],[\"Diferencial\",\"replicação entre regiões\",\"ecossistema SSM sem custo\"]] "
                    },
                    {
                        "type": "text",
                        "value": "## 2. Rotação na prática\n\nA rotação usa uma **função Lambda** que o serviço chama no schedule: ela troca a credencial no destino, o banco por exemplo, grava o novo valor no segredo e marca a janela. As estratégias clássicas: **single user**, trocando a senha em uso, e **alternating users**, alternando entre dois usuários para não quebrar sessões em voo. Banco em VPC privado pede a Lambda na mesma rede ou um endpoint."
                    },
                    {
                        "type": "code",
                        "value": "```bash\naws secretsmanager create-secret --name prod/rds/app \\\n  --secret-string '{\"username\":\"app\",\"password\":\"SENHA-INICIAL\"}'\n\naws secretsmanager rotate-secret --secret-id prod/rds/app \\\n  --rotation-lambda-arn arn:aws:lambda:sa-east-1:111122223333:function:rotaciona-rds \\\n  --rotation-rules AutomaticallyAfterDays=30\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Mascaramento de PII em logs e mensagens\n\nO dado sensível mais vazado não é o do banco: é o que **a aplicação loga por engano**. A AWS trouxe mascaramento nativo:\n\n- **CloudWatch Logs data protection policy**: você define identificadores gerenciados, como e-mail, telefone e chave de acesso da AWS, e as ocorrências são **mascaradas** na exibição dos logs, com relatório de auditoria do que foi encontrado. Opera na ingestão, sem mudar a aplicação.\n- **SNS message data protection**: políticas que examinam mensagens publicadas e podem **mascarar ou bloquear** as que contêm dados sensíveis, na entrada ou na saída do tópico.\n\nMascaramento é rede de segurança; a regra continua sendo não emitir o segredo no log."
                    },
                    {
                        "type": "quote",
                        "value": "PII em log não se resolve com permissão de leitura: quem pode ler o log precisa ver o dado mascarado. A data protection policy age na ingestão e na exibição, sem reescrever a aplicação."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Chaves multi-Region\n\n**CMKs multi-Region** nascem com um conjunto de réplicas: mesma chave, **mesmo material e mesmo key ID** em várias regiões. Dado cifrado em uma região decifra na réplica sem chamada entre regiões e sem reencriptação: o desenho clássico de DR e dados globais. As propriedades e a key policy são compartilhadas e você gerencia pela réplica da região em que estiver.\n\nCada réplica continua regional: não existe chave global que se move. O que se replica é a identidade da chave, e é isso que elimina o tráfego entre regiões na hora de decifrar."
                    },
                    {
                        "type": "text",
                        "value": "## 5. AWS Private Certificate Authority\n\nO **AWS Private CA** é uma CA privada gerenciada: você opera uma hierarquia de certificados **privados** para identidades internas de workload, mTLS e dispositivos, sem depender de CA pública. Os certificados podem ser emitidos direto no ACM, com renovação gerenciada, ou pela API para seus serviços; a CA é regional e pode ser compartilhada entre contas da organização.\n\nPara o exame: certificado **privado** com CA própria é Private CA; certificado **público** para os seus sites é ACM. A dupla Private CA mais ACM cobre o ciclo interno completo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- Segredo com troca automática: Secrets Manager; configuração barata: Parameter Store Standard.\n- Logs com PII: data protection policy do CloudWatch Logs; SNS mascara ou bloqueia mensagens.\n- CMK multi-Region replica material e key ID para DR sem reencriptação.\n- Certificado privado de CA própria: AWS Private CA, integrado ao ACM."
                    }
                ],
                "questions": [
                    {
                        "statement": "Credenciais de um banco RDS precisam ser trocadas a cada 30 dias sem intervenção manual. Qual serviço atende por padrão?",
                        "difficulty": "facil",
                        "explanation": "O Secrets Manager rotaciona com função Lambda em schedule configurável, trocando a credencial no destino e no segredo. O Parameter Store não tem rotação nativa, apenas notificação. O KMS rotaciona chaves, não credenciais.",
                        "options": [
                            {
                                "text": "AWS Secrets Manager com rotação programada",
                                "isCorrect": true
                            },
                            {
                                "text": "Parameter Store Advanced com notificação SNS",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM com política de expiração de senha do RDS",
                                "isCorrect": false
                            },
                            {
                                "text": "KMS com rotação anual da chave do banco",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Logs de aplicação no CloudWatch contêm e-mails e telefones digitados por usuários e a auditoria exige mascaramento. Qual recurso aplica?",
                        "difficulty": "facil",
                        "explanation": "A data protection policy do CloudWatch Logs usa identificadores gerenciados para mascarar dados sensíveis na exibição e gerar relatório de auditoria. Filtro de métricas só conta padrões. A Macie analisa objetos no S3, não logs em tempo real.",
                        "options": [
                            {
                                "text": "Data protection policy do CloudWatch Logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Política de bucket negando acesso anônimo ao S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Filtro de métricas com padrão de e-mail no log",
                                "isCorrect": false
                            },
                            {
                                "text": "Macie classificando os objetos do bucket de logs",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma solução de DR cifra dados em uma região e precisa decifrá-los em outra, sem reencriptação e sem chamadas entre regiões. Qual recurso do KMS?",
                        "difficulty": "medio",
                        "explanation": "Chaves multi-Region compartilham material e key ID entre réplicas regionais: cifra em uma, decifra em outra, sem tráfego entre regiões. Alias não replica chave e AWS managed key é regional por serviço. Duas importações do mesmo material criam chaves independentes, sem propriedades compartilhadas.",
                        "options": [
                            {
                                "text": "CMK multi-Region com réplicas por região",
                                "isCorrect": true
                            },
                            {
                                "text": "CMK comum copiada com o mesmo alias em duas regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS managed key replicada pelo próprio serviço",
                                "isCorrect": false
                            },
                            {
                                "text": "Material importado idêntico em duas CMKs distintas",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer emitir certificados TLS internos para dezenas de microsserviços com CA própria, com emissão e renovação integradas ao ACM. Qual serviço?",
                        "difficulty": "medio",
                        "explanation": "O Private CA opera a hierarquia privada e emite certificados que o ACM distribui e renova nos resources. Certificado público do ACM não serve para identidade interna. Secrets Manager armazena e KMS cifra; nenhum dos dois emite certificados.",
                        "options": [
                            {
                                "text": "AWS Private Certificate Authority",
                                "isCorrect": true
                            },
                            {
                                "text": "ACM com certificado público e validação DNS",
                                "isCorrect": false
                            },
                            {
                                "text": "Secrets Manager com certificados versionados",
                                "isCorrect": false
                            },
                            {
                                "text": "KMS com certificados protegidos por envelope",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Time pequeno guarda 40 parâmetros de configuração não sensíveis e 2 senhas de banco que exigem rotação automática, minimizando custo. Qual desenho?",
                        "difficulty": "dificil",
                        "explanation": "Custo manda: Parameter Store Standard é gratuito e serve configuração não sensível, enquanto só as 2 senhas precisam do custo e da rotação do Secrets Manager. Unificar tudo em Secrets Manager paga 42 itens. Parameter Advanced cobra por parâmetro e continua sem rotação nativa.",
                        "options": [
                            {
                                "text": "Parameter Store Standard para os 40 e Secrets Manager para as 2 senhas",
                                "isCorrect": true
                            },
                            {
                                "text": "Tudo no Secrets Manager, unificando a gestão num serviço só",
                                "isCorrect": false
                            },
                            {
                                "text": "Tudo no Parameter Store Advanced, já que paga por parâmetro usado",
                                "isCorrect": false
                            },
                            {
                                "text": "Secrets Manager para os parâmetros e Parameter Store Standard para as senhas",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 6 - Resposta a incidentes e governança",
        "aulas": [
            {
                "titulo": "O plano de resposta a incidentes",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# O plano de resposta a incidentes\n\nO domínio de Incident Response pesa 14% da prova SCS-C03, e quase toda pergunta dele começa muito antes do incidente existir: o que o time preparou, documentou e ensaiou. Esta aula cobre o plano em si: o ciclo de vida da resposta, a diferença entre runbook e playbook, papéis e comunicação, contas de emergência e o ambiente de forense pré-provisionado."
                    },
                    {
                        "type": "quote",
                        "value": "A prova cobra o plano como objeto de engenharia: **runbook técnico contra playbook de orquestração**, **break-glass guardada fora do dia a dia** e **ferramentas de forense prontas antes do incidente**. Sequência errada na contenção reprova mais candidato que nome de serviço esquecido."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O ciclo de vida da resposta\n\nA resposta a incidentes é um processo com fases em ordem definida. A prova espera que você posicione cada ação na fase certa:\n\n1. **Preparar**: escrever o plano, provisionar ferramentas, criar contas de emergência, ensaiar.\n2. **Detectar**: receber o sinal, do finding do GuardDuty ao alarme do CloudWatch, e triar se é incidente de verdade.\n3. **Analisar**: estabelecer o escopo, quais contas, recursos e credenciais foram tocados.\n4. **Conter**: cortar o acesso do atacante sem destruir evidência, tema da próxima aula.\n5. **Erradicar**: remover a causa raiz, incluindo backdoors, usuários criados e persistências.\n6. **Recuperar**: voltar a operar a partir de estado conhecido como limpo, com monitoração reforçada.\n7. **Pós-mortem**: relato sem busca de culpados e lições aplicadas de volta ao plano.\n\nA fase mais longa é a primeira, e ela acontece sem nenhum incidente em curso. Tudo que esta aula descreve, do cofre de credenciais ao bucket de evidência, é a fase de preparação."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Fase\",\"Pergunta central\",\"Entregável típico\"],[\"Preparar\",\"O que já existe antes do incidente?\",\"Plano, runbooks, forense pronta\"],[\"Detectar\",\"Como soubemos que algo aconteceu?\",\"Finding triado como incidente\"],[\"Analisar\",\"Qual o escopo do comprometimento?\",\"Linha do tempo e recursos afetados\"],[\"Conter\",\"Como cortar o acesso preservando prova?\",\"Credenciais revogadas, instância isolada\"],[\"Erradicar\",\"Como remover a causa raiz?\",\"Ambiente limpo ou reconstruído\"],[\"Recuperar\",\"Como voltar a operar com segurança?\",\"Restauração validada e monitorada\"],[\"Pós-mortem\",\"O que aprendemos com o caso?\",\"Relatório e melhorias no plano\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Runbook e playbook\n\nSão documentos diferentes e a prova cobra a distinção:\n\n- O **runbook** é o procedimento técnico passo a passo: o comando exato, na ordem exata, com o critério de sucesso. Objetivo: qualquer engenheiro de plantão executa corretamente mesmo sem ser especialista naquele serviço. Exemplo: revogar as sessões ativas de uma role comprometida.\n- O **playbook** orquestra o incidente inteiro para um tipo de cenário: gatilhos, classificação de severidade, quem faz o quê, quando escalar, como comunicar e quais runbooks acionar. Exemplo: playbook de comprometimento de instância EC2.\n\nNa hora da prova, \"passos técnicos detalhados de execução\" aponta para runbook; \"papéis, comunicação e decisões\" aponta para playbook. Um plano maduro tem os dois, com o playbook referenciando os runbooks."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Papéis, comunicação e escalonamento\n\nIncidente sem papéis definidos vira reunião infinita com o atacante agindo em paralelo. O mínimo que o plano precisa nomear:\n\n- **Comandante do incidente**: decide prioridade e coordena; não executa tarefas técnicas.\n- **Investigadores**: coletam e preservam evidência, analisam o escopo e executam os runbooks.\n- **Comunicação**: única voz que fala com negócio, clientes, imprensa e regulador.\n- **Escrivão**: registra a linha do tempo e as decisões, matéria-prima do pós-mortem.\n\nA comunicação merece regra própria: **ela não pode depender do sistema presumidamente comprometido**. Se o atacante lê o email corporativo, combinar a resposta por ali entrega o próximo passo a ele. O plano define canal alternativo pré-combinado, como bridge telefônica ou chat fora do ambiente afetado, e troca as credenciais de reunião."
                    },
                    {
                        "type": "quote",
                        "value": "Pegadinha recorrente: a questão oferece coordenar a resposta pelo email ou pelo chat da empresa comprometida. A resposta certa sempre move a comunicação para canal fora do alcance do atacante."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Contas de emergência, o break-glass\n\nCenário que motiva o tema: as identidades administrativas foram comprometidas ou travadas, e o time precisa entrar na conta para responder. A prática de **break-glass** existe para esse dia:\n\n- Uma ou poucas contas administrativas de emergência, criadas de propósito, com **MFA próprio**.\n- Mantidas **desabilitadas no dia a dia**, com credenciais guardadas em local seguro e separado, como cofre físico. O que importa para a prova: bloqueadas e fora do uso cotidiano até o incidente.\n- O desbloqueio é evento auditado: gera registro, notifica responsáveis e, após o uso, as credenciais são trocadas e a conta volta ao estado desabilitado.\n- Auditoria periódica confirma que seguem desabilitadas.\n\nO oposto do break-glass é o admin de emergência usado toda semana, que deixa de ser emergência e vira mais uma credencial exposta. A conta root com MFA é assunto próprio e também não é a resposta: o plano quer identidade dedicada, auditável e reversível."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Forense pré-provisionada\n\nO ambiente de análise precisa existir **antes** do incidente, por dois motivos: durante a resposta cada minuto conta, e pressa é ingrediente clássico de erro de configuração que contamina evidência. O kit mínimo de preparação:\n\n- **Instância de forense** (ou AMI pronta para lançar) com as ferramentas de análise instaladas, em região conhecida, com role de acesso próprio.\n- **Bucket de evidência** com versionamento, cifra e política de bucket que nega acesso a tudo e a todos, exceto a role de forense.\n- **VPC de quarentena** pré-criada, com security group que só libera o canal de análise.\n- **Roles dedicadas** com permissão mínima para coletar e depositar evidência.\n\nA política de bucket abaixo é o coração do isolamento: nega `s3:*` para `Principal: *` e abre exceção apenas para o ARN da role de forense. Assim nenhum usuário, mesmo admin de outra conta, mexe na evidência por acidente."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Bucket de evidencia: provisionado na fase de preparacao, antes de qualquer incidente\naws s3api create-bucket --bucket evidencia-forense-acme --region us-east-1\n\naws s3api put-bucket-versioning --bucket evidencia-forense-acme \\\n  --versioning-configuration Status=Enabled\n\n# Bloqueio publico total\naws s3api put-public-access-block --bucket evidencia-forense-acme \\\n  --public-access-block-configuration \\\n  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true\n\n# Politica que nega tudo exceto a role de forense (arquivo do bloco seguinte)\naws s3api put-bucket-policy --bucket evidencia-forense-acme \\\n  --policy file://evidencia-policy.json\n```"
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"SomenteForense\",\n      \"Effect\": \"Deny\",\n      \"Principal\": \"*\",\n      \"Action\": \"s3:*\",\n      \"Resource\": [\n        \"arn:aws:s3:::evidencia-forense-acme\",\n        \"arn:aws:s3:::evidencia-forense-acme/*\"\n      ],\n      \"Condition\": {\n        \"ArnNotLike\": {\n          \"aws:PrincipalArn\": \"arn:aws:iam::111122223333:role/forense\"\n        }\n      }\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. O processo e o serviço de resposta\n\nDuas coisas diferentes carregam nome parecido, e a prova não mistura uma com a outra:\n\n- O **processo de resposta a incidentes** é disciplina: o ciclo, os runbooks, os papéis, os ensaios. Vale para qualquer empresa, independe de produto, e é o que o exame verifica.\n- O **AWS Security Incident Response** é um serviço incluso sem custo adicional nos planos Enterprise Support e Unified Operations; fora desses planos, dá pra assinar pagando por findings ingeridos, com os primeiros 10 mil por mês grátis, que apoia empresas que já operam esse processo, com preparação e suporte de especialistas durante incidentes reais.\n\nTer o serviço não substitui o plano; ter o plano não exige o serviço. Quando a pergunta for sobre o que fazer, a resposta é sempre processo. Se o cenário citar plano Enterprise ou Unified Operations e suporte gerenciado, o serviço entra como recurso corporativo, e nada mais."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- O ciclo é preparar, detectar, analisar, conter, erradicar, recuperar e pós-mortem; a preparação é a maior fase.\n- Runbook é procedimento técnico passo a passo; playbook orquestra papéis, comunicação e decisões.\n- Break-glass: contas administrativas desabilitadas, guardadas fora do dia a dia, desbloqueio auditado.\n- Ambiente de forense se provisiona antes: instância com ferramentas, bucket de evidência com política restritiva, VPC de quarentena.\n- Processo de resposta e serviço de suporte são coisas separadas: a prova cobra o processo."
                    }
                ],
                "questions": [
                    {
                        "statement": "No plano de resposta a incidentes, qual a diferença que a prova cobra entre runbook e playbook?",
                        "difficulty": "facil",
                        "explanation": "Runbook é o procedimento técnico detalhado, executável por quem está de plantão; playbook orquestra o cenário inteiro, com papéis, severidade, escalonamento e comunicação, referenciando os runbooks. As outras opções trocam os conceitos ou inventam divisão por severidade e por área da empresa.",
                        "options": [
                            {
                                "text": "Runbook cobre incidentes críticos; playbook cobre os incidentes de baixa severidade",
                                "isCorrect": false
                            },
                            {
                                "text": "Runbook pertence ao jurídico; playbook pertence ao time de infraestrutura da empresa",
                                "isCorrect": false
                            },
                            {
                                "text": "Runbook é o procedimento técnico passo a passo; playbook orquestra papéis e comunicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Runbook descreve a arquitetura; playbook é a versão executada automaticamente por uma Lambda",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa mantém credenciais administrativas para uso exclusivo em incidentes de segurança. Qual prática está alinhada ao conceito de break-glass?",
                        "difficulty": "facil",
                        "explanation": "Break-glass significa credencial de emergência guardada fora do dia a dia: conta desabilitada, desbloqueio auditado e uso raro. Usuário ativo toda semana, chave no repositório e role compartilhada contradizem a ideia, que é minimizar a superfície até o momento da emergência.",
                        "options": [
                            {
                                "text": "Usuário administrativo ativo, usado pela equipe de plantão a cada semana",
                                "isCorrect": false
                            },
                            {
                                "text": "Chave de acesso do root armazenada no repositório privado do time de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Role compartilhada por todos os engenheiros para agilizar o acesso de emergência",
                                "isCorrect": false
                            },
                            {
                                "text": "Conta desabilitada, guardada fora do dia a dia e ativada só no incidente",
                                "isCorrect": true
                            }
                        ]
                    },
                    {
                        "statement": "O time de segurança quer reduzir o tempo entre a detecção e o início da análise forense em instâncias EC2. Qual prática da fase de preparação atende?",
                        "difficulty": "medio",
                        "explanation": "A preparação manda provisionar antes: instância com ferramentas prontas e bucket de evidência com política restritiva já configurada. Script executado na hora e documento descrevendo passos manuais adicionam atraso e risco de erro; consultoria externa não reduz o tempo interno de resposta.",
                        "options": [
                            {
                                "text": "Documento de arquitetura descrevendo os passos manuais de criação do ambiente",
                                "isCorrect": false
                            },
                            {
                                "text": "Instância de forense e bucket de evidência já prontos antes do incidente",
                                "isCorrect": true
                            },
                            {
                                "text": "Script que provisiona o ambiente na hora, executado quando o incidente começa",
                                "isCorrect": false
                            },
                            {
                                "text": "Contrato com consultoria externa que traz o próprio ambiente em cada chamado",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um incidente confirmado passou por detecção, análise e contenção: os sistemas afetados estão isolados e as credenciais comprometidas foram revogadas. Qual é a próxima fase do ciclo?",
                        "difficulty": "medio",
                        "explanation": "Depois de conter vem erradicar: remover a causa raiz, backdoors e persistências antes de pensar em voltar a operar. Recuperação vem depois da erradicação, o pós-mortem fecha o ciclo e voltar à preparação ignoraria as fases que ainda faltam.",
                        "options": [
                            {
                                "text": "Recuperação, restaurando os sistemas direto do último backup válido",
                                "isCorrect": false
                            },
                            {
                                "text": "Pós-mortem, documentando as lições antes de mexer nos sistemas",
                                "isCorrect": false
                            },
                            {
                                "text": "Preparação, provisionando as ferramentas de forense para a análise",
                                "isCorrect": false
                            },
                            {
                                "text": "Erradicação, removendo a causa raiz dos sistemas afetados",
                                "isCorrect": true
                            }
                        ]
                    },
                    {
                        "statement": "O plano de resposta de uma empresa contém apenas procedimentos técnicos: comandos para isolar instâncias, revogar credenciais e coletar snapshots. Nos incidentes reais, a resposta trava porque ninguém sabe quem decide e quem fala com o cliente. O que falta no plano?",
                        "difficulty": "dificil",
                        "explanation": "Falta a camada de governança: papéis com responsabilidades, matriz de escalonamento e plano de comunicação, exatamente o que o playbook cobre e o runbook não. Mais runbooks e automação aumentam a capacidade técnica sem resolver quem decide; delegar a condução à AWS não é papel do plano interno.",
                        "options": [
                            {
                                "text": "Papéis com responsabilidades, matriz de escalonamento e plano de comunicação",
                                "isCorrect": true
                            },
                            {
                                "text": "Mais runbooks técnicos cobrindo os demais serviços usados na conta da empresa",
                                "isCorrect": false
                            },
                            {
                                "text": "Uma função Lambda central que executa todos os runbooks automaticamente",
                                "isCorrect": false
                            },
                            {
                                "text": "Integração com o suporte da AWS para delegar a eles a condução dos incidentes",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Contendo e investigando um incidente",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Contendo e investigando um incidente\n\nA detecção aconteceu, o finding chegou e o incidente foi declarado. Agora começa o trabalho em que a prova mais cobra ordem de operações: o que fazer primeiro, o que jamais fazer e como investigar sem contaminar a evidência. Os erros clássicos custam caro duas vezes: desligar antes do snapshot destrói prova, e esquecer que credencial temporária já emitida continua válida devolve o acesso ao atacante."
                    },
                    {
                        "type": "quote",
                        "value": "Decore duas sequências e você resolve quase toda questão de contenção da SCS-C03: **revogar credenciais vem antes de mexer na instância**, e **snapshot vem antes de desligar**. Se o enunciado pedir memória, a captura de memória vem antes de tudo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Os primeiros minutos\n\nCom o incidente declarado, três ações correm em paralelo e nenhuma destrói evidência:\n\n- **Cortar o acesso do atacante**, revogando credenciais e fechando os caminhos de entrada.\n- **Preservar o estado** dos recursos afetados para a análise posterior.\n- **Abrir o canal de resposta**: comandante nomeado, linha do tempo aberta, comunicação informada.\n\nO princípio que rege a contenção na nuvem é diferente do datacenter tradicional: **você não precisa desligar nada para isolá-lo**. Recursos AWS se isolam por rede e por identidade, com a instância viva e coletável. Encerrar a instância no primeiro impulso é o erro que a prova mais usa como distractor."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Revogando credenciais\n\nO atacante costuma ter chegado por uma credencial. A revogação tem camadas, e a prova testa se você conhece o alcance de cada uma:\n\n- **Role anexada a instância EC2**: desatachar o instance profile impede a renovação das credenciais, mas **as já emitidas continuam válidas até expirar**. A instância comprometida segue usando o que tem em cache.\n- **Sessões ativas de role assumida**: para revogar imediatamente, aplica-se na role uma **policy inline com `Deny` de tudo, condicionada a `aws:TokenIssueTime`** anterior ao momento da revogação. As sessões emitidas antes do timestamp morrem na hora; as emitidas depois seguem sob as políticas normais.\n- **Chave de acesso de usuário IAM**: desabilitar primeiro, preservando a trilha para investigação, e rotacionar depois.\n- **Usuário comprometido**: resetar a senha e remover os dispositivos MFA associados.\n\nO comando abaixo aplica a política de revogação. O timestamp fixa o corte: sessões emitidas antes dele perdem tudo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Revoga na hora todas as sessoes da role emitidas antes do timestamp\naws iam put-role-policy \\\n  --role-name RoleComprometida \\\n  --policy-name revoga-sessoes \\\n  --policy-document '{\n    \"Version\": \"2012-10-17\",\n    \"Statement\": [{\n      \"Sid\": \"RevogaSessoesAnteriores\",\n      \"Effect\": \"Deny\",\n      \"Action\": \"*\",\n      \"Resource\": \"*\",\n      \"Condition\": {\n        \"DateLessThan\": {\"aws:TokenIssueTime\": \"2026-12-04T14:00:00Z\"}\n      }\n    }]\n  }'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Isolando a instância\n\nO isolamento padrão da prova é trocar os **security groups** anexados por um **security group de quarentena**: nenhuma regra de entrada liberada, exceto o canal que o host de análise usa. O atacante perde a conexão de comando e controle, e a instância segue viva para forense.\n\nVariação mais forte: **mover a instância para uma VPC de quarentena** pré-criada, tirando-a de perto dos recursos de produção. O movimento preserva a instância, mas muda IP e contexto de rede, portanto registre o estado anterior.\n\nO que a prova reprova: **encerrar ou desligar antes de capturar a evidência** destrói memória e às vezes disco; **remover a instância do balanceador** é contenção pela metade, porque o atacante segue alcançando o alvo diretamente."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Ação\",\"O que resolve\",\"Limitação\"],[\"Desatachar o instance profile\",\"Instância para de renovar credenciais\",\"Sessões já emitidas seguem válidas\"],[\"Policy inline com Deny por TokenIssueTime\",\"Mata na hora as sessões ativas da role\",\"Só corta sessões emitidas antes do corte\"],[\"Snapshot do EBS\",\"Preserva o disco como evidência\",\"Não captura memória volátil\"],[\"Security group de quarentena\",\"Bloqueia o tráfego do atacante\",\"Precisa manter aberto só o canal forense\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Evidência: a ordem importa\n\nA regra de ouro da forense em EC2: **snapshot do EBS antes de desligar ou encerrar**. O snapshot copia o disco no estado em que o incidente o deixou, com os artefatos do atacante: processos persistidos, chaves, tarefas agendadas, binários. Feito o snapshot, a instância pode ser desligada com a evidência preservada.\n\nA ressalva que separa candidatos: **memória é volátil**. Desligar, reiniciar ou mesmo parte das ações de resposta limpam a RAM, onde vivem processos em execução e chaves em uso. Se a investigação precisa de memória, a captura acontece **antes** de qualquer desligamento, com ferramenta apropriada rodando na instância.\n\nDo snapshot para frente, cadeia de custódia: cópia cifrada enviada ao bucket de evidência da conta de segurança, registro de quem manuseou e quando, hash do artefato. Evidência que passou por dono desconhecido perde valor."
                    },
                    {
                        "type": "quote",
                        "value": "Na prova, a sequência sempre vence o atalho: memória antes de tudo, snapshot antes de desligar, evidência no bucket restrito da conta de segurança, e só então a limpeza."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Contenção automática\n\nQuando a escala cresce, responder finding um a um não acompanha. O desenho clássico de contenção automática:\n\n1. **GuardDuty** gera o finding, por exemplo de execução maliciosa em EC2.\n2. **EventBridge** recebe o evento do tipo GuardDuty Finding e uma regra casa com o `type` e a severidade desejados.\n3. **Lambda** executa o play de contenção: tira snapshot, troca o security group pelo de quarentena e notifica o canal de resposta.\n\nAutomatize somente plays claros e reversíveis, e teste com finding controlado antes de confiar. Contenção automática mal calibrada derruba produção por falso positivo, e o plano precisa prever o caminho de volta."
                    },
                    {
                        "type": "code",
                        "value": "```python\nimport boto3\n\nec2 = boto3.client(\"ec2\")\nSG_QUARENTENA = \"sg-0123456789abcdef0\"  # criado antes, sem entrada liberada\n\ndef lambda_handler(event, context):\n    finding = event[\"detail\"]\n    instance_id = finding[\"resource\"][\"instanceDetails\"][\"instanceId\"]\n\n    # 1. evidencia primeiro: snapshot de cada volume anexado\n    volumes = ec2.describe_volumes(\n        Filters=[{\"Name\": \"attachment.instance-id\", \"Values\": [instance_id]}]\n    )[\"Volumes\"]\n    for vol in volumes:\n        ec2.create_snapshot(\n            VolumeId=vol[\"VolumeId\"],\n            Description=f\"evidencia do incidente {instance_id}\",\n            TagSpecifications=[{\n                \"ResourceType\": \"snapshot\",\n                \"Tags\": [{\"Key\": \"finding\", \"Value\": finding[\"id\"]}],\n            }],\n        )\n\n    # 2. isolamento: substitui os grupos de cada interface de rede\n    resposta = ec2.describe_instances(InstanceIds=[instance_id])\n    for reserva in resposta[\"Reservations\"]:\n        for instancia in reserva[\"Instances\"]:\n            for eni in instancia[\"NetworkInterfaces\"]:\n                ec2.modify_network_interface_attribute(\n                    NetworkInterfaceId=eni[\"NetworkInterfaceId\"],\n                    Groups=[SG_QUARENTENA],\n                )\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Investigando o incidente\n\nCom a contenção de pé, a investigação responde três perguntas com ferramentas diferentes:\n\n- **Amazon Detective**: parte dos findings e monta o grafo de relacionamentos, quem usou qual credencial, de qual IP, alcançando o quê. Reduz semanas de correlação manual a horas de navegação.\n- **CloudTrail lookup**: a fonte primária de quem chamou qual API, quando e de onde. A busca por usuário, recurso ou evento responde o quem e o quando.\n- **VPC Flow Logs**: o tráfego aceito e rejeitado na rede, essencial para reconstruir exfiltração e movimento lateral.\n\nA prova costuma oferecer o trio embaralhado: quando a pergunta é correlacionar comportamento ao longo do tempo, a resposta é Detective; pergunta de registro de chamada é CloudTrail; pergunta de pacote é flow log."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Revogar credenciais vem antes de mexer na instância; desatachar o instance profile não mata sessões já emitidas, a policy inline com `aws:TokenIssueTime` mata.\n- Isolamento é security group de quarentena ou VPC de quarentena, nunca encerrar antes de capturar a evidência.\n- Snapshot antes de desligar; memória, se necessária, antes de tudo.\n- GuardDuty mais EventBridge mais Lambda é o desenho de contenção automática.\n- Detective correlaciona, CloudTrail registra chamadas, VPC Flow Logs registram pacotes."
                    }
                ],
                "questions": [
                    {
                        "statement": "Um analista confirma o comprometimento de uma instância EC2 e precisa preservar o estado do disco para a investigação. Qual a ordem correta das ações?",
                        "difficulty": "facil",
                        "explanation": "A evidência vem primeiro: snapshot do EBS com a instância ainda no estado do incidente, e só então desligar ou encerrar. Desligar antes destrói estado volátil, encerrar sem snapshot apaga o disco e reiniciar limpa processos de memória antes da captura.",
                        "options": [
                            {
                                "text": "Capturar snapshot do EBS antes de desligar ou encerrar a instância",
                                "isCorrect": true
                            },
                            {
                                "text": "Desligar a instância primeiro e criar o snapshot com a imagem parada",
                                "isCorrect": false
                            },
                            {
                                "text": "Encerrar a instância e restaurar o último backup para a análise",
                                "isCorrect": false
                            },
                            {
                                "text": "Reiniciar a instância para limpar processos maliciosos e então imageá-la",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Qual abordagem isola uma instância comprometida preservando o ambiente para análise forense?",
                        "difficulty": "facil",
                        "explanation": "O security group de quarentena corta o tráfego do atacante mantendo a instância viva e coletável, com entrada apenas para o canal forense. Encerrar destrói evidência; tirar do balanceador é contenção parcial, pois o alvo segue acessível; bloquear IP conhecido não sobrevive à troca de endereço.",
                        "options": [
                            {
                                "text": "Trocar o security group por um de quarentena que só permite acesso forense",
                                "isCorrect": true
                            },
                            {
                                "text": "Encerrar a instância imediatamente para cortar o acesso do atacante",
                                "isCorrect": false
                            },
                            {
                                "text": "Remover a instância do balanceador de carga e deixá-la ativa na mesma sub-rede",
                                "isCorrect": false
                            },
                            {
                                "text": "Bloquear o IP do atacante no NACL da sub-rede e seguir monitorando de perto",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma role foi comprometida e existem sessões ativas com credenciais temporárias já emitidas por STS. Desatachar a role da instância não resolve. Como revogar imediatamente essas sessões?",
                        "difficulty": "medio",
                        "explanation": "Credencial temporária já emitida segue válida até expirar; o corte imediato é uma policy inline na role com Deny total condicionado a aws:TokenIssueTime anterior à revogação. Rotacionar chave de acesso não afeta sessões STS, deletar a role destrói a auditoria sem cortar garantido e aumentar a duração piora o problema.",
                        "options": [
                            {
                                "text": "Aplicar na role uma policy inline de Deny condicionada a aws:TokenIssueTime",
                                "isCorrect": true
                            },
                            {
                                "text": "Rotacionar a chave de acesso da role no console do IAM e aguardar a expiração natural",
                                "isCorrect": false
                            },
                            {
                                "text": "Deletar a role, o que invalida de imediato todas as sessões ativas dela",
                                "isCorrect": false
                            },
                            {
                                "text": "Aumentar a duração máxima da sessão da role para forçar renovação das credenciais",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Durante a investigação de um comprometimento, o time precisa reconstruir o comportamento do atacante ao longo do tempo: quais credenciais ele usou, de quais IPs e o que alcançou. Qual serviço foi desenhado para essa investigação?",
                        "difficulty": "medio",
                        "explanation": "Amazon Detective ingere findings, CloudTrail e logs de rede e monta o grafo de comportamento, acelerando exatamente essa correlação. CloudTrail lookup responde consultas pontuais de evento; VPC Flow Logs mostram tráfego sem contexto de identidade; CloudWatch Logs Insights consulta logs de aplicação.",
                        "options": [
                            {
                                "text": "Amazon Detective",
                                "isCorrect": true
                            },
                            {
                                "text": "VPC Flow Logs consultados com Athena",
                                "isCorrect": false
                            },
                            {
                                "text": "CloudWatch Logs Insights",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Config com o agregador da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma empresa opera centenas de contas e quer que instâncias com finding de comprometimento sejam contidas em minutos, sem depender de plantão. O GuardDuty já está habilitado em toda a organização. Qual arquitetura entrega a contenção automática?",
                        "difficulty": "dificil",
                        "explanation": "O desenho é EventBridge casando o finding do GuardDuty com uma Lambda que executa o play de contenção: snapshot e isolamento por security group de quarentena. Security Hub consolida e notifica sem agir, Inspector encontra vulnerabilidade sem conter e Config remedia configuração non-compliant, não ameaça.",
                        "options": [
                            {
                                "text": "EventBridge captura o finding e aciona uma Lambda de contenção",
                                "isCorrect": true
                            },
                            {
                                "text": "Config avalia a instância e remedia com um documento do SSM Automation",
                                "isCorrect": false
                            },
                            {
                                "text": "Security Hub consolida o finding e abre um ticket para o plantão agir",
                                "isCorrect": false
                            },
                            {
                                "text": "Inspector varre a instância e bloqueia o tráfego no security group dela",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Estratégia multi-account e Control Tower",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estratégia multi-account e Control Tower\n\nO domínio de Security Foundations and Governance pesa 14% da prova, e sua primeira metade é desenho de contas: quantas contas, com qual papel, e quem cerca o quê. A resposta da AWS moderna é quase sempre separar: management só comanda, segurança observa e arquiva, workloads rodam longe dos comandos. Esta aula monta esse desenho e apresenta o Control Tower como o caminho gerenciado de chegar nele."
                    },
                    {
                        "type": "quote",
                        "value": "Respostas quase automáticas da prova: **logs e ferramentas de segurança na conta de segurança dedicada**, **nenhum workload na management** e **Control Tower quando o enunciado pedir landing zone pronta com guardrails**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Por que várias contas\n\nA conta AWS é a fronteira mais forte que existe na plataforma: política, cota, faturamento e raio de explosão. Uma única conta gigante mistura produção com teste, permissão de analytics com permissão de deploy, e vira espaguete de IAM que ninguém audita.\n\nSeparar em várias contas traz:\n\n- **Raio de explosão menor**: comprometer a conta de dev não dá acesso à produção.\n- **Cotas isoladas**: cada conta tem seus limites próprios.\n- **Governança por ambiente**: SCPs diferentes para produção e não produção.\n- **Faturamento e propriedade claros**: cada conta tem dono e finalidade.\n- **IAM mais simples**: políticas pequenas dentro de contas de propósito único."
                    },
                    {
                        "type": "text",
                        "value": "## 2. A anatomia mínima\n\nO desenho baseline da prova tem três famílias de conta:\n\n- **Conta de management**: só Organizations, SCPs e pagamento. Nenhum workload e MFA forte em quem a opera.\n- **Conta de segurança**: recebe os logs da organização e centraliza as ferramentas, de GuardDuty a Detective, junto com o ambiente de resposta a incidentes.\n- **Contas de workload**: produção e não produção em OUs separadas, cada uma com seus aplicativos e dados.\n\nEntre elas, as **OUs** da Organizations agrupam contas por finalidade, e as políticas se aplicam por OU: uma SCP para a OU de produção, outra mais permissiva para a de desenvolvimento."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Conta\",\"Função\",\"Regra prática\"],[\"Management\",\"Organizations, SCPs, pagamento\",\"Nenhum workload roda aqui\"],[\"Segurança\",\"Logs da organização e ferramentas\",\"Acesso mínimo, sem aplicação\"],[\"Workload de produção\",\"Sistemas que servem o negócio\",\"Mudança controlada e monitorada\"],[\"Workload de não produção\",\"Desenvolvimento e teste\",\"Liberdade maior dentro de cercas\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. A conta de segurança\n\nCentralizar nela é o padrão cobrado por duas razões: **acesso mínimo** e **evidência à prova de alteração**.\n\nA trilha da organização do CloudTrail entrega os eventos de todas as contas em um bucket de log archive que mora nela, com versionamento e política que impede até administradores de outras contas de apagar o histórico. GuardDuty, Security Hub e Inspector rodam de lá como administradores delegados, enxergando a organização inteira.\n\nQuando o incidente chegar, o bucket de evidência e a instância de forense da aula 1 já moram aqui. A prova pergunta exatamente isso: onde arquivar logs para que comprometer uma conta de workload não apague a trilha. Resposta: em outra conta, a de segurança."
                    },
                    {
                        "type": "text",
                        "value": "## 4. AWS Control Tower\n\nMontar landing zone na mão é trabalhoso e propenso a erro. O **Control Tower** é o caminho gerenciado: uma implantação guiada que entrega o desenho multi-account com as melhores práticas de fábrica:\n\n- **Estrutura de OUs e contas** de partida, incluindo a conta de segurança para logs e auditoria.\n- **Trilha da organização** do CloudTrail já entregando os eventos no log archive.\n- **Config agregado** para toda a organização, com visão central de conformidade.\n- **Account Factory** para criar contas novas padronizadas, com o mesmo baseline.\n- **Guardrails**, o nome do Control Tower para as cercas de governança, em três tipos: **preventivos** (SCPs que bloqueiam a ação), **detectivos** (regras do Config que sinalizam o desvio) e **proativos** (verificações antes do provisionamento).\n\nNa prova, landing zone pronta com guardrails e logs centralizados de fábrica é Control Tower; montar cada peça manualmente com CloudFormation e SCPs escritos à mão é a alternativa que o enunciado descreve quando quer o outro caminho."
                    },
                    {
                        "type": "text",
                        "value": "## 5. SCPs como cercas\n\nA **Service Control Policy** define o teto do que cada conta pode fazer. A regra que a prova cobra sem dó: **SCP não concede nada**. Ela apenas limita; dentro do teto, quem decide é o IAM da conta. Usuário admin em conta sob SCP restritiva segue restrito por ela.\n\nUsos clássicos de cerca organizacional:\n\n- Bloquear regiões não aprovadas na organização inteira.\n- Impedir que alguém desative o CloudTrail ou deixe uma região de fora.\n- Proibir o uso da conta root nas operações do dia a dia.\n- Negar deixar buckets públicos, quando a política da empresa for essa."
                    },
                    {
                        "type": "code",
                        "value": "```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"BloqueiaRegioesNaoAprovadas\",\n      \"Effect\": \"Deny\",\n      \"Action\": \"*\",\n      \"Resource\": \"*\",\n      \"Condition\": {\n        \"StringNotEquals\": {\n          \"aws:RequestedRegion\": [\"us-east-1\", \"sa-east-1\"]\n        }\n      }\n    }\n  ]\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Delegated administration\n\nOperar as ferramentas de segurança de toda a organização exigia usar a management para tudo, o que contraria a regra de não mexer nela sem necessidade. O recurso que resolve é o **administrador delegado**: serviços como GuardDuty, Security Hub, Inspector e Macie aceitam uma conta membro como administradora.\n\nCom a delegação feita uma única vez a partir da management, o dia a dia acontece todo na conta de segurança: habilitar membros, gerenciar findings, exportar relatórios. A management volta a ser o cofre que ninguém abre, e as credenciais expostas no operacional são as da conta de segurança, com permissões do escopo certo."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Ambientes separados de verdade\n\nSeparar produção de não produção em contas distintas só entrega valor com cercas diferentes para cada OU:\n\n- OU de produção: SCP restritiva, mudança só por pipeline, monitoração intensa.\n- OU de não produção: SCP mais permissiva, liberdade para experimentar, mantendo as cercas do que é inaceitável em qualquer lugar, como desligar a trilha de auditoria.\n- Contas novas nascem pela Account Factory com o mesmo baseline: logs agregando, guardrails e tags corretos desde o primeiro minuto.\n\nO teste de mesa da prova: o analista de dev não deve conseguir, nem com credencial de admin da própria conta, desligar a trilha de auditoria ou criar recurso fora das regiões aprovadas. Se o cenário pedir isso como garantia, a resposta é SCP na OU, não política de IAM em cada usuário."
                    },
                    {
                        "type": "text",
                        "value": "## 8. Resumo da aula\n\n- Anatomia mínima: management comanda, segurança arquiva e investiga, workloads rodam separados por ambiente.\n- Logs da organização no log archive da conta de segurança, fora do alcance das contas de workload.\n- Control Tower entrega landing zone com guardrails, trilha da organização e Config agregado de fábrica.\n- SCP limita e nunca concede; é a cerca que vale para toda a OU.\n- Delegated administration tira a operação de segurança do dia a dia da management."
                    }
                ],
                "questions": [
                    {
                        "statement": "Onde a prova manda centralizar os logs de auditoria de uma organização AWS?",
                        "difficulty": "facil",
                        "explanation": "O padrão é a conta de segurança dedicada, recebendo a trilha da organização em bucket com acesso restrito. Na management não, porque ela não deve carregar nem logs nem workload; na conta de produção o log fica exposto ao próprio comprometimento; espalhado por conta não existe visão única.",
                        "options": [
                            {
                                "text": "Na conta de segurança dedicada, separada da conta management",
                                "isCorrect": true
                            },
                            {
                                "text": "Na conta management, junto com o pagamento e as SCPs da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Na conta de produção, que já concentra os workloads mais críticos",
                                "isCorrect": false
                            },
                            {
                                "text": "Em um bucket dentro de cada conta, replicado depois para a management",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O que o AWS Control Tower entrega de fábrica em uma implantação padrão?",
                        "difficulty": "facil",
                        "explanation": "Control Tower é a landing zone gerenciada: estrutura de OUs e contas, guardrails nos três tipos, trilha da organização e Config agregado. Detecção de ameaças é papel do GuardDuty, correção de vulnerabilidade de instância não faz parte da implantação e WAF de borda não vem no pacote.",
                        "options": [
                            {
                                "text": "Landing zone com guardrails, trilha da organização e Config agregado",
                                "isCorrect": true
                            },
                            {
                                "text": "Detecção de ameaças com Machine Learning nas contas membros da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Correção automática de vulnerabilidades nas instâncias EC2 da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "WAF gerenciado aplicado na borda de todas as contas da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Por que a prova reprova rodar workloads na conta management da organização?",
                        "difficulty": "medio",
                        "explanation": "A management concentra o controle de toda a organização: comprometê-la expõe SCPs, contas e pagamento. Ela não deixa de ter acesso a serviços, o custo é o mesmo e o CloudTrail registra as chamadas dela normalmente; o problema é o risco, não limitação técnica.",
                        "options": [
                            {
                                "text": "Comprometer a management expõe o controle de toda a organização",
                                "isCorrect": true
                            },
                            {
                                "text": "A management não tem acesso a serviços de computação como o EC2",
                                "isCorrect": false
                            },
                            {
                                "text": "Cada workload na management paga o dobro da taxa de transferência",
                                "isCorrect": false
                            },
                            {
                                "text": "O CloudTrail não registra chamadas de API feitas na conta management",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time quer impedir que qualquer conta da organização crie recursos fora das regiões aprovadas. Qual mecanismo entrega essa cerca preventiva?",
                        "difficulty": "medio",
                        "explanation": "SCP aplicada na OU com Deny condicionado a aws:RequestedRegion bloqueia a ação antes de acontecer, valendo para toda conta da OU. Regra do Config detecta o desvio depois, política de IAM por usuário não cobre a conta inteira e Inspector avalia vulnerabilidade, não região.",
                        "options": [
                            {
                                "text": "SCP na OU com Deny condicionado a aws:RequestedRegion",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra do Config que marca contas non-compliant nas outras regiões",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM policy anexada a cada usuário das contas membros da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Baseline do Inspector que falha recursos avaliados fora da região",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa quer operar GuardDuty e Security Hub para toda a organização a partir da conta de segurança, mantendo a management fora do dia a dia operacional. Qual recurso das ferramentas de segurança permite isso?",
                        "difficulty": "dificil",
                        "explanation": "O administrador delegado nomeia a conta de segurança como administradora do serviço na organização, e toda a operação acontece nela. Assumir role da management diariamente mantém o problema, replicar findings perde a gestão central e criar usuários cruzados vai contra o modelo de identidade.",
                        "options": [
                            {
                                "text": "Delegated administration para a conta de segurança",
                                "isCorrect": true
                            },
                            {
                                "text": "Configurar trust policy para assumir role da management no dia a dia",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicar os findings para a conta de segurança com o Data Firehose",
                                "isCorrect": false
                            },
                            {
                                "text": "Criar usuários IAM da conta de segurança com acesso na management",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Conformidade contínua com AWS Config",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Conformidade contínua com AWS Config\n\nConformidade não é auditoria anual: é o estado de todos os recursos, avaliado a cada mudança. O AWS Config é o serviço que registra o inventário, avalia cada recurso contra regras e expõe quem está fora do padrão. Esta aula cobre o Config sozinho, o Config com remediação automática e a divisão de trabalho com Inspector e Security Hub, triagem que a prova adora."
                    },
                    {
                        "type": "quote",
                        "value": "Guarde a triagem: **Config avalia configuração**, **Inspector acha vulnerabilidade de software** e **Security Hub consolida findings**. Toda questão de governança que pergunta qual serviço usar é uma dessas três respostas disfarçada."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que o Config faz\n\nO Config mantém três entregas que se complementam:\n\n- **Inventário**: cada recurso AWS da conta, com seus atributos e as relações entre eles, registrados conforme mudam.\n- **Linha do tempo de configuração**: o histórico de como o recurso era em qualquer data e o que mudou, integrado ao CloudTrail para mostrar quem fez a mudança.\n- **Avaliação de conformidade**: regras que marcam cada recurso como compliant ou non-compliant.\n\nO gravador do Config observa as mudanças; a partir delas, as regras rodam. Uma pergunta típica de auditoria, como quem deixou esse bucket público e quando, se responde navegando a linha do tempo do recurso e o evento do CloudTrail associado."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Regras gerenciadas e customizadas\n\nAs regras vêm em duas famílias:\n\n- **Gerenciadas**: mantidas pela AWS, prontas para habilitar. Cobrem os controles comuns, como cifra de volume, bucket público, MFA da root e política de senha.\n- **Customizadas**: escritas por você como função **Lambda** que recebe o evento de mudança e devolve o veredito compliant ou non-compliant. São o caminho para regra de negócio interna sem equivalente gerenciado, como descrição de security group seguindo a nomenclatura da empresa.\n\nQuanto ao gatilho, uma regra roda **quando a configuração muda** (change triggered) ou **em agenda** (periodic), usada quando o que se avalia não é um recurso específico, como a política de senha da conta."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Regra gerenciada\",\"O que avalia\"],[\"ENCRYPTED_VOLUMES\",\"Volumes EBS cifrados em repouso\"],[\"S3_BUCKET_PUBLIC_READ_PROHIBITED\",\"Leitura pública em buckets S3\"],[\"ROOT_ACCOUNT_MFA_ENABLED\",\"MFA habilitado na conta root\"],[\"RDS_STORAGE_ENCRYPTED\",\"Cifra nos bancos RDS\"],[\"IAM_PASSWORD_POLICY\",\"Política de senha do IAM\"],[\"VPC_FLOW_LOGS_ENABLED\",\"Flow logs habilitado na VPC\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Non-compliant e remediação automática\n\nMarcar o recurso fora do padrão é metade do trabalho; a conformidade contínua fecha o ciclo **corrigindo**. O Config integra o **SSM Automation** para remediar: documentos prontos executam o conserto, como desabilitar o acesso público de um bucket, e a remediação pode disparar **automaticamente** quando o recurso fica non-compliant, com tentativas e intervalos configuráveis.\n\nO desenho clássico cobrado em prova: regra `S3_BUCKET_PUBLIC_READ_PROHIBITED` com remediação automática pelo documento `AWS-DisableS3BucketPublicReadWrite`. O bucket vira público às 3 da manhã e volta a fechar sem ninguém acordar. A role de automação precisa das permissões para executar o conserto, e nada mais."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# Regra que proibe leitura publica em buckets\naws configservice put-config-rule --config-rule '{\n  \"ConfigRuleName\": \"s3-bucket-public-read-prohibited\",\n  \"Source\": {\n    \"Owner\": \"AWS\",\n    \"SourceIdentifier\": \"S3_BUCKET_PUBLIC_READ_PROHIBITED\"\n  }\n}'\n\n# Remediaccao automatica: documento SSM Automation que fecha o bucket\naws configservice put-remediation-configurations --remediation-configurations '{\n  \"ConfigRuleName\": \"s3-bucket-public-read-prohibited\",\n  \"TargetType\": \"SSM_DOCUMENT\",\n  \"TargetId\": \"AWS-DisableS3BucketPublicReadWrite\",\n  \"Automatic\": true,\n  \"MaximumAutomaticAttempts\": 3,\n  \"RetryLeftSeconds\": 120,\n  \"Parameters\": {\n    \"S3BucketName\": {\"ResourceValue\": {\"Value\": \"RESOURCE_ID\"}},\n    \"AutomationAssumeRole\": {\n      \"StaticValue\": {\n        \"Values\": [\"arn:aws:iam::111122223333:role/config-remediation\"]\n      }\n    }\n  }\n}'\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 4. Agregação multi-account\n\nCom a estratégia multi-account da aula anterior, avaliar conta por conta e região por região, no console, não escala. O recurso do Config para isso é o **aggregator**: configurado em uma conta central, tipicamente a de segurança, ele coleta os dados de conformidade de todas as contas e regiões autorizadas e apresenta a visão única.\n\nO auditor pergunta quantos recursos non-compliant existem na organização e a resposta sai de um console só. O padrão de prova é esse: avaliação centralizada de configuração de múltiplas contas em um lugar é aggregator do Config."
                    },
                    {
                        "type": "quote",
                        "value": "A triagem que mais aparece: o volume nasceu sem cifra é Config; a instância tem CVE no sistema operacional é Inspector; onde vejo tudo junto é Security Hub. Trocar essas respostas é o erro mais caro do domínio de governança."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Config, Inspector e Security Hub\n\nOs três serviços se complementam sem sobreposição:\n\n- **AWS Config** avalia **configuração**: o recurso está como a regra manda? Cifra ativada, bucket fechado, MFA presente.\n- **Amazon Inspector** encontra **vulnerabilidades de software e rede**: CVEs no sistema operacional e nas imagens de contêiner, exposição de porta em EC2.\n- **AWS Security Hub** **consolida**: recebe findings dos dois e dos demais serviços de segurança, avalia contra padrões como o CIS AWS Foundations Benchmark e apresenta a nota de conformidade em um painel.\n\nO Security Hub depende do Config habilitado para rodar seus padrões de conformidade, porque consome o resultado das avaliações. A dependência não muda a divisão de trabalho: Config é a fonte da conformidade de configuração, Security Hub é a vitrine consolidada."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Pergunta do cenário\",\"Serviço\"],[\"O volume EBS nasceu sem cifra?\",\"AWS Config\"],[\"A instância tem CVE conhecida no SO?\",\"Amazon Inspector\"],[\"Onde acompanho tudo num painel só?\",\"Security Hub\"],[\"Quem mudou a configuração e quando?\",\"Config integrado ao CloudTrail\"],[\"Bucket ficou público sem ninguém saber?\",\"Config com regra gerenciada\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 6. Fechando o loop\n\nConformidade contínua é ciclo, não relatório:\n\n1. **Prevenir**: infraestrutura como código revisada e pipeline com checagem de política, assunto da próxima aula, para que o recurso nasça certo.\n2. **Detectar**: regras do Config e painel do Security Hub para o que escapar.\n3. **Remediar**: SSM Automation automático no desvio conhecido e runbook para o resto.\n4. **Aprender**: o desvio repetido indica lacuna no pipeline ou na cerca, e volta como melhoria.\n\nO drift que o Config detecta quase sempre nasceu de mudança manual fora do pipeline. A conversa de arquitetura que a prova induz é essa: detectar com Config, remediar com Automation e matar a causa mudando o processo de mudança."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Config entrega inventário, linha do tempo e avaliação de conformidade de configuração.\n- Regras gerenciadas cobrem o comum; regras custom com Lambda cobrem regra de negócio interna.\n- Remediação automática é SSM Automation disparado pela regra.\n- Aggregator centraliza a visão multi-account e multi-região na conta de segurança.\n- Na triagem: Config é configuração, Inspector é vulnerabilidade, Security Hub é consolidação."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual é o papel do AWS Config na stack de segurança cobrada pela prova?",
                        "difficulty": "facil",
                        "explanation": "O Config registra o inventário e avalia a configuração dos recursos contra regras de conformidade. Consolidar findings em painel é papel do Security Hub, achar CVEs é do Inspector e registrar chamadas de API é do CloudTrail.",
                        "options": [
                            {
                                "text": "Avaliar configurações de recursos contra regras de conformidade",
                                "isCorrect": true
                            },
                            {
                                "text": "Consolidar findings de vários serviços num painel de segurança",
                                "isCorrect": false
                            },
                            {
                                "text": "Encontrar vulnerabilidades de software nas instâncias EC2",
                                "isCorrect": false
                            },
                            {
                                "text": "Registrar todas as chamadas de API feitas em cada conta da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma regra do Config marca buckets com leitura pública como non-compliant e o time quer a correção sem intervenção manual. O que habilitar?",
                        "difficulty": "facil",
                        "explanation": "A remediação automática do Config usa documentos do SSM Automation, como o AWS-DisableS3BucketPublicReadWrite, disparados quando o recurso fica non-compliant. Notificação por email não corrige, Lambda agendada reinventa o serviço e reverter change set só alcança o que veio do CloudFormation.",
                        "options": [
                            {
                                "text": "Remediação automática com SSM Automation na regra",
                                "isCorrect": true
                            },
                            {
                                "text": "Notificação por email do Security Hub para o dono do recurso",
                                "isCorrect": false
                            },
                            {
                                "text": "Lambda agendada diariamente que varre e corrige todos os buckets",
                                "isCorrect": false
                            },
                            {
                                "text": "Reverter o change set do CloudFormation que criou o bucket público",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O auditor quer saber se o sistema operacional das instâncias EC2 contém vulnerabilidades conhecidas, algo fora do alcance das regras de configuração do Config. Qual serviço responde?",
                        "difficulty": "medio",
                        "explanation": "Vulnerabilidade de software e de rede é território do Inspector, que varre instâncias e imagens em busca de CVEs e exposições. Config avalia configuração, Security Hub consolida findings e Macie classifica dados sensíveis no S3.",
                        "options": [
                            {
                                "text": "Amazon Inspector",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Config com regra customizada em Lambda",
                                "isCorrect": false
                            },
                            {
                                "text": "AWS Security Hub com o padrão CIS aplicado",
                                "isCorrect": false
                            },
                            {
                                "text": "Amazon Macie com classificação de dados sensíveis",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time precisa avaliar um requisito interno para o qual não existe regra gerenciada: todo security group precisa ter a descrição no padrão de nomenclatura da empresa. Como implementar no Config?",
                        "difficulty": "medio",
                        "explanation": "Regra de negócio interna sem equivalente gerenciado vira regra customizada, avaliada por uma função Lambda sua que recebe a mudança e devolve o veredito. SCP não avalia a descrição de recursos existentes e o Security Hub não cria verificação própria fora dos padrões que já traz.",
                        "options": [
                            {
                                "text": "Regra custom do Config avaliada por uma função Lambda própria",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra gerenciada do Config com o parâmetro de descrição ativado",
                                "isCorrect": false
                            },
                            {
                                "text": "Política de SCP que nega a criação de grupos fora do padrão interno",
                                "isCorrect": false
                            },
                            {
                                "text": "Item do Security Hub mapeado no padrão CIS da organização",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A auditoria precisa da visão de conformidade de configuração de todas as contas e todas as regiões da organização, em um único lugar e com o menor esforço operacional. Qual recurso entrega?",
                        "difficulty": "dificil",
                        "explanation": "O aggregator do Config, configurado na conta de segurança, coleta os dados de conformidade de todas as contas e regiões autorizadas em uma visão única. A trilha do CloudTrail mostra chamadas e não avaliação, exportar findings gera relatório e não estado vivo, e laço de Lambda por conta é esforço manual disfarçado.",
                        "options": [
                            {
                                "text": "Config aggregator na conta de segurança",
                                "isCorrect": true
                            },
                            {
                                "text": "Trilha da organização no CloudTrail exportada para o S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação diária dos findings do Security Hub para o S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra custom com Lambda consultando conta por conta em laço",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Governança, patching e deploy seguro",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Governança, patching e deploy seguro\n\nA segunda metade do domínio de governança vive no dia a dia operacional: manter a frota atualizada, guardar segredo direito, impedir que deploy fora do padrão chegue à produção e garantir que o backup sobreviva ao pior dia. São os quatro verbos desta aula: atualizar, segredar, prevenir e copiar."
                    },
                    {
                        "type": "quote",
                        "value": "A prova fecha a governança com quatro associações: **patch é SSM Patch Manager com Maintenance Windows**, **rotação de segredo é Secrets Manager**, **guardrail de pipeline é política como código** e **backup sobrevivente é cópia em outra conta**."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Systems Manager Patch Manager\n\nInstância sem patch é o achado mais comum de invasão evitável. O **Patch Manager**, capacidade do AWS Systems Manager, aplica patch de sistema operacional em frota de EC2 e em servidores on-premises com o agente:\n\n- O **patch baseline** define o que instalar: produtos, classificações e severidades aprovados, além de rejeitar patches específicos por ID de KB, quando um patch conflita com a aplicação.\n- O **patch group**, uma tag nas instâncias, amarra qual baseline aplica a quem.\n- A operação varre (**scan**) ou varre e instala (**install**), com reinício controlado.\n\nO SSM Agent já vem nas AMIs recentes de Linux e Windows, o que torna o Patch Manager o caminho sem servidor de bastion para atualizar a frota."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Maintenance Windows\n\nPatchar produção em horário qualquer derruba serviço. O **Maintenance Windows** agenda o trabalho de manutenção:\n\n- **Janela**: cronograma, duração e início configuráveis, como sábado de 2 às 6.\n- **Alvos**: instâncias selecionadas por tag, exatamente o patch group do baseline.\n- **Tarefas**: o que rodar na janela, de RunCommand executando `AWS-RunPatchBaseline` a documentos de Automation, funções Lambda e Step Functions.\n- **Roles**: permissão de serviço para executar a tarefa e de registro para logar o resultado.\n\nTudo fica registrado: quem rodou, em quais alvos, com qual saída. O desenho de prova é a dupla trabalhando junta, com o baseline definindo o quê e a janela definindo quando."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Componente\",\"Papel\"],[\"Patch baseline\",\"Quais patches aprovar, rejeitar e instalar\"],[\"Patch group\",\"Agrupa instâncias por tag para receber um baseline\"],[\"Maintenance window\",\"Quando rodar e em quais alvos\"],[\"Run Command\",\"Executa o comando nos alvos dentro da janela\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. Secrets e rotação\n\nCredencial de banco hardcoded em variável de ambiente é o anti-padrão que a prova pune. O caminho:\n\n- **AWS Secrets Manager**: armazena o segredo cifrado, controla acesso por IAM e **rotaciona automaticamente** em agenda, com uma função Lambda que executa a troca no banco e atualiza o valor. Para os motores do Amazon RDS existem templates de rotação prontos.\n- **AWS Systems Manager Parameter Store**: excelente para configuração não sensível e valores comuns; sem rotação automática nativa, não é a resposta quando o enunciado pedir troca periódica de credencial sem intervenção.\n\nA aplicação busca o segredo em tempo de execução, de preferência com cache no cliente, e nunca carrega o valor no código. Rotação de chave do KMS, por sua vez, troca material criptográfico e não credencial de banco: a prova usa essa troca como distractor."
                    },
                    {
                        "type": "text",
                        "value": "## 4. IaC e pipeline seguro\n\nCom CloudFormation ou CDK, a infraestrutura vira código, e código passa por revisão e pipeline. A prática de **shift left** leva a checagem de segurança para antes do deploy:\n\n- **Revisão de mudança**: o change set mostra exatamente o que o template vai criar e alterar, base da revisão por pares.\n- **Política como código no CI**: ferramentas como **CloudFormation Guard** e **OPA** avaliam o template contra as regras da empresa e **reprovam o pull request** com o relato do item violado, antes de qualquer recurso existir.\n- **Rede de segurança pós-deploy**: SCPs e regras do Config seguram o que escapar do pipeline.\n\nA divisão de trabalho que a prova cobra: política como código dá feedback ao desenvolvedor no pull request, com o motivo da reprovação; SCP bloqueia a ação na conta; Config detecta o desvio depois. Cada um age em um momento diferente."
                    },
                    {
                        "type": "code",
                        "value": "```rego\npackage pipeline.deploy\n\n# Reprova o template que criar EC2 com volume nao cifrado\ndeny[msg] {\n  some nome\n  resource := input.Resources[nome]\n  resource.Type == \"AWS::EC2::Instance\"\n  volume := resource.Properties.BlockDeviceMappings[_].Ebs\n  not volume.Encrypted\n  msg := sprintf(\"EC2 %s define EBS sem cifra\", [nome])\n}\n```"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Backup que sobrevive ao pior dia\n\nBackup na mesma conta, na mesma região, alcançável pela mesma credencial que o atacante comprometeu não é backup, é cópia otimista. O **AWS Backup** centraliza a proteção:\n\n- **Planos de backup** definem o quê, com que frequência e por quanto tempo reter, cobrindo RDS, EBS, S3, DynamoDB e mais.\n- **Vaults** guardam os pontos de restauração, com cifra por chave do KMS própria.\n- **Cópia entre contas** envia o backup para um vault em outra conta, tipicamente a de segurança: comprometer a conta de produção não alcança a cópia.\n- **Vault Lock** torna a retenção imutável, impedindo até administrador de apagar pontos dentro da janela.\n\nO cenário que a prova usa é ransomware que criptografa tudo e tenta apagar os backups. A resposta aponta sempre na mesma direção: cópia em outra conta, cifrada, com retenção que ninguém da conta de origem consegue encurtar."
                    },
                    {
                        "type": "quote",
                        "value": "Backup responde à pergunta: sobrevive se a conta inteira cair nas mãos de alguém malicioso? Se a resposta depender de credencial da própria conta, ela é não."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Governança no dia a dia\n\nGovernança que não aparece em número vira intenção. As métricas que o time de segurança acompanha:\n\n- **Percentual da frota em dia com patch**, por patch group, saído do Patch Manager.\n- **Segredos com rotação em atraso**, do Secrets Manager.\n- **Taxa de reprovação por política no pipeline**, que indica onde o time precisa de apoio.\n- **Recursos non-compliant abertos**, do Config e do painel do Security Hub.\n\nRevisão periódica fecha o ciclo: análise da nota de conformidade, ajuste das regras que geram ruído e promoção das cercas que provaram valor. O resultado é o plano de segurança virando operação mensurável, não documento."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Patch Manager aplica baseline de patches em patch groups, e o Maintenance Windows agenda quando e em quais alvos.\n- Secrets Manager guarda e rotaciona credencial com Lambda; Parameter Store serve configuração não sensível.\n- Pipeline seguro revisa change set e reprova template fora do padrão com CloudFormation Guard ou OPA, antes do deploy.\n- AWS Backup com cópia entre contas, cifra KMS e retenção travada sobrevive ao comprometimento da conta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma frota heterogênea de instâncias EC2 precisa receber patches do sistema operacional em janelas combinadas com o negócio. Qual serviço é a resposta da prova?",
                        "difficulty": "facil",
                        "explanation": "SSM Patch Manager aplica o baseline de patches na frota, e o Maintenance Windows agenda a janela e os alvos. Image Builder constrói AMI, Backup protege dados e Lambda improvisando yum update é reinvenção sem governança de baseline.",
                        "options": [
                            {
                                "text": "SSM Patch Manager com Maintenance Windows",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Backup com plano de cópia cruzada entre as contas",
                                "isCorrect": false
                            },
                            {
                                "text": "EC2 Image Builder com pipeline mensal de AMIs douradas",
                                "isCorrect": false
                            },
                            {
                                "text": "Lambda agendada que executa yum update via SSM Run Command",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A credencial de um banco RDS precisa ser trocada a cada 30 dias sem processo manual. Qual combinação atende?",
                        "difficulty": "facil",
                        "explanation": "Secrets Manager roda a rotação em agenda com uma função Lambda, com template pronto para RDS. Parameter Store avisa sobre expiração mas não executa a troca, KMS roda material de chave e política de senha do IAM não alcança credencial de banco.",
                        "options": [
                            {
                                "text": "Secrets Manager com rotação por Lambda",
                                "isCorrect": true
                            },
                            {
                                "text": "Parameter Store com notificação de expiração por email",
                                "isCorrect": false
                            },
                            {
                                "text": "KMS com rotação automática anual da chave do envelope",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM com política de senha que expira a cada 30 dias",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No pipeline de infraestrutura, o time quer reprovar pull requests cujos templates CloudFormation violem o padrão de segurança, com relatório do item violado, antes de qualquer deploy. Qual prática atende?",
                        "difficulty": "medio",
                        "explanation": "Política como código no CI, com CloudFormation Guard ou OPA, avalia o template no pull request e reprova com o motivo, antes de o recurso existir. Config remedia depois do deploy, SCP bloqueia sem dar o relatório no contexto do PR e revisão manual não escala nem garante padronização.",
                        "options": [
                            {
                                "text": "Checagem de política como código no CI, com CloudFormation Guard ou OPA",
                                "isCorrect": true
                            },
                            {
                                "text": "Regra do Config com remediação automática depois que o deploy rodar",
                                "isCorrect": false
                            },
                            {
                                "text": "SCP que nega na conta de destino as ações fora do padrão no momento do deploy",
                                "isCorrect": false
                            },
                            {
                                "text": "Revisão manual de cada template por um arquiteto sênior antes do merge",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "A empresa se protege de um ataque que criptografa os dados e tenta apagar os backups da conta comprometida. Onde a cópia de backup deve morar?",
                        "difficulty": "medio",
                        "explanation": "A cópia precisa ficar fora do alcance das credenciais da conta de origem: um vault do AWS Backup em outra conta, cifrado com KMS, de preferência com retenção imutável. Snapshot e replicação na mesma conta caem junto quando o atacante obtém acesso, e fita no datacenter não é o modelo da prova.",
                        "options": [
                            {
                                "text": "Vault do AWS Backup em outra conta, com cifra KMS",
                                "isCorrect": true
                            },
                            {
                                "text": "Snapshots EBS mantidos na mesma conta com retenção longa",
                                "isCorrect": false
                            },
                            {
                                "text": "Replicação do bucket de backups para outra região na mesma conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportação semanal dos snapshots para fitas guardadas no datacenter",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Frota mista: as instâncias Linux precisam de patches críticos automáticos toda segunda, as Windows só na janela de sábado, e um KB específico problemático deve ser bloqueado nos dois sistemas. Qual desenho do Patch Manager atende?",
                        "difficulty": "dificil",
                        "explanation": "Baselines por sistema operacional com o KB rejeitado, patch groups separando Linux e Windows por tag e maintenance windows próprias para cada grupo entregam exigências diferentes por público. AMI dourada mensal não atende agenda semanal, SCP não avalia patch e Run Command manual não escala.",
                        "options": [
                            {
                                "text": "Baselines por sistema com o KB rejeitado, aplicados por patch group em janelas próprias",
                                "isCorrect": true
                            },
                            {
                                "text": "Um único baseline por sistema operacional, com o KB problemático bloqueado por uma SCP na OU",
                                "isCorrect": false
                            },
                            {
                                "text": "Run Command manual toda segunda nas instâncias Linux e toda sábado nas Windows da frota",
                                "isCorrect": false
                            },
                            {
                                "text": "Duas AMIs douradas reconstruídas todo mês com o KB removido da imagem base",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        "titulo": "Módulo 7 - Prática e prova",
        "aulas": [
            {
                "titulo": "Arquiteturas seguras de ponta a ponta",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Arquiteturas seguras de ponta a ponta\n\nO último conteúdo técnico da trilha monta quatro arquiteturas completas, camada por camada, com o porquê de cada peça e o que sai do desenho quando o cenário simplifica. É o treino que falta: parar de conhecer serviços isolados e passar a defender um desenho inteiro, como a prova pede."
                    },
                    {
                        "type": "quote",
                        "value": "A arquitetura certa da prova atende a **todas** as restrições do enunciado: identidade, borda, rede, dado e auditoria. Peça que sobra é custo e superfície de ataque sem necessidade; peça que falta é a nota perdida."
                    },
                    {
                        "type": "text",
                        "value": "## 1. Arquitetura 1: aplicação web pública\n\n**Cenário.** Um e-commerce mundial: usuários anônimos navegam, clientes autenticam, o banco é relacional e o time precisa de trilha de auditoria completa.\n\nA montagem, da borda pra dentro:\n\n- **CloudFront** termina TLS na borda, faz cache dos ativos estáticos e oculta a origem: o mundo conhece a distribuição, não o endereço da aplicação. Com **Origin Access Control**, o bucket de ativos só aceita requisição da distribuição.\n- **AWS WAF** associado ao CloudFront filtra antes da infraestrutura: regras gerenciadas contra SQL injection e scripts maliciosos, lista de reputação de IP e rate limit contra força bruta.\n- **Shield Standard** protege automaticamente dos ataques de camada 3 e 4 mais comuns, sem custo e sem configuração. O ALB mora em **subnets privadas** e o security group dele só aceita tráfego da **prefix list gerenciada do CloudFront**: mata acesso direto pela internet sem lista de IP manual.\n- Da aplicação ao banco, cada salto é um **security group** referenciando o anterior: do ALB pros containers, dos containers ao RDS. **NACL** entra só como filtro bruto pra bloquear faixa específica, nunca como controle principal.\n- **Cognito user pool** cuida de cadastro, login, MFA e emissão de tokens JWT; a aplicação valida o token, sem tocar em credencial AWS. **Identity pool** só entra se o cliente precisar chamar serviços da AWS diretamente com credenciais temporárias.\n- O **RDS** é Multi-AZ com criptografia por KMS e backup; a senha vive no **Secrets Manager** com rotação. Nada de credencial estática em variável de ambiente.\n- Auditoria: trail do **CloudTrail** da organização, **VPC Flow Logs**, access logs do ALB e logs do WAF centralizados num bucket de logs; **GuardDuty** analisa e manda findings pro **Security Hub**.\n\n**Simplificações.** Aplicação só interna: CloudFront sai e o WAF passa a associar direto ao ALB. NACL fica de fora quando não há faixa específica pra bloquear. Identity pool só quando o navegador do cliente acessa AWS direto; validação de JWT no servidor dispensa."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Arquitetura 2: pipeline de dados governado\n\n**Cenário.** Dados de clientes de várias fontes precisam virar um lake consultável, com permissão por coluna, descoberta de dados sensíveis e auditoria de acesso.\n\n- **Ingestão**: DMS puxa o que vem de bancos, Data Firehose entrega o que é streaming; tudo aterrissa no bucket bronze com **SSE-KMS** usando **customer managed key** e **S3 Bucket Keys** pra conter a fatura de chamadas.\n- A **CMK** tem key policy que separa administração de uso: o time de segurança administra a chave, os times de dados só usam. Cada uso gera evento no CloudTrail.\n- **Lake Formation** governa o **Glue Data Catalog**: concessões por banco, tabela e **coluna**. O time financeiro enxerga a tabela inteira; analistas externos, tudo menos a coluna de salário. O enforcement é no acesso: nada de view nem cópia.\n- **Macie** varre o bronze e classifica dados pessoais antes da concessão: ninguém concede por coluna sem saber quais colunas são sensíveis.\n- O **Athena** roda em workgroup com data filters de linha e limite de dados varridos; os jobs do Glue assumem roles específicas por estágio, uma de bronze pra prata, outra de prata pra ouro.\n- **CloudTrail com data events** liga a auditoria de objeto nos buckets com dado pessoal; nos demais, management events bastam.\n\n**Simplificações.** Sem exigência de controle de chave, a chave gerenciada pela AWS resolve com custo menor. Data events em todos os buckets é fatura alta sem ganho de auditoria: ligue onde o dado é sensível."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Arquitetura 3: multi-account com Control Tower\n\n**Cenário.** A empresa separa ambientes e workloads por conta e quer guardrails desde o primeiro dia.\n\n- **AWS Organizations** agrupa as contas em OUs de produção, não produção e segurança. **SCPs** negam o que a política da empresa proíbe: usar regiões não aprovadas, desligar o CloudTrail ou o GuardDuty, deixar bucket público. SCP não concede nada: só restringe.\n- **Control Tower** monta a landing zone: contas de gerenciamento, de log archive e de segurança, trail da organização e guardrails **preventivos** (que são SCPs) e **detectivos** (que são regras do Config).\n- A conta de segurança assume a **administração delegada**: GuardDuty, Security Hub, Macie e Inspector gerenciados de lá pra toda a organização, com findings agregados num console só.\n- O trail da organização despeja tudo na conta de log archive, num bucket cifrado e protegido contra exclusão.\n- Humanos entram pelo **IAM Identity Center** com SSO e **permission sets** por função; usuário IAM na rotina, nenhum.\n\n**Simplificações.** Começar pequeno: Organizations com SCPs básicas e GuardDuty central já cobrem o essencial; o Control Tower agrega quando o número de contas cresce. Conta única não tem SCP: se o enunciado pedir guardrail de organização, a resposta passa por Organizations, nunca por política IAM."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Arquitetura 4: API para parceiros\n\n**Cenário.** Parceiros externos consomem uma API de dados com exigências duras: autenticação mútua, tráfego fora da internet quando possível e segredos rotacionados.\n\n- **API Gateway** com **mTLS**: cada parceiro apresenta certificado de cliente emitido pelo **ACM Private CA**; sem certificado válido, a conexão não passa da porta. A confiança vira controle de quem emite, não de quem sabe uma chave.\n- Parceiro que também está na AWS conecta por **PrivateLink**: interface endpoint na VPC dele alcança a API sem atravessar a internet.\n- **Usage plan** com API key e throttling por parceiro limita explosão de consumo; **WAF** na frente filtra padrões maliciosos mesmo com mTLS, porque certificado válido não garante requisição bem comportada.\n- O backend roda em subnets privadas e usa endpoints de interface quando precisa de DynamoDB ou Secrets Manager sem sair da rede da AWS.\n- Segredos do backend no **Secrets Manager** com rotação; dados em repouso sob **KMS**; a instrumentação distribuída fica com **OpenTelemetry via ADOT**.\n\n**Simplificações.** mTLS só quando a política de parceiros ou o compliance pede: um authorizer JWT do Cognito autentica com custo operacional menor. Sem parceiro dentro da AWS, o PrivateLink perde o papel e a borda pública com WAF basta."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Peça\",\"Papel no desenho\",\"Quando sai\"],[\"CloudFront com WAF\",\"TLS, cache e filtragem na borda\",\"uso interno: WAF direto no ALB\"],[\"Cognito user pool\",\"Login, MFA e tokens JWT\",\"sem cliente final autenticando\"],[\"SSE-KMS com CMK\",\"Controle e auditoria da chave\",\"sem exigência de controle\"],[\"Lake Formation\",\"Permissão fina no catálogo\",\"sem lake nem Athena\"],[\"Control Tower\",\"Landing zone com guardrails\",\"poucas contas: Organizations\"],[\"mTLS com Private CA\",\"Autenticação mútua de parceiros\",\"compliance que aceita JWT\"]]"
                    },
                    {
                        "type": "code",
                        "value": "```python\n# checklist de revisao de qualquer arquitetura segura\ndef revisar(a):\n    if a.exposta_internet and not a.waf:\n        return \"borda sem filtragem\"\n    if a.dado_sensivel and a.exige_controle and a.chave == \"aws_managed\":\n        return \"chave sem controle\"\n    if a.multi_conta and not a.trail_organizacao:\n        return \"auditoria descentralizada\"\n    if a.parceiros and a.compliance_pediu and not a.mtls:\n        return \"autenticacao fraca de parceiro\"\n    return \"desenho coerente\"\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Cada peça entra por uma exigência e sai quando a exigência sai. Na prova, sublinhe as exigências: a alternativa correta tem exatamente as peças que elas pedem, nem mais, nem menos."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Como a prova lê uma arquitetura\n\nEnunciados de arquitetura descrevem o cenário e oferecem desenhos prontos. A alternativa correta atravessa identidade, borda, rede, dado e auditoria sem furar nenhuma restrição. Os distratores clássicos erram por adição e por omissão: adicionam Shield Advanced onde Shield Standard basta, ou esquecem que o banco também é dado que cifra. Treine olhar cada alternativa como checklist: cinco perguntas, uma por camada."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- A borda filtra antes da infraestrutura: CloudFront, WAF e prefix list no security group do ALB.\n- Identidade de usuário final é Cognito; credencial AWS da aplicação é role com least privilege.\n- Dado sensível pede CMK com key policy separada, Secrets Manager e data events onde importa.\n- Multi-account é Organizations com SCP e detecção centralizada por administração delegada.\n- Parceiro com exigência dura pede mTLS com Private CA e PrivateLink quando ambos estão na AWS."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma aplicação web pública recebe tráfego com padrões de SQL injection e tentativas de força bruta por IP. A equipe quer filtrar essas requisições na borda, antes de qualquer recurso da infraestrutura, usando regras gerenciadas pela AWS. Qual serviço atende?",
                        "difficulty": "facil",
                        "explanation": "O WAF associado ao CloudFront inspeciona as requisições na borda, com regras gerenciadas de injeção e rate limit por IP, antes do tráfego alcançar a origem. O Network Firewall protege tráfego que já atravessa a VPC; security group e NACL filtram por IP e porta, sem enxergar o conteúdo da requisição.",
                        "options": [
                            {
                                "text": "AWS WAF associado ao CloudFront",
                                "isCorrect": true
                            },
                            {
                                "text": "AWS Network Firewall na VPC de origem",
                                "isCorrect": false
                            },
                            {
                                "text": "NACL com bloqueio por endereço de IP",
                                "isCorrect": false
                            },
                            {
                                "text": "Security group do ALB restrito por porta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O ALB de uma aplicação servida pelo CloudFront precisa aceitar conexões apenas da distribuição, bloqueando acesso direto pela internet, sem manutenção manual de lista de IP. Qual configuração implementa?",
                        "difficulty": "facil",
                        "explanation": "A AWS publica uma prefix list gerenciada com as faixas do CloudFront; referenciá-la no security group do ALB restringe a origem e se atualiza sozinha. O NACL por faixa de IP exige manutenção a cada mudança; regra de WAF por cabeçalho não impede acesso direto ao endereço do balanceador; política IAM não controla tráfego de rede.",
                        "options": [
                            {
                                "text": "Security group do ALB com a prefix list do CloudFront",
                                "isCorrect": true
                            },
                            {
                                "text": "NACL atualizado a cada mudança de faixa de IP do CloudFront",
                                "isCorrect": false
                            },
                            {
                                "text": "Regra de WAF que bloqueia cabeçalhos sem o Host da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Política IAM negando chamadas diretas ao DNS do ALB",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma organização com 30 contas quer os findings de GuardDuty e Security Hub de todas as contas num único console, com gerenciamento centralizado pela conta de segurança. Qual abordagem a prova espera?",
                        "difficulty": "medio",
                        "explanation": "Os serviços de detecção suportam administração delegada: a conta de segurança gerencia GuardDuty e Security Hub pra toda a organização e agrega os findings num console só. Exportar trail não dá visão consolidada nem gerenciamento; o Identity Center resolve acesso humano, não detecção; o Inspector avalia vulnerabilidades, não consolida findings.",
                        "options": [
                            {
                                "text": "Administração delegada na conta de segurança",
                                "isCorrect": true
                            },
                            {
                                "text": "Trail do CloudTrail por conta exportada pra um bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "IAM Identity Center com troca de conta manual pelo console",
                                "isCorrect": false
                            },
                            {
                                "text": "Agentes do Inspector instalados em cada conta membro",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma tabela do lake com dados financeiros é consultada por analistas de um parceiro no Athena. A coluna de margem é exclusiva da diretoria e o catálogo é governado pelo Lake Formation. Qual concessão implementa a regra?",
                        "difficulty": "medio",
                        "explanation": "O Lake Formation concede SELECT por coluna listando apenas as permitidas, com enforcement no momento do acesso, sem view nem cópia. Com o Lake Formation governando o catálogo, política IAM não sobrepõe a concessão; view e cópia burlam a governança e duplicam dado sensível.",
                        "options": [
                            {
                                "text": "SELECT concedido apenas nas colunas liberadas",
                                "isCorrect": true
                            },
                            {
                                "text": "SELECT na tabela com deny da coluna via política IAM",
                                "isCorrect": false
                            },
                            {
                                "text": "View do Athena sem a coluna publicada pro parceiro",
                                "isCorrect": false
                            },
                            {
                                "text": "Cópia da tabela sem a coluna em outro bucket da conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma API de dados para parceiros exige autenticação mútua com certificado de cliente emitido pela empresa e, quando o parceiro também está na AWS, tráfego que não atravesse a internet pública. Qual combinação atende a todas as exigências?",
                        "difficulty": "dificil",
                        "explanation": "O API Gateway aceita mTLS com certificados do ACM Private CA, resolvendo a autenticação mútua, e o PrivateLink conecta a VPC do parceiro à API por interface endpoint sem passar pela internet. OIDC no ALB cobre só uma ponta, com tráfego pela internet; API keys são identificação, não autenticação mútua; authorizer customizado também não elimina o tráfego público.",
                        "options": [
                            {
                                "text": "API Gateway com mTLS e PrivateLink",
                                "isCorrect": true
                            },
                            {
                                "text": "ALB com autenticação OIDC e TLS pela internet",
                                "isCorrect": false
                            },
                            {
                                "text": "CloudFront com API keys rotativas por parceiro",
                                "isCorrect": false
                            },
                            {
                                "text": "API Gateway público com Lambda authorizer customizado",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Troubleshooting de segurança",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Troubleshooting de segurança\n\nAgora o problema já aconteceu: AccessDenied sem explicação, 403 com token válido, finding que não chega, aplicação que quebra depois da rotação. Esta aula percorre oito casos de diagnóstico no formato em que a prova entrega: sintoma, causa provável e correção."
                    },
                    {
                        "type": "quote",
                        "value": "Quando o incidente pede ordem, a resposta da prova é sempre **conter primeiro e investigar depois**. Revogar a credencial não destrói evidência: o CloudTrail guardou o que aconteceu."
                    },
                    {
                        "type": "text",
                        "value": "## 1. AccessDenied intermitente: key policy contra IAM\n\n**Sintoma.** Chamadas ao KMS funcionam pra maioria do time e falham pra alguns usuários, sempre com AccessDenied; o mesmo usuário às vezes tem acesso num contexto e noutro não.\n\n**Diagnóstico.** Para uma customer managed key, o acesso precisa estar permitido **na key policy e no IAM ao mesmo tempo**: a política da chave não delega sozinha e o IAM não concede numa chave cuja key policy não o autoriza. Some a isso deny explícito em qualquer camada: SCP, permissions boundary, session policy. Deny explícito vence qualquer allow, e falta de allow é negação implícita. Filtre o CloudTrail por errorCode AccessDenied pra ver qual política faltou; o simulador de políticas e o IAM Access Analyzer completam.\n\n**Correção.** Ajustar a interseção: incluir os princípios na key policy ou conceder no IAM o que a key policy autoriza, e caçar o deny explícito escondido em SCP ou boundary. Intermitência quase sempre é camada de política sobreposta, nunca mistério."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Lambda sem acesso ao S3\n\n**Sintoma.** A função roda, mas o PutObject devolve AccessDenied; o teste manual de quem tem permissão de administrador funciona.\n\n**Diagnóstico.** A função só tem as permissões da **role de execução**. Sem política de S3 anexada, a negação é implícita. Se o bucket é SSE-KMS com CMK de outra conta, faltam também `kms:GenerateDataKey` e `kms:Decrypt`; se o bucket pertence a outra conta, a bucket policy precisa aceitar o principal da role.\n\n**Correção.** Anexar à role de execução a política de mínimo privilégio com `s3:PutObject` no ARN do prefixo, mais as ações de KMS quando o destino é cifrado com CMK. Credencial estática em variável de ambiente é anti-padrão: role de execução existe exatamente pra isso."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Cognito com 403 no API Gateway\n\n**Sintoma.** O app chama uma rota do API Gateway com autorizador JWT do user pool e recebe 403; o token é válido, não expirou e outras rotas funcionam.\n\n**Diagnóstico.** 401 é token ausente ou inválido; 403 é token válido sem o que a rota exige. Aqui a rota pede o **escopo** `app/escrita` e o access token veio sem ele, porque o fluxo OAuth solicitou só `app/leitura`. Escopos vivem no access token; mandar o id token no lugar também derruba a checagem.\n\n**Correção.** O cliente pede o escopo necessário no fluxo de autorização, ou a rota deixa de exigir se o requisito mudou. Decodifique o token e confirme os escopos presentes antes de mudar código; se o autorizador é do tipo user pool, confira se a rota valida escopo ou grupo."
                    },
                    {
                        "type": "text",
                        "value": "## 4. CloudTrail sem evento de dado do S3\n\n**Sintoma.** A auditoria pergunta quem baixou determinado objeto; o CloudTrail não tem o evento do GetObject, só chamadas de console e de configuração.\n\n**Diagnóstico.** A trilha grava **management events** por padrão: operações de objeto do S3 são **data events**, desligados por padrão e cobrados por evento. Sem ligar, o GetObject não aparece em trilha nenhuma.\n\n**Correção.** Editar a trilha e habilitar data events do S3, de todos os buckets ou dos selecionados. A prática de custo é seletiva: bucket com dado sensível grava data events; o resto fica nos management events, que já cobrem quem criou, apagou e alterou configuração."
                    },
                    {
                        "type": "text",
                        "value": "## 5. GuardDuty ligado sem finding de S3\n\n**Sintoma.** O GuardDuty gera findings de comportamento anômalo de IAM, mas um principal suspeito que lista e baixa objetos do bucket não dispara nada.\n\n**Diagnóstico.** A **proteção de S3** é uma fonte de dados própria do GuardDuty, habilitada separadamente. Desligada, o serviço nem analisa os eventos de dados do S3, então não existe finding pra gerar.\n\n**Correção.** Habilitar a proteção de S3 na conta ou, melhor, pela administração delegada pra toda a organização de uma vez. Depois confirme no console se a fonte aparece ativa e se a conta produz eventos."
                    },
                    {
                        "type": "text",
                        "value": "## 6. WAF contando mas não bloqueando\n\n**Sintoma.** A regra gerenciada entrou no ar há uma semana; a métrica de Count sobe todo dia e as requisições maliciosas continuam chegando na aplicação.\n\n**Diagnóstico.** A regra está com ação **Count**: conta e segue, não bloqueia. É o degrau intermediário recomendado pra validar regra nova em produção sem risco de falso positivo derrubar cliente legítimo.\n\n**Correção.** Olhar os **sampled requests** da regra, confirmar que o que ela conta é de fato indesejado e promover a ação pra **Block**. A sequência sadia é fixa: regra nova entra em count, amostra valida, block fecha."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Rotação de segredo que quebrou a aplicação\n\n**Sintoma.** A rotação do Secrets Manager executou com sucesso; minutos depois, a autenticação da aplicação contra o banco começa a falhar em parte das requisições.\n\n**Diagnóstico.** A aplicação leu o segredo no boot e mantém **em cache**; a rotação trocou o valor no cofre e no banco, mas o processo segue com a senha antiga até reiniciar. Instâncias antigas e novas convivem com valores diferentes.\n\n**Correção.** Buscar o valor próximo do uso, ou dar TTL curto ao cache com revalidação; em Lambda, tratar a falha de autenticação com retry que refaz o fetch em vez de deixar a instância falhar até o fim. A rotação fez o trabalho dela: o bug é o consumidor que não rebusca."
                    },
                    {
                        "type": "text",
                        "value": "## 8. Credencial vazada no GitHub\n\n**Sintoma.** O scanner do repositório acusa uma chave de acesso de produção num commit público; minutos depois, o CloudTrail mostra chamadas da chave fora do padrão.\n\n**Diagnóstico e correção, na ordem.** Primeiro **conter**: desabilitar a chave exposta na hora, deletar depois do histórico. Segundo **revogar sessões**: tokens STS emitidos com a chave antiga seguem válidos até expirar; negue sessões antigas com condição `aws:TokenIssueTime` na política ou troque a senha do usuário pra encerrar as sessões de console. Só então **investigar** no CloudTrail: o que a chave fez, de onde e entre quais horas, e revisar as permissões que ela tinha. Trocar a chave sem revogar sessões deixa a porta aberta por horas: é exatamente o distrator que a prova oferece. E remover o segredo do repositório não remove do histórico: rotacione sempre, mesmo depois de apagar o arquivo."
                    },
                    {
                        "type": "code",
                        "value": "```bash\n# ponto de partida de quase todo caso: achar o evento negado no CloudTrail\naws cloudtrail lookup-events \\\\\n  --lookup-attributes AttributeKey=EventName,AttributeValue=PutObject \\\\\n  --from-time 2026-12-03T00:00:00Z \\\\\n  --to-time 2026-12-04T00:00:00Z \\\\\n  --max-results 50 \\\\\n  --query 'Events[].{nome:EventName,usuario:Username,evento:CloudTrailEvent}'\n```"
                    },
                    {
                        "type": "table",
                        "value": "[[\"Sintoma\",\"Causa provável\",\"Correção\"],[\"AccessDenied só em alguns usuários\",\"camadas de política sem interseção\",\"revisar key policy, IAM e denies\"],[\"Lambda falha no PutObject\",\"role de execução sem permissão\",\"anexar policy de mínimo privilégio\"],[\"403 com JWT válido na rota\",\"escopo ausente no access token\",\"pedir o escopo no fluxo OAuth\"],[\"GetObject fora da trilha\",\"data events desligados\",\"habilitar data events seletivos\"],[\"Regra do WAF só conta\",\"ação da regra em count\",\"validar amostras e promover a block\"],[\"App falha após rotação\",\"segredo antigo em cache\",\"refazer o fetch ou dar TTL ao cache\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 9. Resumo da aula\n\n- CMK exige permitir na key policy e no IAM ao mesmo tempo; deny explícito em SCP vence qualquer allow.\n- A permissão de uma Lambda é a role de execução; bucket de outra conta com SSE-KMS pede também as ações do KMS.\n- 401 é token ruim; 403 é token válido sem o que a rota exige, quase sempre escopo.\n- Data events do CloudTrail e proteção de S3 do GuardDuty são opt-in: sem ligar, não há evento nem finding.\n- WAF em count conta e não bloqueia: regra nova entra em count, amostra valida, block fecha.\n- Credencial vazada: conter, revogar sessões, investigar. Trocar a chave sozinha não basta."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma função Lambda retorna AccessDenied ao gravar num bucket S3. A função usa uma role de execução criada pelo console sem permissões de S3. Qual correção ataca a causa?",
                        "difficulty": "facil",
                        "explanation": "A função só tem as permissões da role de execução: anexar a política de mínimo privilégio com s3:PutObject no prefixo resolve. Usuário IAM com chave de acesso é anti-padrão em workload; a política de acesso total viola least privilege; criptografia do bucket não concede permissão de gravação.",
                        "options": [
                            {
                                "text": "Anexar à role de execução uma policy com s3:PutObject",
                                "isCorrect": true
                            },
                            {
                                "text": "Criar um usuário IAM com chave de acesso para a função",
                                "isCorrect": false
                            },
                            {
                                "text": "Anexar a política gerenciada de acesso total ao S3",
                                "isCorrect": false
                            },
                            {
                                "text": "Habilitar a criptografia padrão do bucket de destino",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time ligou uma regra gerenciada do WAF há uma semana. A métrica de Count sobe todos os dias, mas as requisições maliciosas seguem chegando na aplicação. Qual é o próximo passo correto?",
                        "difficulty": "facil",
                        "explanation": "A regra está em count, ação que só conta e não bloqueia; validar as requisições amostradas e promover a ação para block fecha a proteção. Duplicar a web ACL não muda a ação; NACL não enxerga o conteúdo da requisição; prioridade da regra só ordena a avaliação.",
                        "options": [
                            {
                                "text": "Validar as amostras e promover a ação pra block",
                                "isCorrect": true
                            },
                            {
                                "text": "Duplicar a web ACL em outra região da conta",
                                "isCorrect": false
                            },
                            {
                                "text": "Trocar o WAF por um NACL com deny por porta",
                                "isCorrect": false
                            },
                            {
                                "text": "Recriar a regra com prioridade zero no WAF",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um cliente do app recebe 403 ao chamar uma rota do API Gateway com autorizador JWT do user pool do Cognito. O token é válido e não expirou; a rota exige o escopo `app/escrita` e o cliente pediu apenas `app/leitura` no fluxo OAuth. O que explica o código?",
                        "difficulty": "medio",
                        "explanation": "Token válido sem o escopo exigido pela rota é acesso negado, 403, e não falha de autenticação, que seria 401. O access token carrega os escopos concedidos no fluxo OAuth; sem solicitar app/escrita no authorize, ele não vem. Renovar o token, trocar a chave do domínio ou ligar mTLS não mudam os escopos concedidos.",
                        "options": [
                            {
                                "text": "O token é válido mas veio sem o escopo da rota",
                                "isCorrect": true
                            },
                            {
                                "text": "O token foi assinado com a chave do domínio errado",
                                "isCorrect": false
                            },
                            {
                                "text": "O autorizador deve validar o id token no lugar",
                                "isCorrect": false
                            },
                            {
                                "text": "A rota exige mTLS além do JWT do usuário",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O GuardDuty está ativo e gera findings de comportamento anômalo de IAM, mas nada aparece quando um principal suspeito lista e baixa objetos de um bucket. Qual a causa provável?",
                        "difficulty": "medio",
                        "explanation": "A proteção de S3 é fonte de dados própria do GuardDuty e precisa ser habilitada separadamente; sem ela, eventos de objeto não são analisados e nenhum finding nasce. Cifração com CMK não bloqueia análise; a trilha de management events cobre configuração, não objetos; o Security Hub apenas consolida o que o detector produz.",
                        "options": [
                            {
                                "text": "A proteção de dados do S3 não foi habilitada",
                                "isCorrect": true
                            },
                            {
                                "text": "O bucket está cifrado com uma CMK de outra conta",
                                "isCorrect": false
                            },
                            {
                                "text": "A trilha não grava management events da região",
                                "isCorrect": false
                            },
                            {
                                "text": "O Security Hub não integrou os findings do bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma chave de acesso apareceu num repositório público. A equipe desabilitou a chave imediatamente, mas o CloudTrail mostra chamadas bem-sucedidas derivadas dela 40 minutos depois da desabilitação. O que explica e qual ação completa a contenção?",
                        "difficulty": "dificil",
                        "explanation": "Tokens STS emitidos antes da desabilitação seguem válidos até expirar, então sessões antigas continuam autenticando; revogar as sessões ativas fecha a janela. Desabilitação é imediata e sem propagação regional, e o atraso do CloudTrail não explica chamadas bem-sucedidas: elas são reais.",
                        "options": [
                            {
                                "text": "Sessões STS antigas seguem ativas; revogá-las",
                                "isCorrect": true
                            },
                            {
                                "text": "A desabilitação leva horas para propagar globalmente",
                                "isCorrect": false
                            },
                            {
                                "text": "As chamadas vêm de uma réplica da chave noutra região",
                                "isCorrect": false
                            },
                            {
                                "text": "O CloudTrail atrasa a exibição dos eventos recentes",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Custos de segurança e trade-offs",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Custos de segurança e trade-offs\n\nSegurança custa, e a prova cobra o candidato que sabe onde o dinheiro vai e o que cada real compra. Esta aula percorre os modelos de cobrança dos serviços de segurança e os trade-offs clássicos: quando pagar, quando simplificar e quando o barato sai caro."
                    },
                    {
                        "type": "quote",
                        "value": "Custo de segurança é **função do risco que você decide tratar**: cada serviço cobre uma fatia de risco e tem um modelo de preço. A pergunta certa não é o que é mais seguro, é o que atende à exigência pelo menor custo."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O que cobra o quê\n\nAntes do trade-off, o modelo de preço de cada peça. O que não cobra à parte: **Shield Standard** protege automaticamente sem mensalidade; chaves gerenciadas pela AWS não têm mensalidade; **gateway endpoint** não cobra hora nem processamento. Guarde as três: são a base de quase todo trade-off de custo da prova."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Serviço\",\"Modelo de cobrança\"],[\"Shield Advanced\",\"mensalidade com compromisso anual\"],[\"Customer managed key no KMS\",\"mensalidade por chave e por chamada\"],[\"GuardDuty\",\"por volume de logs analisado\"],[\"Security Hub\",\"por conta habilitada, por região\"],[\"Data events do CloudTrail\",\"por evento registrado\"],[\"NAT Gateway\",\"por hora e por GB processado\"],[\"AWS WAF\",\"por web ACL, regra e milhão de requisições\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 2. Gateway endpoint contra NAT Gateway\n\nTráfego pra S3 e DynamoDB que sai por NAT Gateway paga hora do gateway mais processamento por GB, e o volume de dados costuma ser o item que mais pesa. O **gateway endpoint** roteia esse mesmo tráfego pela rede da AWS **sem custo de hora e sem custo de processamento**: é uma entrada na tabela de rotas da subnet. Regra de prova: workload numa VPC privada que fala muito com S3 tem no gateway endpoint a resposta de custo. Se o destino for outro serviço, entra interface endpoint, que cobra hora e processamento; e NAT continua necessário pra destino arbitrário na internet."
                    },
                    {
                        "type": "text",
                        "value": "## 3. Data events: auditar onde importa\n\nO CloudTrail não cobra a primeira cópia dos management events; **data events são cobrados por evento**. Um bucket de alto tráfego gera um evento por operação de objeto: ligar data events em tudo da organização multiplica a fatura na velocidade do workload. A prática é seletiva: data events nos buckets com dado sensível ou regulado, management events no resto. A mesma lógica vale na organização: trail de org em todas as contas, data events escolhidos por bucket."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Shield Advanced e a decisão de borda\n\n**Shield Standard** é automático e cobre os ataques volumétricos comuns de camada 3 e 4. **Shield Advanced** é assinatura mensal com **compromisso de um ano**, engloba mitigação na camada 7 quando combinado com o WAF e dá acesso ao time de resposta da AWS durante o incidente. O trade-off é direto: ativo crítico na internet cuja indisponibilidade custa mais que a assinatura pede Advanced; o resto fica no Standard com WAF bem configurado. Comprar Advanced pra tudo é pagar seguro de caminhão pra bicicleta."
                    },
                    {
                        "type": "text",
                        "value": "## 5. Chaves: mensalidade, chamadas e bucket keys\n\nCustomer managed key tem mensalidade por chave e cobra por chamada de API; chave gerenciada pela AWS não tem mensalidade. O detalhe que decide questões: com SSE-KMS em bucket de alto throughput, cada objeto pode gerar ida ao KMS e a fatura explode. **S3 Bucket Keys** mantêm a mesma CMK, o mesmo controle e a mesma auditoria, com data keys derivadas no nível do bucket: menos viagens, menos cobrança. Trocar pra chave da AWS abandona justamente o controle que motivou a CMK: é o distrator clássico de custo."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Centralizar contra pulverizar\n\nGuardDuty e Security Hub cobram **por conta habilitada**: centralizar na conta de segurança não elimina a cobrança das contas membros. O que a centralização compra é outra coisa: um console, findings agregados, administração delegada sem virar chave por conta. Duas contas com dois consoles é custo operacional baixo; cinquenta contas sem agregação é incidente perdido no meio do ruído. A prova formula assim: requisito de visão consolidada em múltiplas contas pede administração delegada, não trail exportada nem console por conta."
                    },
                    {
                        "type": "code",
                        "value": "```python\n# decisao de gasto em cenarios de seguranca\ndef decidir(c):\n    if c.destino in (\"s3\", \"dynamodb\") and c.vpc_privada:\n        return \"gateway endpoint: sem hora e sem GB\"\n    if c.internet and c.ativo_critico and c.prejuizo_ddos_alto:\n        return \"shield advanced: mensalidade comprada pelo risco\"\n    if c.auditoria_de_objeto and c.bucket_sensivel:\n        return \"data events somente onde o dado e sensivel\"\n    if c.cmk and c.milhares_de_objetos_pequenos:\n        return \"bucket keys mantendo o controle da chave\"\n    return \"a opcao mais simples que atende a exigencia\"\n```"
                    },
                    {
                        "type": "quote",
                        "value": "Barato que abre brecha sai caro; caro que não trata risco real desperdiça. O enunciado sempre traz a restrição que decide: sublinhe custo quando aparecer, porque ele costuma eliminar a alternativa tecnicamente correta."
                    },
                    {
                        "type": "text",
                        "value": "## 7. Resumo da aula\n\n- Gateway endpoint é grátis pra S3 e DynamoDB; NAT e interface endpoint cobram hora e processamento.\n- Data events do CloudTrail são por evento: ligue onde o dado é sensível, não em tudo.\n- Shield Advanced é assinatura com compromisso pra ativo crítico; Standard cobre o comum sem custo.\n- CMK tem mensalidade e chamada; bucket keys mantêm o controle e cortam as viagens.\n- Detecção cobra por conta habilitada; centralizar compra operação e visão, não desconto."
                    }
                ],
                "questions": [
                    {
                        "statement": "Uma VPC privada processa terabytes por mês de dados do S3 através de um NAT Gateway e a fatura de processamento cresceu. Qual mudança reduz o custo sem tocar nas instâncias?",
                        "difficulty": "facil",
                        "explanation": "O gateway endpoint do S3 roteia o tráfego pela rede da AWS sem hora e sem processamento por GB, bastando ajustar a tabela de rotas. O interface endpoint também serve S3, mas cobra hora e GB; compactação reduz volume, não a taxa por GB processada; região mais próxima não elimina o NAT no caminho.",
                        "options": [
                            {
                                "text": "Gateway endpoint do S3 nas rotas da subnet",
                                "isCorrect": true
                            },
                            {
                                "text": "Interface endpoint do S3 em cada subnet",
                                "isCorrect": false
                            },
                            {
                                "text": "Mover as instâncias pra região mais próxima do bucket",
                                "isCorrect": false
                            },
                            {
                                "text": "Compactar os objetos antes do upload no bucket",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "O time de auditoria pediu trilha de todo acesso a objetos de todos os buckets da organização e a fatura do CloudTrail dobrou no mês seguinte. Qual prática equilibra auditoria e custo?",
                        "difficulty": "facil",
                        "explanation": "Data events são cobrados por evento, então a prática é habilitá-los apenas nos buckets com dado sensível ou regulado, mantendo management events no resto. Duplicar a trilha dobra o custo sem ganho; exportação não cria o evento ausente; o GuardDuty analisa eventos de S3, mas não substitui a trilha de auditoria.",
                        "options": [
                            {
                                "text": "Ligar data events apenas nos buckets sensíveis",
                                "isCorrect": true
                            },
                            {
                                "text": "Gravar data events de todos os buckets em duas trilhas",
                                "isCorrect": false
                            },
                            {
                                "text": "Exportar a trilha existente pro S3 com lifecycle",
                                "isCorrect": false
                            },
                            {
                                "text": "Ligar o GuardDuty pra cobrir os eventos do S3",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma plataforma de vendas com pico em datas especiais já sofreu DDoS que derrubou o checkout, com prejuízo maior que o custo anual da proteção. O time quer o time de resposta da AWS engajado num ataque. Qual opção atende?",
                        "difficulty": "medio",
                        "explanation": "Shield Advanced traz assinatura mensal com compromisso anual, mitigação na camada 7 com WAF e acesso ao time de resposta da AWS, adequado a ativo crítico com histórico de perda. Shield Standard cobre o comum sem engajamento; rate limit no WAF ajuda, mas sem o time nem a cobertura; Network Firewall inspeciona tráfego da VPC, não ataque de borda.",
                        "options": [
                            {
                                "text": "Shield Advanced nos ativos críticos",
                                "isCorrect": true
                            },
                            {
                                "text": "Shield Standard com WAF em todas as rotas",
                                "isCorrect": false
                            },
                            {
                                "text": "WAF com rate limit por IP na borda da aplicação",
                                "isCorrect": false
                            },
                            {
                                "text": "Network Firewall com inspeção na VPC de origem",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Uma organização com 50 contas habilita GuardDuty e Security Hub em todas, gerenciados pela conta de segurança com administração delegada. O que a centralização muda na fatura e na operação?",
                        "difficulty": "medio",
                        "explanation": "A cobrança continua por conta habilitada; o que muda é a operação: um console, findings agregados e gerenciamento central. Não há concentração na conta de segurança nem eliminação de cobrança das membros, e o preço por volume analisado não muda com a hierarquia.",
                        "options": [
                            {
                                "text": "Cobra por conta habilitada e simplifica a operação",
                                "isCorrect": true
                            },
                            {
                                "text": "Elimina a cobrança das contas membros da organização",
                                "isCorrect": false
                            },
                            {
                                "text": "Concentra toda a cobrança na conta de segurança apenas",
                                "isCorrect": false
                            },
                            {
                                "text": "Reduz o custo por volume analisado em cada conta",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um bucket de alto throughput guarda dados de pagamentos. A política exige controle e auditoria do uso da chave, mas a fatura de chamadas do KMS pesa. Sem abandonar a exigência, qual ajuste atende a todas as restrições?",
                        "difficulty": "dificil",
                        "explanation": "Bucket keys mantêm a CMK, o controle e a auditoria do SSE-KMS, reduzindo as idas ao serviço por objeto. Rotação manual não muda frequência de uso; chave gerenciada pela AWS remove o controle exigido; chave por prefixo multiplica mensalidade e complexidade.",
                        "options": [
                            {
                                "text": "CMK com S3 Bucket Keys habilitadas",
                                "isCorrect": true
                            },
                            {
                                "text": "CMK com rotação anual manual das chaves",
                                "isCorrect": false
                            },
                            {
                                "text": "Chave gerenciada pela AWS com data events",
                                "isCorrect": false
                            },
                            {
                                "text": "CMK adicional por prefixo pra dividir as chamadas",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "A prova SCS-C03: formato e domínios",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# A prova SCS-C03: formato e domínios\n\nConteúdo estudado, hora de conhecer o campo de jogo. Esta aula documenta o formato vigente do exame de segurança da AWS e traduz cada domínio no que ele realmente cobra, com o peso oficial de cada um. O que está aqui reflete a página oficial do exame; confirme lá os detalhes na semana da prova."
                    },
                    {
                        "type": "quote",
                        "value": "Especialidade não é só conteúdo mais fundo: é **cenário mais longo com mais restrições**. O formato premia quem lê devagar e decide com método, não quem decorou lista de serviço."
                    },
                    {
                        "type": "text",
                        "value": "## 1. O formato do exame\n\nA **SCS-C03**, versão vigente desde 2 de dezembro de 2025, entrega **65 questões em 170 minutos**: cerca de dois minutos e meio por questão, ritmo maior que o de um associate. Há quatro tipos de questão: **múltipla escolha**, uma correta entre quatro; **múltipla resposta**, duas ou mais corretas entre cinco ou mais; **ordering**, ordenar de 3 a 5 passos na sequência certa; e **matching**, casar itens com 3 a 7 pares corretos. Todos **sem crédito parcial**: marcou uma errada, perdeu a questão inteira. Misturadas às pontuadas entram questões **não pontuadas**, que servem pra calibrar estatísticas da AWS; você não sabe quais são, então todas merecem resposta. A pontuação é escalada de 100 a 1.000, com nota mínima publicada de 750; a referência prática continua sendo a estabilidade acima da casa dos 75% em simulados cronometrados: a referência prática é a estabilidade acima da casa dos 75% em simulados cronometrados."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Os domínios e os pesos\n\nSeis domínios compõem a prova. A tabela traz o peso oficial de cada um e a vizinhança desta trilha onde o conteúdo foi cobrado."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Domínio\",\"Peso\",\"Onde está na trilha\"],[\"Identity and Access Management\",\"20%\",\"módulos 1 e 2\"],[\"Infrastructure Security\",\"18%\",\"módulo 4\"],[\"Data Protection\",\"18%\",\"módulo 5\"],[\"Detection\",\"16%\",\"módulo 3\"],[\"Incident Response\",\"14%\",\"módulo 6\"],[\"Security Foundations and Governance\",\"14%\",\"módulos 1 e 6\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 3. O que cada domínio cobra\n\nIAM lidera com um quinto do exame: roles, federação, conditions, ABAC e depuração de permissão. Infrastructure Security segue com rede, endpoints, WAF e carga de trabalho isolada; Data Protection com chaves, envelope, segredos e dados em trânsito. IAM e Data Protection somados chegam a **38%**: quase quatro de cada dez pontos da prova, e é onde o tempo de estudo paga mais. Detection cobre a telemetria, do CloudTrail ao Security Hub passando por GuardDuty, Inspector e Macie; Incident Response, o plano e a ordem de conter e investigar; Security Foundations and Governance fecha com responsabilidade compartilhada, múltiplas contas e conformidade contínua."
                    },
                    {
                        "type": "text",
                        "value": "## 4. Como a questão de especialidade é construída\n\nO enunciado típico tem de seis a dez linhas: uma empresa, uma arquitetura, um problema e três a cinco restrições de compliance, custo, operação e prazo. As alternativas se separam por qual restrição cada uma sacrifica. Prepare-se pra perguntas de **ação mais urgente**, comuns em incidente: entre ações corretas, a resposta é a que contém o dano primeiro. E pra **múltipla resposta**: cada afirmativa se julga sozinha contra o enunciado, porque uma errada derruba a questão."
                    },
                    {
                        "type": "text",
                        "value": "## 5. O que pode mudar e onde conferir\n\nA AWS revisa exames periodicamente: pesos e contagens de questão são da versão vigente na página oficial do exame. Confira na semana da prova os detalhes de formato e a lista de serviços em escopo; a mecânica de decisão desta trilha não envelhece. O que muda numa atualização de exame é o recorte de serviço, não a disciplina de decidir sob restrição."
                    },
                    {
                        "type": "quote",
                        "value": "Peso é promessa de retorno: cada ponto percentual é uma questão a cada cem. Estudar pelo peso não é preguiça, é alocação."
                    },
                    {
                        "type": "quote",
                        "value": "Atenção pra quem planeja fazer a prova em português: a página oficial do exame avisa que a versão em português do Brasil (junto com espanhol da América Latina e chinês simplificado) será aposentada após 31/12/2026. O exame continua disponível em inglês; confira a página oficial na semana em que for agendar."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da aula\n\n- 65 questões em 170 minutos, múltipla escolha, múltipla resposta, ordering e matching, sem crédito parcial.\n- SCS-C03 vigente desde 2 de dezembro de 2025; detalhes se confirmam na página oficial.\n- IAM 20%, Infrastructure Security e Data Protection 18% cada: 56% nos três maiores.\n- Questões não pontuadas vêm misturadas: trate todas como valendo.\n- Especialidade é cenário longo com restrições; o método de leitura decide."
                    }
                ],
                "questions": [
                    {
                        "statement": "Qual domínio da prova SCS-C03 concentra o maior peso?",
                        "difficulty": "facil",
                        "explanation": "Identity and Access Management pesa 20%, um quinto do exame. Security Foundations and Governance e Infrastructure Security vêm depois com 14% e 18%; os pesos oficiais guiam a alocação do tempo de estudo.",
                        "options": [
                            {
                                "text": "Identity and Access Management",
                                "isCorrect": true
                            },
                            {
                                "text": "Security Foundations and Governance",
                                "isCorrect": false
                            },
                            {
                                "text": "Infrastructure Security",
                                "isCorrect": false
                            },
                            {
                                "text": "Data Protection",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Somados, os domínios de IAM e de Data Protection representam quanto da prova SCS-C03?",
                        "difficulty": "facil",
                        "explanation": "IAM pesa 20% e Data Protection 18%, somando 38%: quase quatro de cada dez pontos. É o bloco onde o tempo de estudo tem o maior retorno, e por isso guia o plano das últimas semanas.",
                        "options": [
                            {
                                "text": "38%",
                                "isCorrect": true
                            },
                            {
                                "text": "34%",
                                "isCorrect": false
                            },
                            {
                                "text": "36%",
                                "isCorrect": false
                            },
                            {
                                "text": "40%",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Sobre o formato da SCS-C03 vigente, qual afirmativa está correta?",
                        "difficulty": "medio",
                        "explanation": "A versão vigente desde dezembro de 2025 entrega 65 questões em 170 minutos, cerca de dois minutos e meio por questão. As demais contagens casam com outros exames da AWS, armadilha clássica de quem estudou formato de associate.",
                        "options": [
                            {
                                "text": "São 65 questões em 170 minutos",
                                "isCorrect": true
                            },
                            {
                                "text": "São 50 questões em 130 minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "São 75 questões em 180 minutos",
                                "isCorrect": false
                            },
                            {
                                "text": "São 65 questões em 100 minutos",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Numa questão de múltipla resposta, o candidato marca duas das três afirmativas corretas e nenhuma errada. Como a questão é pontuada?",
                        "difficulty": "medio",
                        "explanation": "Não há crédito parcial na SCS-C03: a questão só pontua com todas as afirmativas corretas marcadas e nenhuma errada. Por isso cada afirmativa se julga isoladamente contra o enunciado antes de marcar.",
                        "options": [
                            {
                                "text": "Errada por inteiro, pois não há crédito parcial",
                                "isCorrect": true
                            },
                            {
                                "text": "Recebe dois terços da pontuação da questão",
                                "isCorrect": false
                            },
                            {
                                "text": "Recebe metade e perde só a afirmativa faltante",
                                "isCorrect": false
                            },
                            {
                                "text": "Vale cheia, pois não marcou nenhuma errada",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "No meio da prova, o candidato encontra um enunciado longo sobre um serviço que nunca usou. A página oficial avisa que parte das questões não são pontuadas. Qual conduta preserva o resultado?",
                        "difficulty": "dificil",
                        "explanation": "Não dá pra saber quais questões são as não pontuadas, então toda questão se trata como valendo: responder por eliminação e avançar mantém o valor esperado alto. Deixar em branco aposta na sorte; gastar dez minutos numa questão isolada sacrifica três ou quatro outras; questionar conteúdo não muda a pontuação.",
                        "options": [
                            {
                                "text": "Responder por eliminação e seguir o ritmo",
                                "isCorrect": true
                            },
                            {
                                "text": "Deixar em branco, já que pode ser não pontuada",
                                "isCorrect": false
                            },
                            {
                                "text": "Investir dez minutos reconstruindo o serviço de memória",
                                "isCorrect": false
                            },
                            {
                                "text": "Registrar reclamação de conteúdo fora do escopo",
                                "isCorrect": false
                            }
                        ]
                    }
                ]
            },
            {
                "titulo": "Estratégia de estudo e fechamento",
                "blocks": [
                    {
                        "type": "text",
                        "value": "# Estratégia de estudo e fechamento\n\nÚltima aula da trilha: como transformar sete módulos em aprovação. Simulados cronometrados, caderno de erradas, alocação de tempo pelos pesos e o método de prova em duas passadas. Termina com os próximos passos, em categorias, pra escolher pela demanda real."
                    },
                    {
                        "type": "quote",
                        "value": "Aprovação é processo com métrica: simulado cronometrado mede ritmo e acerto; o caderno de erradas transforma erro em revisão. Sem métrica, estudo é sensação."
                    },
                    {
                        "type": "text",
                        "value": "## 1. As últimas semanas\n\n- **Simulados cronometrados**: pelo menos dois completos antes de agendar, no mesmo relógio da prova. O objetivo é medir ritmo e resistência, não só acerto.\n- **Caderno de erradas**: cada erro vira uma linha com a pergunta certa: qual restrição eu não vi? Quais serviços confundi? Eu saberia justificar a resposta sem olhar a alternativa?\n- **Revisão dirigida**: o caderno manda. Reler material inteiro rende menos que reatacar exatamente onde o simulado sangrou.\n- **Explicar em voz alta**: conteúdo que você não justifica de memória ainda não é seu; volte na aula correspondente."
                    },
                    {
                        "type": "text",
                        "value": "## 2. Peso como guia de investimento\n\nIAM e Data Protection somam 38% da prova. Com tempo curto, o retorno maior está em dominar os dois de maior peso e as próprias erradas acumuladas; os domínios de 14% entram depois. A alocação não é eterna: um simulado pode revelar que o buraco está em Detection, e aí o plano da semana muda. O peso define o ponto de partida, o simulado define o ajuste."
                    },
                    {
                        "type": "text",
                        "value": "## 3. O dia da prova: ritmo e duas passadas\n\n170 minutos pra 65 questões dão cerca de **dois minutos e meio** cada. O plano de duas passadas:\n\n1. **Primeira passada** (uns 110 minutos): resolva o que flui; na dúvida, marque pra revisão e avance.\n2. **Segunda passada** (uns 45 minutos): volte nas marcadas, agora com alternativas já eliminadas.\n3. **Final** (uns 15 minutos): nenhuma em branco; erro não desconta, e chute com eliminação é valor esperado positivo.\n\nNa múltipla resposta, julgue cada afirmativa isolada. Em cenário de incidente, procure a ação que contém primeiro. Em arquitetura, sublinhe as restrições antes de olhar alternativas."
                    },
                    {
                        "type": "text",
                        "value": "## 4. A regra de ouro da trilha\n\nDuas frases resumem sete módulos. **A resposta certa atende a todas as restrições do enunciado**: a quase certa resolve o problema principal e viola uma restrição secundária, e é o distrator mais vendido da especialidade. **Em segurança, contenha primeiro e investigue depois** quando a ordem importar: revogar credencial não destrói evidência, isolar instância não apaga log; o CloudTrail guardou tudo pra investigação que vem depois."
                    },
                    {
                        "type": "table",
                        "value": "[[\"Situação na prova\",\"Conduta que preserva o resultado\"],[\"Questão longa com duas alternativas plausíveis\",\"marcar e voltar na segunda passada\"],[\"Múltipla resposta com várias afirmativas\",\"julgar cada uma contra o enunciado\"],[\"Incidente com ordem de ações\",\"conter o acesso antes de investigar\"],[\"Escolha entre duas arquiteturas corretas\",\"achar a restrição que uma viola\"],[\"Quinze minutos finais com marcadas\",\"preencher tudo por eliminação\"]]"
                    },
                    {
                        "type": "text",
                        "value": "## 5. Depois da aprovação\n\nA certificação valida a base; a carreira constrói profundidade. Categorias naturais de continuação, na ordem que o seu trabalho pedir:\n\n- **Detecção e resposta em profundidade**: automação de resposta com EventBridge e Step Functions, investigação com Detective, forense com isolamento de instância.\n- **Identidade em escala**: IAM Identity Center com permission sets por função, identidade pra workloads, ABAC maduro na organização.\n- **Aplicações de IA generativa seguras**: guardrails de GenAI, proteção de dados sensíveis que seguem pra modelos, isolamento da carga de inferência.\n- **Outras certificações**: os exames associate e professional da AWS, e as demais especialidades, ampliam o portfólio conforme o objetivo.\n\nEscolha pela demanda real do seu contexto: o próximo passo que mais ensina é o que resolve um problema verdadeiro no ambiente que você opera."
                    },
                    {
                        "type": "quote",
                        "value": "Você fechou a trilha com o que a especialidade cobra: decidir sob restrição, conter antes de investigar e justificar cada peça do desenho. Confie no método no dia do exame."
                    },
                    {
                        "type": "text",
                        "value": "## 6. Resumo da trilha\n\n- Simulado cronometrado e caderno de erradas fecham a preparação; o peso define onde o tempo paga mais.\n- Ritmo de dois minutos e meio por questão em duas passadas, sem deixar nada em branco.\n- A resposta certa atravessa todas as restrições; a quase certa para na primeira atendida.\n- Incidente se contém primeiro e se investiga depois, sempre.\n- Depois da aprovação: detecção, identidade, GenAI seguro e outras certificações, pela demanda real."
                    }
                ],
                "questions": [
                    {
                        "statement": "O que cada entrada do caderno de erradas deve registrar pra valer a revisão da véspera?",
                        "difficulty": "facil",
                        "explanation": "A linha que muda o desempenho é a que aponta a causa: a restrição do enunciado que passou despercebida ou os serviços confundidos. Data, pontuação e nome da alternativa correta descrevem o erro sem explicar a decisão que ele tomou.",
                        "options": [
                            {
                                "text": "A restrição do enunciado que passou despercebida",
                                "isCorrect": true
                            },
                            {
                                "text": "A data do simulado e a pontuação obtida nele",
                                "isCorrect": false
                            },
                            {
                                "text": "O nome do serviço citado na alternativa correta",
                                "isCorrect": false
                            },
                            {
                                "text": "O tempo gasto na questão e o total da prova",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Com 65 questões em 170 minutos, qual ritmo médio treinar nos simulados cronometrados?",
                        "difficulty": "facil",
                        "explanation": "170 minutos divididos por 65 questões dão cerca de dois minutos e meio, pouco mais de 150 segundos. Treinar nesse relógio ensina quando marcar pra revisão e avançar sem comprometer o resto da prova.",
                        "options": [
                            {
                                "text": "Cerca de dois minutos e meio por questão",
                                "isCorrect": true
                            },
                            {
                                "text": "Cerca de um minuto e meio por questão",
                                "isCorrect": false
                            },
                            {
                                "text": "Cerca de quatro minutos por questão",
                                "isCorrect": false
                            },
                            {
                                "text": "Cerca de seis minutos por questão",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Um cenário descreve credenciais de produção comprometidas e pergunta a sequência de ações. Qual ordem a prova premia?",
                        "difficulty": "medio",
                        "explanation": "Em segurança, contém primeiro e investiga depois: revogar o acesso corta o dano imediato e o CloudTrail preserva a evidência pra análise seguinte. Investigar antes de conter deixa o atacante agindo; esperar decisão ou suporte perde a janela de contenção.",
                        "options": [
                            {
                                "text": "Conter o acesso e depois investigar os logs",
                                "isCorrect": true
                            },
                            {
                                "text": "Investigar os logs e depois conter o acesso",
                                "isCorrect": false
                            },
                            {
                                "text": "Notificar a diretoria e aguardar a decisão",
                                "isCorrect": false
                            },
                            {
                                "text": "Escalar pro suporte antes de qualquer ação",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Duas alternativas parecem tecnicamente corretas num cenário de arquitetura da SCS-C03. Qual é o desempate que a prova espera?",
                        "difficulty": "medio",
                        "explanation": "Entre alternativas corretas no essencial, decide a restrição do enunciado que uma delas viola: custo, operação, compliance ou prazo. Contagem de serviços, modernidade e novidade não são critério; a exigência explícita é.",
                        "options": [
                            {
                                "text": "A restrição do enunciado que uma delas viola",
                                "isCorrect": true
                            },
                            {
                                "text": "A que usa menos serviços na composição",
                                "isCorrect": false
                            },
                            {
                                "text": "A arquitetura mais moderna das duas",
                                "isCorrect": false
                            },
                            {
                                "text": "A que cita o serviço lançado mais recentemente",
                                "isCorrect": false
                            }
                        ]
                    },
                    {
                        "statement": "Faltam três semanas, com dez horas semanais. O simulado cronometrado deu 68%, com erradas concentradas em IAM e Data Protection, e acerto alto em Detection e Incident Response. Qual plano maximiza a aprovação?",
                        "difficulty": "dificil",
                        "explanation": "As erradas concentram-se nos dois domínios que somam 38% da prova: dirigir as horas pra elas e refazer o simulado mede o avanço onde o retorno é maior. Reler tudo desde o início dilui o tempo; estudar os domínios onde já vai bem ignora o buraco real; adiar sem nova medição é apostar.",
                        "options": [
                            {
                                "text": "Dirigir as horas às erradas de maior peso e refazer o simulado",
                                "isCorrect": true
                            },
                            {
                                "text": "Reler toda a documentação dos seis domínios desde o início",
                                "isCorrect": false
                            },
                            {
                                "text": "Estudar os domínios fracos com igual profundidade e sem simulado",
                                "isCorrect": false
                            },
                            {
                                "text": "Focar apenas nos domínios onde o simulado já foi bem",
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
