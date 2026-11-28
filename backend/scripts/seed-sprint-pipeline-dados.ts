// Seed of the sprint game's data engineering project: "Pipeline de dados"
// (Python, v1). Real runner cases: function mode, JSON args in, JSON return.
// Idempotent: sprint by slug, tasks by (sprint, position), tests replaced.
//
// Run in prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-sprint-pipeline-dados.ts
import { db } from "../db.ts";
import { sprints, sprintTaskTests, sprintTasks } from "../schema.ts";
import { eq, and } from "drizzle-orm";

const SLUG = "pipeline-de-dados";
const PRODUCT = "Pipeline de dados";
const SUMMARY =
    "Do CSV cru ao relatório: cada task do pipeline constrói uma peça que a próxima reaproveita.";
const AREA = "data";
const END_MS = (3 * 24 + 6) * 3_600_000;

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
        trackName: "Parse",
        title: "Dividir uma linha de CSV",
        guide: [{"type": "text", "value": "CSV é texto separado por vírgulas. str.split(\",\") quebra a linha nos campos e .strip() tira os espaços das pontas de cada um. Só cuidado com um caso: linha vazia devolve lista vazia, e \"\".split(\",\") devolve [\"\"]."}, {"type": "code", "value": "\" a , b \".split(\",\")   # [\" a \", \" b \"]\n\" a \".strip()          # \"a\""}],
        hints: ["Uma lista comprehension limpa tudo de uma vez: [campo.strip() for campo in linha.split(\",\")].", "Antes de tudo, se a linha só tem espaços (linha.strip() == \"\"), devolva []."],
        description: "Ler uma linha de CSV e devolver os campos limpos, sem espaços sobrando.",
        points: 5,
        entryPoint: "dividir_linha",
        criteria: [
            "Campos separados por vírgula viram itens da lista.",
            "Espaços nas pontas de cada campo são removidos.",
            "Linha vazia devolve lista vazia.",
            "Um único campo devolve lista com um item.",
            "Campos vazios no meio (\",,\") são preservados como \"\".",
        ],
        tests: [
            {
                name: "campos_separados_por_virgula",
                input: '["a,b,c"]',
                expectedOutput: '["a", "b", "c"]',
            },
            {
                name: "espacos_nas_pontas_sao_removidos",
                input: '[" nome , idade ,cidade"]',
                expectedOutput: '["nome", "idade", "cidade"]',
            },
            {
                name: "linha_vazia_devolve_lista_vazia",
                input: '[""]',
                expectedOutput: "[]",
            },
            {
                name: "campo_unico_devolve_lista_de_um",
                input: '["  so_um  "]',
                expectedOutput: '["so_um"]',
            },
            {
                name: "campos_vazios_no_meio_sao_preservados",
                input: '["a,,c"]',
                expectedOutput: '["a", "", "c"]',
            },
        ],
        starterCode: `def dividir_linha(linha):
    # A PO pediu o parser mais simples possivel pra comecar: virgula separa.
    # TODO: limpar os espacos das pontas de cada campo
    return linha.split(",")`,
    },
    {
        position: 2,
        trackName: "Tipos",
        title: "Tipar os valores",
        guide: [{"type": "text", "value": "Números chegam como texto do CSV. int(\"31\") vira 31 e float(\"3.5\") vira 3.5, mas int(\"ana\") explode com ValueError: daí o try/except pra tentar int, depois float, e desistir por último."}, {"type": "code", "value": "try:\n    return int(valor)\nexcept ValueError:\n    pass"}],
        hints: ["String vazia vira None antes de qualquer tentativa.", "Se o valor já é int ou float, devolva como veio: isinstance(valor, (int, float))."],
        description: "Números chegam como texto; o pipeline precisa deles como números de verdade.",
        points: 3,
        entryPoint: "tipar",
        criteria: [
            "Inteiro em texto vira int (\"31\" vira 31).",
            "Decimal em texto vira float (\"3.5\" vira 3.5).",
            "String vazia vira None.",
            "Texto que não é número continua string.",
            "O valor já tipado não muda (31 continua 31).",
        ],
        tests: [
            { name: "inteiro_em_texto_vira_int", input: '["31"]', expectedOutput: "31" },
            { name: "decimal_em_texto_vira_float", input: '["3.5"]', expectedOutput: "3.5" },
            { name: "vazio_vira_none", input: '[""]', expectedOutput: "null" },
            { name: "texto_continua_texto", input: '["ana"]', expectedOutput: '"ana"' },
            { name: "valor_tipado_nao_muda", input: "[31]", expectedOutput: "31" },
        ],
        starterCode: `def tipar(valor):
    # Dica do time: tente int, depois float, e so entao desista.
    # TODO: devolver o valor com o tipo certo
    return valor`,
    },
    {
        position: 3,
        trackName: "Filtro",
        title: "Filtrar registros",
        guide: [{"type": "text", "value": "Filtrar é escolher quem fica. Uma lista comprehension com a condição certa resolve: [r for r in registros if condição]. Cada operador é uma condição: == pra eq, > pra gt, < pra lt e \"parte\" in texto pra contains."}, {"type": "code", "value": "[r for r in registros if r.get(\"idade\") > 25]        # gt\n[r for r in registros if \"ana\" in r.get(\"nome\", \"\")]  # contains"}],
        hints: ["Um if por operador, cada um devolvendo a lista certa, e no final return [] resolve o desconhecido.", "No contains, transforme os dois lados em texto com str() pra comparar sem surpresa."],
        description: "O relatório só mostra quem passa no filtro: igual, maior, menor ou contém.",
        points: 5,
        entryPoint: "filtrar",
        criteria: [
            "Operador \"eq\": campo igual ao valor.",
            "Operador \"gt\": campo maior que o valor.",
            "Operador \"lt\": campo menor que o valor.",
            "Operador \"contains\": campo contém o valor como texto.",
            "Operador desconhecido devolve lista vazia, sem erro.",
        ],
        tests: [
            {
                name: "eq_filtra_iguais",
                input: '[[{"nome": "ana", "idade": 31}, {"nome": "bia", "idade": 22}], "nome", "eq", "ana"]',
                expectedOutput: '[{"nome": "ana", "idade": 31}]',
            },
            {
                name: "gt_filtra_maiores",
                input: '[[{"idade": 31}, {"idade": 22}], "idade", "gt", 25]',
                expectedOutput: '[{"idade": 31}]',
            },
            {
                name: "lt_filtra_menores",
                input: '[[{"idade": 31}, {"idade": 22}], "idade", "lt", 25]',
                expectedOutput: '[{"idade": 22}]',
            },
            {
                name: "contains_filtra_por_texto",
                input: '[[{"nome": "mariana"}, {"nome": "pedro"}], "nome", "contains", "ana"]',
                expectedOutput: '[{"nome": "mariana"}]',
            },
            {
                name: "operador_desconhecido_devolve_vazio",
                input: '[[{"idade": 31}], "idade", "between", 5]',
                expectedOutput: "[]",
            },
        ],
        starterCode: `def filtrar(registros, coluna, operador, valor):
    # Contrato: eq, gt, lt e contains; operador estranho devolve [].
    # TODO: aplicar o filtro pedido
    return registros`,
    },
    {
        position: 4,
        trackName: "Agregação",
        title: "Agrupar e somar",
        guide: [{"type": "text", "value": "Agregação é um dicionário acumulando somas: a chave é o valor da coluna agrupada e o número vai somando. dict.get(chave, 0) devolve 0 quando a chave ainda não existe, que é o truque do acumulador."}, {"type": "code", "value": "totais = {}\ntotais[\"SP\"] = totais.get(\"SP\", 0) + 10   # 10\ntotais[\"SP\"] = totais.get(\"SP\", 0) + 7    # 17"}],
        hints: ["Um for r in registros: e duas linhas dentro: tire a chave e some o campo.", "A ordem dos grupos sai na ordem de chegada se você só atualizar, sem ordenar nada."],
        description: "Somar um valor por grupo: a agregação que fecha qualquer relatório.",
        points: 3,
        entryPoint: "agrupar_somar",
        criteria: [
            "Cada valor da chave vira uma chave do dicionário.",
            "A soma do campo pedido é a soma de todos do grupo.",
            "Lista vazia devolve dicionário vazio.",
            "Grupos de um registro só também aparecem.",
            "A ordem dos grupos segue a ordem de chegada.",
        ],
        tests: [
            {
                name: "soma_por_grupo",
                input: '[[{"uf": "SP", "valor": 10}, {"uf": "RJ", "valor": 5}, {"uf": "SP", "valor": 7}], "uf", "valor"]',
                expectedOutput: '{"SP": 17, "RJ": 5}',
            },
            {
                name: "grupo_de_um_tambem_aparece",
                input: '[[{"uf": "MG", "valor": 3}], "uf", "valor"]',
                expectedOutput: '{"MG": 3}',
            },
            {
                name: "lista_vazia_devolve_vazio",
                input: '[[], "uf", "valor"]',
                expectedOutput: "{}",
            },
            {
                name: "tres_grupos_em_ordem_de_chegada",
                input: '[[{"uf": "BA", "valor": 1}, {"uf": "SP", "valor": 2}, {"uf": "RJ", "valor": 3}], "uf", "valor"]',
                expectedOutput: '{"BA": 1, "SP": 2, "RJ": 3}',
            },
            {
                name: "valores_negativos_somam_normal",
                input: '[[{"uf": "SP", "valor": -10}, {"uf": "SP", "valor": 4}], "uf", "valor"]',
                expectedOutput: '{"SP": -6}',
            },
        ],
        starterCode: `def agrupar_somar(registros, chave, campo):
    # Exemplo: agrupar_somar(vendas, "uf", "valor") devolve {"SP": 17, ...}.
    # TODO: acumular a soma do campo por valor da chave
    return {}`,
    },
    {
        position: 5,
        trackName: "Relatório",
        title: "Fechar o relatório",
        guide: [{"type": "text", "value": "O relatório fecha com total e média. O total é len(registros). A média é a soma das idades dividida pelo total, com round(..., 1) pra deixar uma casa. Lista vazia tem média None e total 0: cuide da divisão por zero."}, {"type": "code", "value": "round((30 + 31) / 2, 1)   # 30.5"}],
        hints: ["sum(r[\"idade\"] for r in registros) soma a coluna.", "Resolva o caso da lista vazia ANTES de calcular a média."],
        description: "O produto final: total de registros e a média de idade, com uma casa.",
        points: 5,
        entryPoint: "resumo",
        criteria: [
            "Total é a quantidade de registros.",
            "Média de idade com UMA casa decimal (round).",
            "Lista vazia: total 0 e média None.",
            "Um registro só: média é a própria idade.",
            "Média fracionária arredonda pra cima quando empatar (round do Python).",
        ],
        tests: [
            {
                name: "total_e_media_de_tres",
                input: '[[{"idade": 30}, {"idade": 20}, {"idade": 40}]]',
                expectedOutput: '{"total": 3, "media_idade": 30.0}',
            },
            {
                name: "lista_vazia_total_zero_media_none",
                input: "[[]]",
                expectedOutput: '{"total": 0, "media_idade": null}',
            },
            {
                name: "um_registro_media_e_a_propriia_idade",
                input: '[[{"idade": 41}]]',
                expectedOutput: '{"total": 1, "media_idade": 41.0}',
            },
            {
                name: "media_fracionaria_uma_casa",
                input: '[[{"idade": 30}, {"idade": 31}]]',
                expectedOutput: '{"total": 2, "media_idade": 30.5}',
            },
            {
                name: "media_que_arredonda_para_cima",
                input: '[[{"idade": 30}, {"idade": 30}, {"idade": 31}]]',
                expectedOutput: '{"total": 3, "media_idade": 30.3}',
            },
        ],
        starterCode: `def resumo(registros):
    # O relatorio final do pipeline: quantos registros e a media de idade.
    # TODO: devolver {"total": n, "media_idade": media} com uma casa
    return {"total": 0, "media_idade": None}`,
    },
];

async function seed() {
    const [existing] = await db.select().from(sprints).where(eq(sprints.slug, SLUG));
    const endsAt = new Date(Date.now() + END_MS);
    let sprintId: string;
    if (!existing) {
        const [created] = await db
            .insert(sprints)
            .values({ recommendedTrail: "Dados para Produto", slug: SLUG, product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", endsAt, position: 2, published: true })
            .returning();
        sprintId = created.id;
        console.log(`Sprint criada: ${created.product}`);
    } else {
        sprintId = existing.id;
        await db
            .update(sprints)
            .set({ product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", recommendedTrail: "Dados para Produto", endsAt, published: true })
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
                .values({ sprintId, tag: "PYTHON · V1", language: "python", kind: "function", ...taskFields })
                .returning();
            taskId = created.id;
        } else {
            taskId = row.id;
            await db
                .update(sprintTasks)
                .set({ ...taskFields, tag: "PYTHON · V1", language: "python", kind: "function" })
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
    console.log(`Seed concluído: ${TASKS.length} tasks com testes reais.`);
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error("Falha no seed da sprint:", e);
        process.exit(1);
    });
