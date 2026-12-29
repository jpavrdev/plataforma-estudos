// Seed of the sprint game's backend project in Kotlin: "API de cadastro" (V1, Kotlin).
// Same story and tests as the Python and Go twins; the guide, hints and starter
// teach Kotlin's own idioms (maps and lists from JSON, safe casts, loops).
//
// Run in prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-sprint-api-cadastro-kotlin.ts
import { db } from "../db.ts";
import { sprints, sprintTaskTests, sprintTasks } from "../schema.ts";
import { eq, and } from "drizzle-orm";

const SLUG = "api-cadastro-kotlin";
const PRODUCT = "API de cadastro";
const SUMMARY =
    "Um produto que cresce task por task: o que você entrega vira a base da próxima. Em Kotlin.";
const AREA = "backend";
const END_MS = (3 * 24 + 6) * 3_600_000;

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
        guide: [
            {"type": "steps", "value": [
                "Guarde os três campos que chegam em dados: nome, email e senha.",
                "Se o nome veio vazio, devolva 422 com o erro \"nome\".",
                "Confira o email: precisa de arroba e de um ponto depois dele. Se não passar, devolva 422 com o erro \"email\".",
                "Confira a senha: com menos de 8 caracteres, devolva 422 com o erro \"senha\".",
                "Se os três passaram, devolva 201 com o id 7."
            ]},
            {"type": "text", "value": "Antes de gravar qualquer coisa, um endpoint confere o que chegou: é a validação de entrada. O JSON chega como Map<String, Any?>: cada campo é uma chave, e o valor pode ser de qualquer tipo. Por isso dados[\"nome\"] devolve Any?, não String. A conversão segura dados[\"nome\"] as? String devolve a string, ou null quando o campo não é texto; o operador Elvis ?: entra em cena quando dá null."},
            {"type": "lesson", "trail": "Protocolos da Web", "module": 4, "lesson": 4, "note": "422 é a forma de dizer que o erro é do cliente: a aula cobre a classe 4xx inteira."},
            {"type": "code", "value": 'val nome = dados["nome"] as? String ?: ""\nif (nome.isEmpty()) {\n    return mapOf("status" to 422, "erro" to "nome")\n}'},
            {"type": "text", "value": "O contrato pede três retornos: 201 com o id quando tudo passa e 422 com o nome do campo que falhou. Valide na ordem: nome, e-mail, senha."},
        ],
        hints: ["E-mail válido tem arroba, e a parte depois do último arroba tem ponto: contains('@') e substringAfterLast('@').contains('.') resolvem.", "Tamanho de string é length: a senha precisa de pelo menos 8."],
        description: "Receber os dados, validar o que chega e devolver a resposta certa pra cada caso.",
        points: 5,
        entryPoint: "cadastrar",
        criteria: [
            "Dados válidos: responde 201 com o id 7.",
            "Nome vazio: responde 422 com o erro \"nome\".",
            "E-mail sem arroba ou sem ponto depois dele: responde 422 com o erro \"email\".",
            "Senha com menos de 8 caracteres: responde 422 com o erro \"senha\".",
            "O erro sempre diz qual campo falhou.",
        ],
        tests: [
            { name: "dados_validos_cria_usuario", input: '[{"nome": "Ana", "email": "ana@x.com", "senha": "segredo123"}]', expectedOutput: '{"status": 201, "id": 7}' },
            { name: "sem_nome_devolve_422", input: '[{"nome": "", "email": "ana@x.com", "senha": "segredo123"}]', expectedOutput: '{"status": 422, "erro": "nome"}' },
            { name: "email_sem_arroba_devolve_422", input: '[{"nome": "Ana", "email": "ana.x.com", "senha": "segredo123"}]', expectedOutput: '{"status": 422, "erro": "email"}' },
            { name: "senha_curta_devolve_422", input: '[{"nome": "Ana", "email": "ana@x.com", "senha": "123"}]', expectedOutput: '{"status": 422, "erro": "senha"}' },
            { name: "erro_diz_qual_campo", input: '[{"nome": "Ana", "email": "ana@x.com", "senha": ""}]', expectedOutput: '{"status": 422, "erro": "senha"}' },
        ],
        starterCode: `fun cadastrar(dados: Map<String, Any?>): Map<String, Any?> {
    // dados chega como map do JSON: nome, email e senha.
    // Contrato: 201 com "id" 7 quando tudo é válido;
    // 422 com "erro" dizendo o campo que falhou.
    // TODO: validar nome, email e senha
    return mapOf("status" to 201, "id" to 7)
}`,
    },
    {
        position: 2,
        trackName: "Banco",
        title: "Guardar o usuário no banco",
        guide: [
            {"type": "steps", "value": [
                "Descubra o próximo id: quantos registros já estão no banco, mais um.",
                "Monte o registro novo com esse id e o nome e o email de quem chegou.",
                "Devolva só o registro criado, sem mexer na lista recebida."
            ]},
            {"type": "text", "value": "O banco chegou como lista de registros; o próximo id é só o tamanho dela mais um: banco.size + 1. O novo registro é um map montado com mapOf, juntando o id novo e os campos de quem chegou."},
            {"type": "code", "value": 'val id = banco.size + 1\nreturn mapOf("id" to id, "nome" to dados["nome"])'},
        ],
        hints: ["banco.size devolve quantos registros já existem.", "Monte o retorno com mapOf, juntando o id novo com nome e email de dados."],
        description: "Salvar quem passou na validação e devolver o registro criado com o id certo.",
        points: 3,
        entryPoint: "cadastrarNoBanco",
        criteria: [
            "Banco vazio: o primeiro registro recebe id 1.",
            "Banco com 2 registros: o novo recebe id 3.",
            "O registro criado preserva nome e e-mail de quem chegou.",
            "Os ids são sempre sequenciais, sem pular.",
            "O banco recebido não é alterado: a função devolve o novo registro.",
        ],
        tests: [
            { name: "banco_vazio_comeca_em_1", input: '[[], {"nome": "Ana", "email": "ana@x.com"}]', expectedOutput: '{"id": 1, "nome": "Ana", "email": "ana@x.com"}' },
            { name: "banco_com_dois_continua_em_3", input: '[[{"id": 1}, {"id": 2}], {"nome": "Bia", "email": "bia@x.com"}]', expectedOutput: '{"id": 3, "nome": "Bia", "email": "bia@x.com"}' },
            { name: "preserva_nome_e_email", input: '[[{"id": 1}], {"nome": "Caio", "email": "caio@x.com"}]', expectedOutput: '{"id": 2, "nome": "Caio", "email": "caio@x.com"}' },
            { name: "ids_sequenciais_sem_pular", input: '[[{"id": 1}, {"id": 2}, {"id": 3}], {"nome": "Duda", "email": "duda@x.com"}]', expectedOutput: '{"id": 4, "nome": "Duda", "email": "duda@x.com"}' },
            { name: "cinco_registros_proximo_e_seis", input: '[[1, 2, 3, 4, 5], {"nome": "Elis", "email": "elis@x.com"}]', expectedOutput: '{"id": 6, "nome": "Elis", "email": "elis@x.com"}' },
        ],
        starterCode: `fun cadastrarNoBanco(banco: List<Any?>, dados: Map<String, Any?>): Map<String, Any?> {
    // banco é a lista de registros já gravados; dados é a pessoa nova.
    // TODO: gerar o próximo id e devolver o registro criado
    return mapOf("id" to 1, "nome" to dados["nome"], "email" to dados["email"])
}`,
    },
    {
        position: 3,
        trackName: "E-mail",
        title: "Barrar e-mail repetido",
        guide: [
            {"type": "steps", "value": [
                "Arrume o email recebido: tire os espaços das pontas e passe tudo para minúsculo.",
                "Percorra os emails do banco, um por vez.",
                "Em cada um, arrume do mesmo jeito e compare com o que chegou.",
                "Achou um igual? Devolva true na hora. Chegou ao fim sem achar? Devolva false."
            ]},
            {"type": "text", "value": "ANA@x.com e ana@x.com precisam ser o mesmo e-mail. Essa conta se chama normalização: tirar os espaços das pontas com trim() e passar pra minúsculas com lowercase() antes de comparar."},
            {"type": "code", "value": '"  Ana@X.com ".trim().lowercase()   // "ana@x.com"'},
            {"type": "text", "value": "Para percorrer a lista, o laço for (cada in banco) passa um e-mail por vez. Um return dentro do laço encerra a função na hora."},
            {"type": "code", "value": "for (cada in banco) {\n    if (cada == alvo) return true\n}\nreturn false"},
        ],
        hints: ["Normalize o e-mail recebido E os do banco antes de comparar.", "Dentro do laço, comparar cada e-mail com o alvo; achou igual, return true. Depois do laço, return false."],
        description: "Se o e-mail já existe no banco, o cadastro não pode passar.",
        points: 3,
        entryPoint: "emailJaExiste",
        criteria: [
            "E-mail igual a um do banco: devolve true.",
            "Maiúsculas não enganam: ANA@x.com é ana@x.com.",
            "E-mail novo: devolve false.",
            "Espaços nas pontas não enganam.",
            "Banco vazio: devolve false.",
        ],
        tests: [
            { name: "email_igual_devolve_true", input: '[["ana@x.com"], "ana@x.com"]', expectedOutput: "true" },
            { name: "maiusculas_nao_enganam", input: '[["ana@x.com"], "ANA@X.COM"]', expectedOutput: "true" },
            { name: "email_novo_devolve_false", input: '[["ana@x.com"], "bia@x.com"]', expectedOutput: "false" },
            { name: "espacos_nas_pontas_nao_enganam", input: '[["ana@x.com"], "  ana@x.com  "]', expectedOutput: "true" },
            { name: "banco_vazio_devolve_false", input: '[[], "ana@x.com"]', expectedOutput: "false" },
        ],
        starterCode: `fun emailJaExiste(banco: List<String>, email: String): Boolean {
    // banco é uma lista de e-mails em texto.
    // TODO: comparar normalizando os dois lados
    return false
}`,
    },
    {
        position: 4,
        trackName: "Hash",
        title: "Proteger a senha com hash",
        guide: [
            {"type": "steps", "value": [
                "Monte o texto que será embaralhado: o salt, depois dois pontos, depois a senha.",
                "Comece a conta com h valendo 5381.",
                "Percorra o texto caractere por caractere: a cada um, h vira (h * 33 + código do caractere) % 1000003.",
                "Devolva o h do fim. Para conferir: a senha \"segredo123\" com o salt \"abc\" dá 141879."
            ]},
            {"type": "text", "value": "Hash é embaralhar a senha num número que não dá pra voltar atrás. O time já escolheu o algoritmo, o djb2: começa em 5381 e, a cada caractere do texto \"salt:senha\", vira (h * 33 + código do caractere) % 1000003. Em Kotlin o código de um caractere é c.code, e o laço for (c in texto) passa caractere a caractere. Juntar os pedaços do texto é com template string: \"$salt:$senha\"."},
            {"type": "lesson", "trail": "Protocolos da Web", "module": 2, "lesson": 5, "note": "HTTPS protege a senha no caminho; o hash a protege no descanso. A aula do TLS explica a primeira metade."},
            {"type": "code", "value": "var h = 5381\nfor (c in \"abc:segredo\") {\n    h = (h * 33 + c.code) % 1000003\n}"},
        ],
        hints: ["Monte o texto na ordem combinada: salt + \":\" + senha, seja com template string ou com +.", "O % 1000003 acontece a cada passo do laço, não só no final. h muda a cada passo, então é var, não val."],
        description: "Guardar a senha protegida: nunca em texto puro, sempre com salt.",
        points: 5,
        entryPoint: "hashSenha",
        criteria: [
            "O algoritmo é o combinado com o time: djb2 sobre \"salt:senha\".",
            "Começa em 5381; a cada caractere vira (h * 33 + código) % 1000003.",
            "Mesma senha e salt produzem sempre o mesmo número.",
            "Senha diferente muda o número.",
            "Salt diferente muda o número.",
        ],
        tests: [
            { name: "exemplo_do_enunciado", input: '["segredo123", "abc"]', expectedOutput: "141879" },
            { name: "mesma_entrada_mesmo_numero", input: '["segredo123", "abc"]', expectedOutput: "141879" },
            { name: "senha_diferente_numero_diferente", input: '["outra", "abc"]', expectedOutput: "914694" },
            { name: "salt_diferente_numero_diferente", input: '["segredo123", "xyz"]', expectedOutput: "702399" },
            { name: "maiuscula_muda_o_numero", input: '["Segredo123", "abc"]', expectedOutput: "768521" },
        ],
        starterCode: `fun hashSenha(senha: String, salt: String): Int {
    // Contrato do time: djb2 sobre o texto "salt:senha".
    // Começa em 5381; a cada caractere, h = (h * 33 + código) % 1000003.
    // Exemplo: hashSenha("segredo123", "abc") vale 141879.
    // TODO: implementar o hash
    return 0
}`,
    },
    {
        position: 5,
        trackName: "Login",
        title: "Endpoint de login",
        guide: [
            {"type": "steps", "value": [
                "Arrume o email recebido, sem espaços nas pontas e em minúsculo.",
                "Percorra os registros do banco até achar um com esse email (também arrumado).",
                "Achou? Calcule o hash da senha tentada com o salt \"padrao\" (a função hashSenha da task anterior) e compare com o hash gravado.",
                "Hash igual: devolva 200 com a sessão. Usuário não achado ou hash diferente: devolva o mesmo 401 de credenciais."
            ]},
            {"type": "text", "value": "Login é achar o usuário e conferir a senha. Cada item do banco é um registro com email e hash. O hash chega como Int (número inteiro do JSON), então compara direto com o que hashSenha devolve. E-mail maiúsculo entra normal: normalize antes de comparar, como na task do e-mail repetido."},
            {"type": "lesson", "trail": "Protocolos da Web", "module": 2, "lesson": 3, "note": "HTTP não tem memória: cada requisição se autentica sozinha, o estado stateless que a aula explica."},
            {"type": "code", "value": 'val emailDoUsuario = usuario["email"] as? String ?: ""\nval hash = usuario["hash"] as? Int ?: -1'},
        ],
        hints: ["Percorra o banco com for (usuario in banco), tire email e hash de cada registro e compare o e-mail normalizado.", "Achou o e-mail: confere o hash e já devolve (200 ou 401). Usuário não achado ou hash diferente dão o MESMO 401, de propósito, pra não entregar quais e-mails existem."],
        description: "Autenticar quem já tem conta e devolver a sessão.",
        points: 5,
        entryPoint: "login",
        criteria: [
            "E-mail e senha certos: responde 200 com sessao ok.",
            "Senha errada: responde 401 com erro credenciais.",
            "Usuário não achado: responde 401 igual, sem entregar quem existe.",
            "E-mail maiúsculo entra normal.",
            "Hash gravado diferente: 401.",
        ],
        tests: [
            { name: "credenciais_certas_devolvem_sessao", input: '[[{"email": "ana@x.com", "hash": 792505}], "ana@x.com", "segredo123"]', expectedOutput: '{"status": 200, "sessao": "ok"}' },
            { name: "senha_errada_devolve_401", input: '[[{"email": "ana@x.com", "hash": 792505}], "ana@x.com", "errada"]', expectedOutput: '{"status": 401, "erro": "credenciais"}' },
            { name: "usuario_nao_achado_devolve_401", input: '[[{"email": "ana@x.com", "hash": 792505}], "bia@x.com", "segredo123"]', expectedOutput: '{"status": 401, "erro": "credenciais"}' },
            { name: "email_maiusculo_entra_normal", input: '[[{"email": "ana@x.com", "hash": 792505}], "ANA@X.COM", "segredo123"]', expectedOutput: '{"status": 200, "sessao": "ok"}' },
            { name: "hash_gravado_diferente_devolve_401", input: '[[{"email": "ana@x.com", "hash": 1}], "ana@x.com", "segredo123"]', expectedOutput: '{"status": 401, "erro": "credenciais"}' },
        ],
        starterCode: `fun login(banco: List<Map<String, Any?>>, email: String, senha: String): Map<String, Any?> {
    // Ache o usuário pelo e-mail normalizado e confira o hash com salt "padrao".
    // TODO: autenticar e devolver 200 com sessao ou 401 com credenciais
    return mapOf("status" to 401, "erro" to "credenciais")
}`,
    },
    {
        position: 6,
        trackName: "Normalizar",
        title: "Normalizar o e-mail",
        guide: [
            {"type": "steps", "value": [
                "Tire os espaços das pontas do email.",
                "Passe o resultado tudo para minúsculo.",
                "Devolva o email arrumado. Espaço no meio, se existir, fica como está."
            ]},
            {"type": "text", "value": "ANA@x.com e ana@x.com são a mesma pessoa, e o banco precisa concordar. A conta de arrumação se chama normalização: tirar os espaços das pontas com trim() e passar pra minúsculas com lowercase(). Essa task vira peça de todas as outras: login, e-mail repetido e relatório dependem dela."},
            {"type": "code", "value": '"  Ana@X.COM ".trim().lowercase()   // "ana@x.com"'},
        ],
        hints: ["Duas chamadas encadeadas resolvem: email.trim().lowercase().", "Espaço no meio do e-mail não é das pontas: fica como está."],
        description: "Uma função só de arrumação: e-mail sempre minúsculo e sem espaços nas pontas.",
        points: 3,
        entryPoint: "normalizarEmail",
        criteria: [
            "Espaços das pontas são removidos.",
            "Tudo vira minúsculo.",
            "E-mail já limpo continua igual.",
            "Espaço no meio é preservado.",
            "Só espaços devolvem string vazia.",
        ],
        tests: [
            { name: "espacos_e_maiusculas", input: '["  Ana@X.COM "]', expectedOutput: '"ana@x.com"' },
            { name: "ja_limpo_continua_igual", input: '["ana@x.com"]', expectedOutput: '"ana@x.com"' },
            { name: "tudo_maiusculo", input: '["ANA@X.COM"]', expectedOutput: '"ana@x.com"' },
            { name: "espaco_sozinho_no_meio_preserva", input: '["ana da silva@x.com"]', expectedOutput: '"ana da silva@x.com"' },
            { name: "email_vazio_devolve_vazio", input: '["   "]', expectedOutput: '""' },
        ],
        starterCode: `fun normalizarEmail(email: String): String {
    // Arrumação de entrada: sem espaços nas pontas, tudo minúsculo.
    // TODO: normalizar e devolver
    return email
}`,
    },
    {
        position: 7,
        trackName: "Força",
        title: "Senha forte de verdade",
        guide: [
            {"type": "steps", "value": [
                "Primeiro o tamanho: com menos de 8 caracteres, já devolve false.",
                "Percorra a senha e veja se aparece pelo menos uma letra.",
                "Veja também se aparece pelo menos um dígito.",
                "Só devolva true se a senha tem as duas coisas: letra e dígito."
            ]},
            {"type": "text", "value": "Tamanho sozinho não faz força: senha123passou é comprida e fraca. A regra do time: pelo menos 8 caracteres, com pelo menos uma letra E um dígito. Um laço com dois flags responde: encontrou letra? encontrou dígito? Em Kotlin, c.isLetter() e c.isDigit() classificam cada caractere, e uma flag é um var Boolean, porque muda durante o laço."},
            {"type": "code", "value": "var temLetra = false\nvar temDigito = false\nfor (c in senha) {\n    if (c.isLetter()) temLetra = true\n    if (c.isDigit()) temDigito = true\n}"},
            {"type": "check", "ask": "Por que exigir letra E dígito, se a senha já tem 8 caracteres?", "options": ["Porque senhas longas são sempre seguras", "Porque ataques de dicionário testam palavras, e números puros são datas e sequências fáceis", "Porque o banco só aceita senhas mistas"], "answer": 1, "why": "Comprimento complica força bruta, mas dicionários de senhas vazadas são palavras e variações; misturar classes escapa das listas prontas."},
        ],
        hints: ["Primeiro o tamanho: if (senha.length < 8) return false.", "Dois flags que só ligam, nunca desligam; no fim, devolva temLetra && temDigito."],
        description: "A regra de força que o cadastro passou a cobrar: tamanho, letra e dígito.",
        points: 5,
        entryPoint: "senhaForte",
        criteria: [
            "Pelo menos 8 caracteres.",
            "Pelo menos uma letra.",
            "Pelo menos um dígito.",
            "Só letras ou só dígitos não passam.",
            "Resposta é true ou false.",
        ],
        tests: [
            { name: "letras_e_numeros_passam", input: '["segredo123"]', expectedOutput: "true" },
            { name: "so_numeros_nao_passa", input: '["12345678"]', expectedOutput: "false" },
            { name: "so_letras_nao_passa", input: '["senhasenha"]', expectedOutput: "false" },
            { name: "curta_nao_passa", input: '["Ab1c"]', expectedOutput: "false" },
            { name: "com_espaco_contanto_que_tenha_os_dois", input: '["senha 123"]', expectedOutput: "true" },
        ],
        starterCode: `fun senhaForte(senha: String): Boolean {
    // Regra do time: 8 ou mais caracteres, com letra E dígito.
    // TODO: devolver true ou false
    return true
}`,
    },
    {
        position: 8,
        trackName: "Username",
        title: "Username disponível",
        guide: [
            {"type": "steps", "value": [
                "Arrume o username recebido: sem espaços nas pontas e em minúsculo.",
                "Percorra os registros do banco e tire o username de cada um.",
                "Algum username (arrumado do mesmo jeito) é igual ao recebido? Devolva false: já está em uso.",
                "Se ninguém usa, devolva true."
            ]},
            {"type": "text", "value": "Username é identidade pública, e identidade pública é case-insensitive: Ana e ana brigam pelo mesmo lugar. A consulta normaliza os dois lados antes de comparar, como a task do e-mail ensinou. De cada registro do banco, o username vem com registro[\"username\"] as? String ?: \"\"."},
            {"type": "lesson", "trail": "Protocolos da Web", "module": 3, "lesson": 1, "note": "Consultar disponibilidade sem criar nada é um GET: leitura que não muda o servidor, o método dessa aula."},
        ],
        hints: ["Normalize o username recebido E os do banco antes de comparar.", "Percorra com for (registro in banco) e devolva false assim que um username bater; no fim, true."],
        description: "Consultar se um username está livre no banco, sem se importar com maiúsculas.",
        points: 3,
        entryPoint: "usernameDisponivel",
        criteria: [
            "Username igual a um do banco devolve false.",
            "Maiúsculas não enganam: Ana é ana.",
            "Espaços nas pontas não enganam.",
            "Banco vazio: qualquer username está disponível.",
            "Username novo devolve true.",
        ],
        tests: [
            { name: "banco_vazio_disponivel", input: '[[], "ana"]', expectedOutput: "true" },
            { name: "igual_indisponivel", input: '[[{"username": "ana"}], "ana"]', expectedOutput: "false" },
            { name: "maiuscula_nao_engana", input: '[[{"username": "Ana"}], "ana"]', expectedOutput: "false" },
            { name: "espaco_nao_engana", input: '[[{"username": "ana"}], "  ana "]', expectedOutput: "false" },
            { name: "outro_username_disponivel", input: '[[{"username": "ana"}], "bia"]', expectedOutput: "true" },
        ],
        starterCode: `fun usernameDisponivel(banco: List<Map<String, Any?>>, username: String): Boolean {
    // banco é uma lista de registros com "username".
    // TODO: devolver true se ninguém usa esse username
    return true
}`,
    },
    {
        position: 9,
        trackName: "Troca",
        title: "Trocar a senha",
        guide: [
            {"type": "steps", "value": [
                "Calcule o hash da senha antiga com o salt \"padrao\" e compare com o hash gravado no usuário.",
                "Antiga errada? Devolva 401 com o erro \"senha_antiga\" e pare aí.",
                "Antiga certa: confira se a senha nova é forte com a função senhaForte, que você já fez.",
                "Nova fraca? Devolva 422 com o erro \"senha\".",
                "Tudo certo: devolva 200 com o hash da senha nova, calculado com o salt \"padrao\"."
            ]},
            {"type": "text", "value": "Trocar senha tem regra de segurança: pedir a antiga. O fluxo confere o hash da senha antiga com o hash gravado (djb2 com salt padrao, o contrato da task 4); só com a antiga certa a nova é aceita, e ela precisa ser forte. Três respostas: 401 com senha_antiga, 422 com senha, ou 200 com o hash novo."},
            {"type": "lesson", "trail": "Protocolos da Web", "module": 3, "lesson": 3, "note": "Trocar um campo do recurso é atualização parcial: o PATCH dessa aula, em contraste com o PUT que troca tudo."},
            {"type": "code", "value": '// conferindo a antiga:\n// usuario["hash"] != hashSenha(antiga, "padrao") -> 401'},
        ],
        hints: ["O hash gravado já chega como Int: compare direto com hashSenha(antiga, \"padrao\").", "Valide na ordem: antiga primeiro (401), depois a força da nova com senhaForte (422), por fim 200 com hashSenha(nova, \"padrao\")."],
        description: "Autenticar a antiga, exigir força na nova e devolver o hash que será gravado.",
        points: 5,
        entryPoint: "trocarSenha",
        criteria: [
            "Antiga certa e nova forte: 200 com o hash novo.",
            "Antiga errada: 401 com erro senha_antiga.",
            "Nova fraca: 422 com erro senha, mesmo com a antiga certa.",
            "O hash devolvido usa o salt padrao.",
            "Antiga e nova iguais são aceitas: 200 com o mesmo hash.",
        ],
        tests: [
            { name: "antiga_certa_troca", input: '[{"hash": 792505}, "segredo123", "novasenha1"]', expectedOutput: '{"status": 200, "hash": 885701}' },
            { name: "antiga_errada_401", input: '[{"hash": 792505}, "errada", "novasenha1"]', expectedOutput: '{"status": 401, "erro": "senha_antiga"}' },
            { name: "nova_fraca_422", input: '[{"hash": 792505}, "segredo123", "curta1"]', expectedOutput: '{"status": 422, "erro": "senha"}' },
            { name: "nova_sem_numero_422", input: '[{"hash": 792505}, "segredo123", "senhaforte"]', expectedOutput: '{"status": 422, "erro": "senha"}' },
            { name: "antiga_certa_nova_igual_troca", input: '[{"hash": 792505}, "segredo123", "segredo123"]', expectedOutput: '{"status": 200, "hash": 792505}' },
        ],
        starterCode: `fun trocarSenha(usuario: Map<String, Any?>, antiga: String, nova: String): Map<String, Any?> {
    // usuario traz o hash gravado; confira a antiga com djb2 e salt "padrao".
    // 401 senha_antiga, 422 senha fraca, 200 com o hash novo.
    // TODO: implementar a troca
    return mapOf("status" to 200, "hash" to 0)
}`,
    },
    {
        position: 10,
        trackName: "Relatório",
        title: "Fechar o relatório do banco",
        guide: [
            {"type": "steps", "value": [
                "Comece com um map vazio de domínios e percorra o banco.",
                "De cada registro, arrume o email e corte o que vem depois do arroba: esse é o domínio.",
                "Some 1 na contagem desse domínio, começando de 0 na primeira vez que ele aparece.",
                "Devolva o total de registros e o conjunto de domínios com suas contagens."
            ]},
            {"type": "text", "value": "O produto fecha com um relatório: quantas contas existem e como se espalham por domínio de e-mail. Percorra o banco, normalize cada e-mail e corte o que vem depois do último arroba com substringAfterLast('@'). A contagem por domínio vai num linkedMapOf<String, Int>(), que é um map que aceita mudanças e guarda a ordem de entrada."},
            {"type": "lesson", "trail": "Protocolos da Web", "module": 3, "lesson": 1, "note": "Relatório é leitura: o GET da aula, que devolve estado sem mudar nada."},
            {"type": "code", "value": 'val dominio = email.substringAfterLast(\'@\')\ndominios[dominio] = (dominios[dominio] ?: 0) + 1'},
        ],
        hints: ["Total é banco.size; domínio é o que vem depois do último arroba.", "O ?: devolve 0 na primeira vez que o domínio aparece. No fim, devolva mapOf(\"total\" to banco.size, \"dominios\" to dominios)."],
        description: "O relatório final: total de contas e contagem por domínio de e-mail.",
        points: 5,
        entryPoint: "resumoBanco",
        criteria: [
            "Total é a contagem de registros do banco.",
            "Cada domínio aparece com a sua contagem.",
            "E-mails em maiúsculo contam para o domínio minúsculo.",
            "A ordem dos domínios segue a primeira aparição.",
            "Banco vazio: total 0 e dicionário vazio.",
        ],
        tests: [
            { name: "dois_dominios", input: '[[{"email": "ana@x.com"}, {"email": "bia@y.com"}, {"email": "caio@x.com"}]]', expectedOutput: '{"total": 3, "dominios": {"x.com": 2, "y.com": 1}}' },
            { name: "maiusculas_juntam_dominio", input: '[[{"email": "Ana@X.com"}, {"email": "caio@x.com"}]]', expectedOutput: '{"total": 2, "dominios": {"x.com": 2}}' },
            { name: "banco_vazio", input: "[[]]", expectedOutput: '{"total": 0, "dominios": {}}' },
            { name: "um_so", input: '[[{"email": "ana@x.com"}]]', expectedOutput: '{"total": 1, "dominios": {"x.com": 1}}' },
            { name: "tres_do_mesmo", input: '[[{"email": "a@x.com"}, {"email": "b@x.com"}, {"email": "c@x.com"}]]', expectedOutput: '{"total": 3, "dominios": {"x.com": 3}}' },
        ],
        starterCode: `fun resumoBanco(banco: List<Map<String, Any?>>): Map<String, Any?> {
    // Relatório final: total de contas e contagem por domínio.
    // TODO: contar contas e domínios
    return mapOf("total" to 0, "dominios" to emptyMap<String, Int>())
}`,
    },
];

