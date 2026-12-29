// Seed of the sprint game's first sprint: "API de cadastro" (Python, v1).
// Tasks run for real on the runner: function mode, JSON args in, JSON return.
// Idempotent: the sprint is matched by slug, tasks by (sprint, position) and
// each task's tests are replaced on every run.
//
// Run in prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-sprint-api-cadastro.ts
import { db } from "../db.ts";
import { sprints, sprintTaskTests, sprintTasks } from "../schema.ts";
import { eq, and } from "drizzle-orm";

const SLUG = "api-de-cadastro";
const END_MS = (2 * 24 + 14) * 3_600_000 + 32 * 60_000;

type SeedTest = { name: string; input: string; expectedOutput: string };
type SeedGuideBlock =
    | { type: "text" | "code"; value: string }
    | { type: "steps"; value: string[] }
    | { type: "check"; ask: string; options: string[]; answer: number; why: string }
    | { type: "lesson"; trail: string; module: number; lesson: number; note: string };
type SeedTask = {
    position: number;
    trackName: string;
    title: string;
    description: string;
    points: number;
    entryPoint: string;
    starterCode: string;
    criteria: string[];
    guide: SeedGuideBlock[];
    hints: string[];
    tests: SeedTest[];
};

const TASKS: SeedTask[] = [
    {
        position: 1,
        trackName: "Cadastro",
        title: "Implementar endpoint de cadastro",
        guide: [{"type": "steps", "value": ["Guarde os três campos que chegam em dados: nome, email e senha.", "Se o nome veio vazio, devolva 422 com o erro \"nome\".", "Confira o email: precisa de arroba e de um ponto depois dele. Se não passar, devolva 422 com o erro \"email\".", "Confira a senha: com menos de 8 caracteres, devolva 422 com o erro \"senha\".", "Se os três passaram, devolva 201 com o id 7."]}, {"type": "text", "value": "Antes de gravar qualquer coisa, um endpoint confere o que chegou: é a validação de entrada. Em Python, dados é um dicionário, e dá pra ler um campo sem risco com dados.get(\"nome\"), que devolve None quando o campo não existe."}, {"type": "code", "value": "def exemplo(dados):\n    if not dados.get(\"nome\"):\n        return {\"erro\": \"nome\"}\n    return {\"ok\": True}"}, {"type": "text", "value": "O contrato pede três retornos: 201 com o id quando tudo passa e 422 com o nome do campo que falhou. Valide na ordem: nome, e-mail, senha."}],
        hints: ["E-mail válido tem @ e um ponto depois dele. Dá pra conferir com \"@\" in email e procurando o ponto só na parte depois do arroba (email.split(\"@\")[-1]).", "Tamanho de string é len(). A senha precisa de pelo menos 8 caracteres."],
        description:
            "Receber os dados, validar o que chega e devolver a resposta certa pra cada caso.",
        points: 5,
        entryPoint: "cadastrar",
        criteria: [
            "Dados válidos: responde 201 com o id 7.",
            "Nome vazio: responde 422 com o erro \"nome\".",
            "E-mail sem @ ou sem ponto depois do @: responde 422 com o erro \"email\".",
            "Senha com menos de 8 caracteres: responde 422 com o erro \"senha\".",
            "O erro sempre diz qual campo falhou.",
        ],
        tests: [
            {
                name: "dados_validos_cria_usuario",
                input: '[{"nome": "Ana", "email": "ana@x.com", "senha": "segredo123"}]',
                expectedOutput: '{"status": 201, "id": 7}',
            },
            {
                name: "sem_nome_devolve_422",
                input: '[{"nome": "", "email": "ana@x.com", "senha": "segredo123"}]',
                expectedOutput: '{"status": 422, "erro": "nome"}',
            },
            {
                name: "email_sem_arroba_devolve_422",
                input: '[{"nome": "Ana", "email": "ana.x.com", "senha": "segredo123"}]',
                expectedOutput: '{"status": 422, "erro": "email"}',
            },
            {
                name: "senha_curta_devolve_422",
                input: '[{"nome": "Ana", "email": "ana@x.com", "senha": "123"}]',
                expectedOutput: '{"status": 422, "erro": "senha"}',
            },
            {
                name: "erro_diz_qual_campo",
                input: '[{"nome": "Ana", "email": "ana@x.com", "senha": ""}]',
                expectedOutput: '{"status": 422, "erro": "senha"}',
            },
        ],
        starterCode: `def cadastrar(dados):
    # dados chega como dict: nome, email e senha.
    # Contrato do time: 201 com {"id": 7} quando tudo e valido;
    # 422 com {"erro": "<campo>"} quando algo nao passa.
    # TODO: validar nome, email e senha
    return {"status": 201, "id": 7}`,
    },
    {
        position: 2,
        trackName: "Banco",
        title: "Guardar o usuário no banco",
        guide: [{"type": "steps", "value": ["Descubra o próximo id: quantos registros já estão no banco, mais um.", "Monte o registro novo com esse id e o nome e o email de quem chegou.", "Devolva só o registro criado, sem mexer na lista recebida."]}, {"type": "text", "value": "O banco chegou como lista de registros; o próximo id é só o tamanho dela mais um. O novo registro é um dicionário montado com o id novo e os campos de quem chegou."}, {"type": "code", "value": "registros = [{\"id\": 1}, {\"id\": 2}]\nproximo = len(registros) + 1   # 3"}],
        hints: ["len(banco) devolve quantos registros já existem.", "Monte o retorno juntando o id novo com os campos de dados: {\"id\": ..., \"nome\": dados[\"nome\"], ...}."],
        description: "Salvar quem passou na validação e devolver o registro criado com o id certo.",
        points: 3,
        entryPoint: "cadastrar_no_banco",
        criteria: [
            "Banco vazio: o primeiro registro recebe id 1.",
            "Banco com 2 registros: o novo recebe id 3.",
            "O registro criado preserva nome e e-mail de quem chegou.",
            "Os ids são sempre sequenciais, sem pular.",
            "O banco recebido não é alterado: a função devolve o novo registro.",
        ],
        tests: [
            {
                name: "banco_vazio_comeca_em_1",
                input: '[[], {"nome": "Ana", "email": "ana@x.com"}]',
                expectedOutput: '{"id": 1, "nome": "Ana", "email": "ana@x.com"}',
            },
            {
                name: "banco_com_dois_continua_em_3",
                input: '[[{"id": 1}, {"id": 2}], {"nome": "Bia", "email": "bia@x.com"}]',
                expectedOutput: '{"id": 3, "nome": "Bia", "email": "bia@x.com"}',
            },
            {
                name: "preserva_nome_e_email",
                input: '[[{"id": 1}], {"nome": "Caio", "email": "caio@x.com"}]',
                expectedOutput: '{"id": 2, "nome": "Caio", "email": "caio@x.com"}',
            },
            {
                name: "ids_sequenciais_sem_pular",
                input: '[[{"id": 1}, {"id": 2}, {"id": 3}], {"nome": "Duda", "email": "duda@x.com"}]',
                expectedOutput: '{"id": 4, "nome": "Duda", "email": "duda@x.com"}',
            },
            {
                name: "cinco_registros_proximo_e_seis",
                input: '[[1, 2, 3, 4, 5], {"nome": "Elis", "email": "elis@x.com"}]',
                expectedOutput: '{"id": 6, "nome": "Elis", "email": "elis@x.com"}',
            },
        ],
        starterCode: `def cadastrar_no_banco(banco, dados):
    # banco e a lista de registros ja gravados; dados e a pessoa nova.
    # TODO: gerar o proximo id e devolver o registro criado
    return {"id": 1, "nome": dados["nome"], "email": dados["email"]}`,
    },
    {
        position: 3,
        trackName: "E-mail",
        title: "Barrar e-mail repetido",
        guide: [{"type": "steps", "value": ["Arrume o email recebido: tire os espaços das pontas e passe tudo para minúsculo.", "Percorra os emails do banco, um por vez.", "Em cada um, arrume do mesmo jeito e compare com o que chegou.", "Achou um igual? Devolva True na hora. Chegou ao fim sem achar? Devolva False."]}, {"type": "text", "value": "ANA@x.com e ana@x.com precisam ser o mesmo e-mail. Essa conta se chama normalização: tirar os espaços das pontas com .strip() e passar pra minúsculas com .lower() antes de comparar."}, {"type": "code", "value": "\"  Ana@X.com \".strip().lower()   # \"ana@x.com\""}],
        hints: ["Normalize o e-mail recebido E os e-mails do banco antes de comparar.", "Uma lista comprehension resolve: email_limpo in [e.strip().lower() for e in banco]."],
        description: "Se o e-mail já existe no banco, o cadastro não pode passar.",
        points: 3,
        entryPoint: "email_ja_existe",
        criteria: [
            "E-mail igual a um do banco: devolve True.",
            "Maiúsculas não enganam: ANA@x.com é ana@x.com.",
            "E-mail novo: devolve False.",
            "Espaços nas pontas não enganam.",
            "Banco vazio: devolve False.",
        ],
        tests: [
            {
                name: "email_igual_devolve_true",
                input: '[["ana@x.com"], "ana@x.com"]',
                expectedOutput: "true",
            },
            {
                name: "maiusculas_nao_enganam",
                input: '[["ana@x.com"], "ANA@X.COM"]',
                expectedOutput: "true",
            },
            {
                name: "email_novo_devolve_false",
                input: '[["ana@x.com"], "bia@x.com"]',
                expectedOutput: "false",
            },
            {
                name: "espacos_nas_pontas_nao_enganam",
                input: '[["ana@x.com"], "  ana@x.com  "]',
                expectedOutput: "true",
            },
            {
                name: "banco_vazio_devolve_false",
                input: '[[], "ana@x.com"]',
                expectedOutput: "false",
            },
        ],
        starterCode: `def email_ja_existe(banco, email):
    # banco e a lista de e-mails ja cadastrados.
    # TODO: comparar ignorando maiusculas e espacos nas pontas
    return email in banco`,
    },
    {
        position: 4,
        trackName: "Hash",
        title: "Proteger a senha com hash",
        guide: [{"type": "steps", "value": ["Monte o texto que será embaralhado: o salt, depois dois pontos, depois a senha.", "Comece a conta com h valendo 5381.", "Percorra o texto caractere por caractere: a cada um, h vira (h * 33 + código do caractere) % 1000003.", "Devolva o h do fim. Para conferir: a senha \"segredo123\" com o salt \"abc\" dá 141879."]}, {"type": "text", "value": "Hash é embaralhar a senha num número que não dá pra voltar atrás. O time já escolheu o algoritmo, o djb2: começa em 5381 e, a cada caractere do texto \"salt:senha\", vira (h * 33 + código do caractere) % 1000003. O código de um caractere é ord(c)."}, {"type": "code", "value": "h = 5381\nfor c in \"abc:segredo\":\n    h = (h * 33 + ord(c)) % 1000003"}],
        hints: ["Monte o texto na ordem combinada: salt + \":\" + senha.", "O % 1000003 acontece a cada passo do laço, não só no final."],
        description: "Guardar a senha protegida: nunca em texto puro, sempre com salt.",
        points: 5,
        entryPoint: "hash_senha",
        criteria: [
            "O algoritmo é o combinado com o time: djb2 sobre \"salt:senha\".",
            "Começa em 5381; a cada caractere vira (h * 33 + código) % 1000003.",
            "Mesma senha e salt produzem sempre o mesmo número.",
            "Senha diferente muda o número.",
            "Salt diferente muda o número.",
        ],
        tests: [
            {
                name: "exemplo_do_enunciado",
                input: '["segredo123", "abc"]',
                expectedOutput: "141879",
            },
            {
                name: "mesma_entrada_mesmo_numero",
                input: '["segredo123", "abc"]',
                expectedOutput: "141879",
            },
            {
                name: "senha_diferente_numero_diferente",
                input: '["outra", "abc"]',
                expectedOutput: "914694",
            },
            {
                name: "salt_diferente_numero_diferente",
                input: '["segredo123", "xyz"]',
                expectedOutput: "702399",
            },
            {
                name: "maiuscula_muda_o_numero",
                input: '["Segredo123", "abc"]',
                expectedOutput: "768521",
            },
        ],
        starterCode: `def hash_senha(senha, salt):
    # Contrato do time: djb2 sobre o texto "salt:senha".
    # Comeca em 5381; a cada caractere, h = (h * 33 + codigo) % 1000003.
    # Exemplo: hash_senha("segredo123", "abc") vale 141879.
    # TODO: implementar o hash
    return 0`,
    },
    {
        position: 5,
        trackName: "Login",
        title: "Endpoint de login",
        guide: [{"type": "steps", "value": ["Arrume o email recebido, sem espaços nas pontas e em minúsculo.", "Percorra os registros do banco até achar um com esse email (também arrumado).", "Achou? Calcule o hash da senha tentada com o salt \"padrao\" (a função hash_senha da task anterior) e compare com o hash gravado.", "Hash igual: devolva 200 com a sessão. Usuário não achado ou hash diferente: devolva o mesmo 401 de credenciais."]}, {"type": "text", "value": "Login é achar o usuário e conferir a senha. O banco traz o hash gravado; a senha tentada só confere se hash_senha(senha, \"padrao\") bater com ele. E-mail maiúsculo entra normal: normalize antes de comparar, como na task do e-mail repetido."}],
        hints: ["Percorra o banco com for u in banco: e compare u[\"email\"] normalizado com o e-mail recebido normalizado.", "Usuário não achado ou hash diferente dão o MESMO 401: é de propósito, pra não entregar quais e-mails existem."],
        description: "Autenticar quem já tem conta e devolver a sessão.",
        points: 5,
        entryPoint: "login",
        criteria: [
            "Credenciais certas: 200 com uma sessão.",
            "Senha errada: 401 com erro de credenciais.",
            "Usuário inexistente: 401 igual ao de senha errada.",
            "E-mail em maiúsculas entra normal.",
            "A senha é conferida pelo hash com o salt \"padrao\".",
        ],
        tests: [
            {
                name: "credenciais_certas_devolvem_sessao",
                input: '[[{"email": "ana@x.com", "hash": 792505}], "ana@x.com", "segredo123"]',
                expectedOutput: '{"status": 200, "sessao": "ok"}',
            },
            {
                name: "senha_errada_devolve_401",
                input: '[[{"email": "ana@x.com", "hash": 792505}], "ana@x.com", "errada"]',
                expectedOutput: '{"status": 401, "erro": "credenciais"}',
            },
            {
                name: "usuario_inexistente_devolve_401",
                input: '[[{"email": "ana@x.com", "hash": 792505}], "bia@x.com", "segredo123"]',
                expectedOutput: '{"status": 401, "erro": "credenciais"}',
            },
            {
                name: "email_maiusculo_entra_normal",
                input: '[[{"email": "ana@x.com", "hash": 792505}], "ANA@X.COM", "segredo123"]',
                expectedOutput: '{"status": 200, "sessao": "ok"}',
            },
            {
                name: "hash_errado_no_banco_devolve_401",
                input: '[[{"email": "ana@x.com", "hash": 1}], "ana@x.com", "segredo123"]',
                expectedOutput: '{"status": 401, "erro": "credenciais"}',
            },
        ],
        starterCode: `def hash_senha(senha, salt):
    # Da task 4: djb2 sobre "salt:senha".
    h = 5381
    for c in salt + ":" + senha:
        h = (h * 33 + ord(c)) % 1000003
    return h

def login(banco, email, senha):
    # banco traz registros {"email": ..., "hash": ...}; o hash usa o salt "padrao".
    # TODO: achar o usuario (ignorando maiusculas) e conferir a senha pelo hash
    return {"status": 200, "sessao": "ok"}`,
    },

    {
        position: 6,
        trackName: "Normalizar",
        title: "Normalizar o e-mail",
        guide: [{"type": "steps", "value": ["Tire os espaços das pontas do email.", "Passe o resultado tudo para minúsculo.", "Devolva o email arrumado. Espaço no meio, se existir, fica como está."]}, {"type": "text", "value": "ANA@x.com e ana@x.com são a mesma pessoa, e o banco precisa concordar. A conta de arrumação se chama normalização: tirar os espaços das pontas com .strip() e passar pra minúsculas com .lower(). Essa task vira peça de todas as outras: login, e-mail repetido e relatório dependem dela."}, {"type": "code", "value": "\"  Ana@X.COM \".strip().lower()   # \"ana@x.com\""}],
        hints: ["Duas chamadas encadeadas resolvem: .strip().lower().", "Espaço no meio do e-mail não é das pontas: fica como está."],
        description: "Uma função só de arrumação: e-mail sempre minúsculo e sem espaços nas pontas.",
        points: 3,
        entryPoint: "normalizar_email",
        criteria: [
            "Espaços das pontas são removidos.",
            "Tudo vira minúsculo.",
            "E-mail já limpo continua igual.",
            "Espaço no meio é preservado.",
            "Só espaços devolvem string vazia.",
        ],
        tests: [
            { name: "espacos_e_maiusculas", input: "[\"  Ana@X.COM \"]", expectedOutput: "\"ana@x.com\"" },
            { name: "ja_limpo_continua_igual", input: "[\"ana@x.com\"]", expectedOutput: "\"ana@x.com\"" },
            { name: "tudo_maiusculo", input: "[\"ANA@X.COM\"]", expectedOutput: "\"ana@x.com\"" },
            { name: "espaco_sozinho_no_meio_preserva", input: "[\"ana da silva@x.com\"]", expectedOutput: "\"ana da silva@x.com\"" },
            { name: "email_vazio_devolve_vazio", input: "[\"   \"]", expectedOutput: "\"\"" },
        ],
        starterCode: `def normalizar_email(email):
    # Arrumacao de entrada: sem espacos nas pontas, tudo minusculo.
    # TODO: normalizar e devolver
    return email`,
    },
    {
        position: 7,
        trackName: "Força",
        title: "Senha forte de verdade",
        guide: [{"type": "steps", "value": ["Primeiro o tamanho: com menos de 8 caracteres, já devolve False.", "Percorra a senha e veja se aparece pelo menos uma letra.", "Veja também se aparece pelo menos um dígito.", "Só devolva True se a senha tem as duas coisas: letra e dígito."]}, {"type": "text", "value": "Tamanho sozinho não faz força: senha123passou é comprida e fraca. A regra do time: pelo menos 8 caracteres, com pelo menos uma letra E um dígito. Duas perguntas com any() respondem: existe caractere que é letra? existe que é dígito?"}, {"type": "code", "value": "any(c.isalpha() for c in senha)   # tem letra?\nany(c.isdigit() for c in senha)   # tem digito?"}, {"type": "check", "ask": "Por que exigir letra E dígito, se a senha já tem 8 caracteres?", "options": ["Porque senhas longas são sempre seguras", "Porque ataques de dicionário testam palavras, e números puros são datas e sequências fáceis", "Porque o banco só aceita senhas mistas"], "answer": 1, "why": "Comprimento complica força bruta, mas dicionários de senhas vazadas são palavras e variações; misturar classes escapa das listas prontas."}],
        hints: ["Primeiro o tamanho: len(senha) < 8 já reprova.", "Depois as duas perguntas do any(), unidas com and."],
        description: "A regra de força que o cadastro passou a cobrar: tamanho, letra e dígito.",
        points: 5,
        entryPoint: "senha_forte",
        criteria: [
            "Pelo menos 8 caracteres.",
            "Pelo menos uma letra.",
            "Pelo menos um dígito.",
            "Só letras ou só dígitos não passam.",
            "Resposta é True ou False.",
        ],
        tests: [
            { name: "letras_e_numeros_passam", input: "[\"segredo123\"]", expectedOutput: "true" },
            { name: "so_numeros_nao_passa", input: "[\"12345678\"]", expectedOutput: "false" },
            { name: "so_letras_nao_passa", input: "[\"senhasenha\"]", expectedOutput: "false" },
            { name: "curta_nao_passa", input: "[\"Ab1c\"]", expectedOutput: "false" },
            { name: "com_espaco_contanto_que_tenha_os_dois", input: "[\"senha 123\"]", expectedOutput: "true" },
        ],
        starterCode: `def senha_forte(senha):
    # Regra do time: 8 ou mais caracteres, com letra E digito.
    # TODO: devolver True ou False
    return True`,
    },
    {
        position: 8,
        trackName: "Username",
        title: "Username disponível",
        guide: [{"type": "steps", "value": ["Arrume o username recebido: sem espaços nas pontas e em minúsculo.", "Percorra os registros do banco e tire o username de cada um.", "Algum username (arrumado do mesmo jeito) é igual ao recebido? Devolva False: já está em uso.", "Se ninguém usa, devolva True."]}, {"type": "text", "value": "Username é identidade pública, e identidade pública é case-insensitive: Ana e ana brigam pelo mesmo lugar. A consulta normaliza os dois lados antes de comparar, como a task do e-mail ensinou."}, {"type": "lesson", "trail": "Protocolos da Web", "module": 3, "lesson": 1, "note": "Consultar disponibilidade sem criar nada é um GET: leitura que não muda o servidor, o método dessa aula."}],
        hints: ["Normalize o username recebido E os do banco antes de comparar.", "all() com a comparação de todos os registros devolve a disponibilidade de uma vez."],
        description: "Consultar se um username está livre no banco, sem se importar com maiúsculas.",
        points: 3,
        entryPoint: "username_disponivel",
        criteria: [
            "Username igual a um do banco devolve False.",
            "Maiúsculas não enganam: Ana é ana.",
            "Espaços nas pontas não enganam.",
            "Banco vazio: qualquer username está disponível.",
            "Username novo devolve True.",
        ],
        tests: [
            { name: "banco_vazio_disponivel", input: "[[], \"ana\"]", expectedOutput: "true" },
            { name: "igual_indisponivel", input: "[[{\"username\": \"ana\"}], \"ana\"]", expectedOutput: "false" },
            { name: "maiuscula_nao_engana", input: "[[{\"username\": \"Ana\"}], \"ana\"]", expectedOutput: "false" },
            { name: "espaco_nao_engana", input: "[[{\"username\": \"ana\"}], \"  ana \"]", expectedOutput: "false" },
            { name: "outro_username_disponivel", input: "[[{\"username\": \"ana\"}], \"bia\"]", expectedOutput: "true" },
        ],
        starterCode: `def username_disponivel(banco, username):
    # banco e uma lista de registros com "username".
    # TODO: devolver True se ninguem usa esse username
    return True`,
    },
    {
        position: 9,
        trackName: "Troca",
        title: "Trocar a senha",
        guide: [{"type": "steps", "value": ["Calcule o hash da senha antiga com o salt \"padrao\" e compare com o hash gravado no usuário.", "Antiga errada? Devolva 401 com o erro \"senha_antiga\" e pare aí.", "Antiga certa: confira se a senha nova é forte com a função senha_forte, que você já fez.", "Nova fraca? Devolva 422 com o erro \"senha\".", "Tudo certo: devolva 200 com o hash da senha nova, calculado com o salt \"padrao\"."]}, {"type": "text", "value": "Trocar senha tem regra de segurança: pedir a antiga. O fluxo confere o hash da senha antiga com o hash gravado (djb2 com salt padrao, o contrato da task 4); só com a antiga certa a nova é aceita, e ela precisa ser forte. Três respostas: 401 com senha_antiga, 422 com senha, ou 200 com o hash novo."}, {"type": "lesson", "trail": "Protocolos da Web", "module": 3, "lesson": 3, "note": "Trocar um campo do recurso é atualização parcial: o PATCH dessa aula, em contraste com o PUT que troca tudo."}, {"type": "code", "value": "# conferindo a antiga:\n# hash_senha(antiga, \"padrao\") != usuario[\"hash\"] -> 401"}],
        hints: ["Reimplemente o djb2 aqui (ou copie da task 4): mesma conta, mesmo salt padrao.", "Valide na ordem: antiga primeiro (401), depois a força da nova (422), por fim 200 com o hash novo."],
        description: "Autenticar a antiga, exigir força na nova e devolver o hash que será gravado.",
        points: 5,
        entryPoint: "trocar_senha",
        criteria: [
            "Antiga certa e nova forte: 200 com o hash novo.",
            "Antiga errada: 401 com erro senha_antiga.",
            "Nova fraca: 422 com erro senha, mesmo com a antiga certa.",
            "O hash devolvido usa o salt padrao.",
            "Antiga e nova iguais são aceitas: 200 com o mesmo hash.",
        ],
        tests: [
            { name: "antiga_certa_troca", input: "[{\"hash\": 792505}, \"segredo123\", \"novasenha1\"]", expectedOutput: "{\"status\": 200, \"hash\": 885701}" },
            { name: "antiga_errada_401", input: "[{\"hash\": 792505}, \"errada\", \"novasenha1\"]", expectedOutput: "{\"status\": 401, \"erro\": \"senha_antiga\"}" },
            { name: "nova_fraca_422", input: "[{\"hash\": 792505}, \"segredo123\", \"curta1\"]", expectedOutput: "{\"status\": 422, \"erro\": \"senha\"}" },
            { name: "nova_sem_numero_422", input: "[{\"hash\": 792505}, \"segredo123\", \"senhaforte\"]", expectedOutput: "{\"status\": 422, \"erro\": \"senha\"}" },
            { name: "antiga_certa_nova_igual_troca", input: "[{\"hash\": 792505}, \"segredo123\", \"segredo123\"]", expectedOutput: "{\"status\": 200, \"hash\": 792505}" },
        ],
        starterCode: `def trocar_senha(usuario, antiga, nova):
    # usuario traz o hash gravado; confira a antiga com djb2 e salt "padrao".
    # 401 senha_antiga, 422 senha fraca, 200 com o hash novo.
    # TODO: implementar a troca
    return {"status": 200, "hash": 0}`,
    },
    {
        position: 10,
        trackName: "Relatório",
        title: "Fechar o relatório do banco",
        guide: [{"type": "steps", "value": ["Comece com um dicionário vazio de domínios e percorra o banco.", "De cada registro, arrume o email e corte o que vem depois do arroba: esse é o domínio.", "Some 1 na contagem desse domínio, começando de 0 na primeira vez que ele aparece.", "Devolva o total de registros e o conjunto de domínios com suas contagens."]}, {"type": "text", "value": "O produto fecha com um relatório: quantas contas existem e como se espalham por domínio de e-mail. Percorra o banco, normalize cada e-mail, corte o que vem depois do arroba e conte por domínio no dicionário de sempre."}, {"type": "lesson", "trail": "Protocolos da Web", "module": 3, "lesson": 1, "note": "Relatório é leitura: o GET da aula, que devolve estado sem mudar nada."}, {"type": "code", "value": "email.split(\"@\")[-1]   # o dominio"}],
        hints: ["Total é len(banco); domínio é o que vem depois do último arroba.", "Conte os domínios em ordem de primeira aparição, com o dicionário incremental."],
        description: "O relatório final: total de contas e contagem por domínio de e-mail.",
        points: 5,
        entryPoint: "resumo_banco",
        criteria: [
            "Total é a contagem de registros do banco.",
            "Cada domínio aparece com a sua contagem.",
            "E-mails em maiúsculo contam para o domínio minúsculo.",
            "A ordem dos domínios segue a primeira aparição.",
            "Banco vazio: total 0 e dicionário vazio.",
        ],
        tests: [
            { name: "dois_dominios", input: "[[{\"email\": \"ana@x.com\"}, {\"email\": \"bia@y.com\"}, {\"email\": \"caio@x.com\"}]]", expectedOutput: "{\"total\": 3, \"dominios\": {\"x.com\": 2, \"y.com\": 1}}" },
            { name: "maiusculas_juntam_dominio", input: "[[{\"email\": \"Ana@X.com\"}, {\"email\": \"caio@x.com\"}]]", expectedOutput: "{\"total\": 2, \"dominios\": {\"x.com\": 2}}" },
            { name: "banco_vazio", input: "[[]]", expectedOutput: "{\"total\": 0, \"dominios\": {}}" },
            { name: "um_so", input: "[[{\"email\": \"ana@x.com\"}]]", expectedOutput: "{\"total\": 1, \"dominios\": {\"x.com\": 1}}" },
            { name: "tres_do_mesmo", input: "[[{\"email\": \"a@x.com\"}, {\"email\": \"b@x.com\"}, {\"email\": \"c@x.com\"}]]", expectedOutput: "{\"total\": 3, \"dominios\": {\"x.com\": 3}}" },
        ],
        starterCode: `def resumo_banco(banco):
    # Relatorio final: total de contas e contagem por dominio.
    # TODO: contar contas e dominios
    return {"total": 0, "dominios": {}}`,
    },
];

