// Seed of the sprint game's on-ramp: "Aquecimento em Python" (Python, V1).
// Chapter zero of the SLM saga: text, dictionaries, sets, pairs and indexes
// by hand, for the student arriving at the ML projects with zero Python.
//
// Run in prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-sprint-python-aquecimento.ts
import { db } from "../db.ts";
import { sprints, sprintTaskTests, sprintTasks } from "../schema.ts";
import { eq, and } from "drizzle-orm";

const SLUG = "python-aquecimento";
const PRODUCT = "Aquecimento em Python";
const SUMMARY =
    "O capítulo zero da saga da SLM: texto, dicionários e pares vizinhos na mão, pra quem está começando.";
const AREA = "ml";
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
        trackName: "Dicionários",
        title: "Contar letras",
        guide: [{"type": "steps", "value": ["Comece com um dicionário vazio.", "Percorra o texto, uma letra por vez.", "Para cada letra, some 1 na contagem dela. Se ela ainda não está no dicionário, comece do 0.", "Devolva o dicionário. Texto vazio devolve dicionário vazio."]}, {"type": "text", "value": "Todo modelo de texto começa contando. O dicionário é a estrutura pra isso: uma chave (a letra) aponta pra um valor (quantas vezes apareceu). Comece com um dicionário vazio e, pra cada letra, some 1 no que já existia, começando do zero com .get(chave, 0)."}, {"type": "lesson", "trail": "Python", "module": 4, "lesson": 3, "note": "Dicionários guardam pares chave-valor; a aula mostra os métodos que esta task usa."}, {"type": "code", "value": "contagem = {}\ncontagem.get(\"a\", 0)   # 0 se \"a\" ainda nao existe"}],
        hints: ["Pra cada letra do texto: contagem[letra] = contagem.get(letra, 0) + 1.", "A ordem das chaves segue a ordem em que cada letra apareceu pela primeira vez."],
        description: "Contar quantas vezes cada letra apareceu num texto.",
        points: 3,
        entryPoint: "contar_letras",
        criteria: [
            "A resposta é um dicionário letra por contagem.",
            "Letras repetidas acumulam a contagem.",
            "Maiúscula e minúscula são letras diferentes.",
            "Espaço e pontuação contam como letra qualquer.",
            "Texto vazio devolve dicionário vazio.",
        ],
        tests: [
            { name: "banana_conta_cada_letra", input: '["banana"]', expectedOutput: '{"b": 1, "a": 3, "n": 2}' },
            { name: "texto_vazio_devolve_vazio", input: '[""]', expectedOutput: "{}" },
            { name: "maiuscula_e_diferente", input: '["Aa"]', expectedOutput: '{"A": 1, "a": 1}' },
            { name: "letra_repetida_acumula", input: '["aaa"]', expectedOutput: '{"a": 3}' },
            { name: "espaco_tambem_e_letra", input: '["abc abc"]', expectedOutput: '{"a": 2, "b": 2, "c": 2, " ": 1}' },
        ],
        starterCode: `def contar_letras(texto):
    # contar_letras("banana") devolve {"b": 1, "a": 3, "n": 2}.
    # TODO: contar cada letra com um dicionario
    return {}`,
    },
    {
        position: 2,
        trackName: "Conjuntos",
        title: "Palavras únicas",
        guide: [{"type": "steps", "value": ["Quebre a frase em palavras, nos espaços.", "Tire as repetições.", "Ordene em ordem alfabética e devolva como lista."]}, {"type": "text", "value": "O vocabulário de um texto é a lista de palavras sem repetição e em ordem. Três peças resolvem: .split() quebra a frase nas palavras, set() remove as repetições e sorted() ordena o resultado."}, {"type": "lesson", "trail": "Python", "module": 4, "lesson": 4, "note": "Conjuntos guardam valores únicos; a aula mostra por que tirar repetição é a especialidade deles."}, {"type": "code", "value": "\"o rato\".split()   # [\"o\", \"rato\"]\nset([\"a\", \"a\", \"b\"])   # {\"a\", \"b\"}"}],
        hints: ["split() sem argumentos quebra por espaços e ignora espaços extras.", "Envolver em ordem certa: primeiro split, depois set, por fim sorted."],
        description: "A lista de palavras de uma frase, sem repetição e em ordem.",
        points: 3,
        entryPoint: "palavras_unicas",
        criteria: [
            "A frase é quebrada em palavras pelos espaços.",
            "Palavras repetidas aparecem uma vez só.",
            "A lista sai em ordem alfabética.",
            "Maiúscula e minúscula são palavras diferentes.",
            "Frase vazia devolve lista vazia.",
        ],
        tests: [
            { name: "palavras_em_ordem", input: '["o rato roeu"]', expectedOutput: '["o", "rato", "roeu"]' },
            { name: "repetidas_aparecem_uma_vez", input: '["a a a"]', expectedOutput: '["a"]' },
            { name: "frase_vazia_devolve_vazio", input: '[""]', expectedOutput: "[]" },
            { name: "ordem_alfabetica_independe_da_fala", input: '["b a b"]', expectedOutput: '["a", "b"]' },
            { name: "maiuscula_e_diferente", input: '["oi Oi"]', expectedOutput: '["Oi", "oi"]' },
        ],
        starterCode: `def palavras_unicas(frase):
    # palavras_unicas("b a b") devolve ["a", "b"].
    # TODO: quebrar, tirar repeticoes e ordenar
    return []`,
    },
    {
        position: 3,
        trackName: "Pares",
        title: "Pares vizinhos",
        guide: [{"type": "steps", "value": ["Pense nos vizinhos: cada token forma um par com o próximo.", "Percorra a lista duas vezes ao mesmo tempo: uma a partir do primeiro token, outra a partir do segundo.", "Cada passo entrega um par; monte uma lista de dois itens com ele.", "Devolva a lista de pares. Com menos de dois tokens, ela sai vazia."]}, {"type": "text", "value": "O modelo de bigramas vive de pares vizinhos: cada token e o que veio logo depois. Em Python, zip(lista, lista[1:]) percorre esses pares sem laço manual: ele anda pelas duas listas ao mesmo tempo e para quando a menor acaba."}, {"type": "lesson", "trail": "Python", "module": 4, "lesson": 1, "note": "tokens[1:] é uma fatia da lista; a aula mostra como fatiar sem copiar laço."}, {"type": "code", "value": "list(zip([\"a\", \"b\", \"a\"], [\"b\", \"a\"]))\n# [(\"a\", \"b\"), (\"b\", \"a\")]"}],
        hints: ["zip para na menor lista: com tokens[1:], sobram exatamente os pares vizinhos.", "Cada par vira uma lista de dois na resposta: [a, b]."],
        description: "A lista de pares vizinhos de uma sequência de tokens.",
        points: 3,
        entryPoint: "pares_vizinhos",
        criteria: [
            "Cada token forma um par com o próximo.",
            "A lista de pares vem na ordem original.",
            "Lista com um token devolve lista vazia.",
            "Lista vazia devolve lista vazia.",
            "N tokens devolvem N menos 1 pares.",
        ],
        tests: [
            { name: "tres_tokens_dois_pares", input: '[["a", "b", "a"]]', expectedOutput: '[["a", "b"], ["b", "a"]]' },
            { name: "um_token_sem_par", input: '[["x"]]', expectedOutput: "[]" },
            { name: "lista_vazia_devolve_vazio", input: "[[]]", expectedOutput: "[]" },
            { name: "dois_tokens_um_par", input: '[["a", "b"]]', expectedOutput: '[["a", "b"]]' },
            { name: "quatro_tokens_tres_pares", input: '[["a", "b", "c", "d"]]', expectedOutput: '[["a", "b"], ["b", "c"], ["c", "d"]]' },
        ],
        starterCode: `def pares_vizinhos(tokens):
    # pares_vizinhos(["a", "b", "a"]) devolve [["a", "b"], ["b", "a"]].
    # TODO: andar pelos pares vizinhos com zip
    return []`,
    },
    {
        position: 4,
        trackName: "Filtros",
        title: "Só as vogais",
        guide: [{"type": "steps", "value": ["Percorra o texto, um caractere por vez.", "Guarde só os que são vogais, inclusive as maiúsculas.", "Devolva a lista na ordem em que aparecem no texto."]}, {"type": "text", "value": "Filtrar é escolher o que fica. A comprehension é a forma pythônica: uma linha que percorre a coleção e monta a lista nova com o que passar no teste. Aqui o teste é o caractere estar entre as vogais."}, {"type": "lesson", "trail": "Python", "module": 3, "lesson": 5, "note": "List comprehensions são a forma pythônica de filtrar e transformar; a aula mostra o antes e o depois."}, {"type": "code", "value": "[c for c in \"banana\" if c in \"aeiou\"]\n# [\"a\", \"a\", \"a\"]"}],
        hints: ["A estrutura é [item for item in colecao if condicao].", "Maiúsculas também são vogais: inclua AEIOU na comparação."],
        description: "A lista só com as vogais do texto, na ordem em que aparecem.",
        points: 3,
        entryPoint: "manter_vogais",
        criteria: [
            "Só vogais aparecem na resposta.",
            "A ordem das vogais é a do texto original.",
            "Vogais maiúsculas também contam.",
            "Texto sem vogais devolve lista vazia.",
            "Texto vazio devolve lista vazia.",
        ],
        tests: [
            { name: "sobra_as_vogais_de_banana", input: '["banana"]', expectedOutput: '["a", "a", "a"]' },
            { name: "sem_vogais_devolve_vazio", input: '["xyz"]', expectedOutput: "[]" },
            { name: "maiusculas_tambem_contam", input: '["Ai de mim"]', expectedOutput: '["A", "i", "e", "i"]' },
            { name: "texto_vazio_devolve_vazio", input: '[""]', expectedOutput: "[]" },
            { name: "uma_vogal_sozinha", input: '["Python"]', expectedOutput: '["o"]' },
        ],
        starterCode: `def manter_vogais(texto):
    # manter_vogais("banana") devolve ["a", "a", "a"].
    # TODO: filtrar so as vogais com uma comprehension
    return []`,
    },
    {
        position: 5,
        trackName: "Índices",
        title: "Onde cada token apareceu",
        guide: [{"type": "steps", "value": ["Percorra a lista de tokens sabendo a posição de cada um.", "Para cada token, guarde a posição atual na lista de posições dele.", "Se o token aparece pela primeira vez, crie a lista dele antes de guardar.", "Devolva o dicionário: cada token com a lista de posições onde apareceu."]}, {"type": "text", "value": "O fecho do aquecimento: um índice que diz onde cada token apareceu. O dicionário volta, mas o valor agora é uma lista: a chave aponta pra todas as posições. enumerate(tokens) entrega posição e token juntos, e .setdefault(chave, []) cria a lista na primeira vez que a chave aparece."}, {"type": "lesson", "trail": "Python", "module": 4, "lesson": 5, "note": "Escolher a estrutura certa, como agrupar valores por chave, é a decisão que essa aula treina."}, {"type": "code", "value": "for i, tok in enumerate([\"a\", \"b\"]):\n    ...   # i=0 tok=\"a\"; i=1 tok=\"b\""}],
        hints: ["Pra cada posição e token: indice.setdefault(tok, []).append(i).", "As posições de cada token ficam em ordem crescente, porque o laço anda pra frente."],
        description: "Um dicionário de token para a lista de posições onde apareceu.",
        points: 3,
        entryPoint: "posicoes",
        criteria: [
            "A resposta mapeia cada token às suas posições.",
            "As posições de cada token ficam em ordem crescente.",
            "Tokens repetidos guardam todas as posições.",
            "A contagem é de todas as aparições, não só da primeira.",
            "Lista vazia devolve dicionário vazio.",
        ],
        tests: [
            { name: "repetidas_guardam_todas", input: '[["a", "b", "a"]]', expectedOutput: '{"a": [0, 2], "b": [1]}' },
            { name: "lista_vazia_devolve_vazio", input: "[[]]", expectedOutput: "{}" },
            { name: "um_token_lista_com_um_indice", input: '[["x"]]', expectedOutput: '{"x": [0]}' },
            { name: "ordem_dos_indices_cresce", input: '[["b", "a", "a"]]', expectedOutput: '{"b": [0], "a": [1, 2]}' },
            { name: "todas_iguais", input: '[["z", "z", "z"]]', expectedOutput: '{"z": [0, 1, 2]}' },
        ],
        starterCode: `def posicoes(tokens):
    # posicoes(["a", "b", "a"]) devolve {"a": [0, 2], "b": [1]}.
    # TODO: agrupar as posicoes de cada token
    return {}`,
    },
];

async function seed() {
    const [existing] = await db.select().from(sprints).where(eq(sprints.slug, SLUG));
    const endsAt = new Date(Date.now() + END_MS);
    let sprintId: string;
    if (!existing) {
        const [created] = await db
            .insert(sprints)
            .values({ slug: SLUG, product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", recommendedTrail: "Python", endsAt, position: 3, published: true })
            .returning();
        sprintId = created.id;
        console.log(`Sprint criada: ${created.product}`);
    } else {
        sprintId = existing.id;
        await db
            .update(sprints)
            .set({ product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", recommendedTrail: "Python", endsAt, published: true })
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