async function seed() {
    const [existing] = await db.select().from(sprints).where(eq(sprints.slug, SLUG));
    const endsAt = new Date(Date.now() + END_MS);
    let sprintId: string;
    if (!existing) {
        const [created] = await db
            .insert(sprints)
            .values({ recommendedTrail: "Protocolos da Web", slug: SLUG, product: PRODUCT, summary: SUMMARY, area: AREA, language: "kotlin", endsAt, position: 1, published: true })
            .returning();
        sprintId = created.id;
        console.log(`Sprint criada: ${created.product} (Kotlin)`);
    } else {
        sprintId = existing.id;
        await db
            .update(sprints)
            .set({ recommendedTrail: "Protocolos da Web", product: PRODUCT, summary: SUMMARY, area: AREA, language: "kotlin", endsAt, published: true })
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
                .values({ sprintId, tag: "KOTLIN · V1", language: "kotlin", kind: "function", ...taskFields })
                .returning();
            taskId = created.id;
        } else {
            taskId = row.id;
            await db
                .update(sprintTasks)
                .set({ ...taskFields, tag: "KOTLIN · V1", language: "kotlin", kind: "function" })
                .where(eq(sprintTasks.id, taskId));
        }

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
    console.log(`Seed concluído: ${TASKS.length} tasks Kotlin com testes reais.`);
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error("Falha no seed da sprint:", e);
        process.exit(1);
    });
