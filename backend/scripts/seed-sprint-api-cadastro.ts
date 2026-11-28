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
type SeedTask = {
    position: number;
    trackName: string;
    title: string;
    description: string;
    points: number;
    entryPoint: string;
    starterCode: string;
    criteria: string[];
    guide: { type: "text" | "code"; value: string }[];
    hints: string[];
    tests: SeedTest[];
};

const TASKS: SeedTask[] = [
    {
        position: 1,
        trackName: "Cadastro",
        title: "Implementar endpoint de cadastro",
        guide: [{"type": "text", "value": "Antes de gravar qualquer coisa, um endpoint confere o que chegou: é a validação de entrada. Em Python, dados é um dicionário, e dá pra ler um campo sem risco com dados.get(\"nome\"), que devolve None quando o campo não existe."}, {"type": "code", "value": "def exemplo(dados):\n    if not dados.get(\"nome\"):\n        return {\"erro\": \"nome\"}\n    return {\"ok\": True}"}, {"type": "text", "value": "O contrato pede três retornos: 201 com o id quando tudo passa e 422 com o nome do campo que falhou. Valide na ordem: nome, e-mail, senha."}],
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
        guide: [{"type": "text", "value": "O banco chegou como lista de registros; o próximo id é só o tamanho dela mais um. O novo registro é um dicionário montado com o id novo e os campos de quem chegou."}, {"type": "code", "value": "registros = [{\"id\": 1}, {\"id\": 2}]\nproximo = len(registros) + 1   # 3"}],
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
        guide: [{"type": "text", "value": "ANA@x.com e ana@x.com precisam ser o mesmo e-mail. Essa conta se chama normalização: tirar os espaços das pontas com .strip() e passar pra minúsculas com .lower() antes de comparar."}, {"type": "code", "value": "\"  Ana@X.com \".strip().lower()   # \"ana@x.com\""}],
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
        guide: [{"type": "text", "value": "Hash é embaralhar a senha num número que não dá pra voltar atrás. O time já escolheu o algoritmo, o djb2: começa em 5381 e, a cada caractere do texto \"salt:senha\", vira (h * 33 + código do caractere) % 1000003. O código de um caractere é ord(c)."}, {"type": "code", "value": "h = 5381\nfor c in \"abc:segredo\":\n    h = (h * 33 + ord(c)) % 1000003"}],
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
        guide: [{"type": "text", "value": "Login é achar o usuário e conferir a senha. O banco traz o hash gravado; a senha tentada só confere se hash_senha(senha, \"padrao\") bater com ele. E-mail maiúsculo entra normal: normalize antes de comparar, como na task do e-mail repetido."}],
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