async function seed() {
    const [existing] = await db.select().from(sprints).where(eq(sprints.slug, SLUG));
    const endsAt = new Date(Date.now() + END_MS);
    let sprintId: string;
    if (!existing) {
        const [created] = await db
            .insert(sprints)
            .values({
                recommendedTrail: "Python",
                slug: SLUG,
                product: "API de cadastro",
                summary: "Um produto que cresce task por task: o que você entrega vira a base da próxima.",
                area: "backend",
                language: "python",
                endsAt,
                position: 1,
                published: true,
            })
            .returning();
        sprintId = created.id;
        console.log(`Sprint criada: ${created.product}`);
    } else {
        sprintId = existing.id;
        await db
            .update(sprints)
            .set({
                recommendedTrail: "Python",
                product: "API de cadastro",
                summary: "Um produto que cresce task por task: o que você entrega vira a base da próxima.",
                area: "backend",
                language: "python",
                endsAt,
                published: true,
            })
            .where(eq(sprints.id, sprintId));
        console.log("Sprint atualizada.");
    }

    for (const task of TASKS) {
        const { tests, ...taskFields } = task;
        const [row] = await db
            .select()
            .from(sprintTasks)
            .where(and(eq(sprintTasks.sprintId, sprintId), eq(sprintTasks.position, task.position)));
        let taskId: string;
        if (!row) {
            const [created] = await db
                .insert(sprintTasks)
                .values({
                    sprintId,
                    tag: "PYTHON · V1",
                    language: "python",
                    kind: "function",
                    ...taskFields,
                })
                .returning();
            taskId = created.id;
        } else {
            taskId = row.id;
            await db
                .update(sprintTasks)
                .set({ ...taskFields, tag: "PYTHON · V1", language: "python", kind: "function" })
                .where(eq(sprintTasks.id, taskId));
        }

        // Tests are replaced wholesale: positions stay stable across reseeds.
        await db.delete(sprintTaskTests).where(eq(sprintTaskTests.taskId, taskId));
        await db.insert(sprintTaskTests).values(
            tests.map((t, i) => ({
                taskId,
                position: i + 1,
                name: t.name,
                input: t.input,
                expectedOutput: t.expectedOutput,
                isPublic: true,
            })),
        );
    }
    console.log(`Seed concluído: ${TASKS.length} tasks com testes reais.`);
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error("Falha no seed da sprint:", e);
        process.exit(1);
    });
