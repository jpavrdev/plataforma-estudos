// Seed of the sprint game's ML project: "SLM do zero" (Python, v1). A tiny
// language model built by hand: tokenization, vocabulary, bigram counts,
// Laplace-smoothed probability and seeded generation. Real runner cases.
//
// Run in prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-sprint-slm-do-zero.ts
import { db } from "../db.ts";
import { sprints, sprintTaskTests, sprintTasks } from "../schema.ts";
import { eq, and } from "drizzle-orm";

const SLUG = "slm-do-zero";
const PRODUCT = "SLM do zero";
const SUMMARY =
    "Uma language model pequenininha, construída à mão: tokenizar, contar, suavizar e gerar texto de verdade.";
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
        trackName: "Tokenizar",
        title: "Tokenizar o texto",
        guide: [{"type": "steps", "value": ["Cada caractere do texto vira um item da lista.", "Devolva a lista na mesma ordem. Espaço e pontuação contam como token.", "Texto vazio devolve lista vazia, sem caso especial."]}, {"type": "text", "value": "Todo modelo de linguagem começa quebrando o texto em tokens. O nosso é char-level: cada caractere é um token. Em Python, uma string é iterável: listar os caracteres é listar a string."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 2, "lesson": 1, "note": "O tokenizer do jogo é char-level; a aula mostra o que é um token e por onde todo modelo começa."}, {"type": "code", "value": "list(\"aba\")   # [\"a\", \"b\", \"a\"]"}],
        hints: ["list() em cima da string já devolve a lista de caracteres.", "Texto vazio devolve lista vazia: list(\"\") é []. Não precisa de caso especial."],
        description: "Todo modelo de linguagem começa quebrando o texto em tokens: aqui, caracteres.",
        points: 5,
        entryPoint: "tokenizar",
        criteria: [
            "Cada caractere vira um token, na ordem.",
            "Texto vazio devolve lista vazia.",
            "Pontuação é token como qualquer outro.",
            "Espaço é token como qualquer outro.",
            "Acentos contam como um caractere só (ç, á...).",
        ],
        tests: [
            { name: "cada_caractere_e_um_token", input: '["aba"]', expectedOutput: '["a", "b", "a"]' },
            { name: "texto_vazio_devolve_vazio", input: '[""]', expectedOutput: "[]" },
            { name: "pontuacao_e_token", input: '["oi!"]', expectedOutput: '["o", "i", "!"]' },
            { name: "espaco_e_token", input: '[" a "]', expectedOutput: '[" ", "a", " "]' },
            { name: "acento_conta_como_um", input: '["çá"]', expectedOutput: '["ç", "á"]' },
        ],
        starterCode: `def tokenizar(texto):
    # Nosso tokenizer e char-level: cada caractere da string e um token.
    # TODO: devolver a lista de tokens na ordem
    return [texto]`,
    },
    {
        position: 2,
        trackName: "Vocabulário",
        title: "Montar o vocabulário",
        guide: [{"type": "steps", "value": ["Tire os tokens repetidos.", "Ordene o resultado em ordem alfabética.", "Devolva como lista. Não mexa em maiúsculas e minúsculas: são tokens diferentes."]}, {"type": "text", "value": "O vocabulário é a lista de tokens que o modelo conhece, sem repetição e em ordem. set() remove as repetições e sorted() devolve a lista ordenada."}, {"type": "lesson", "trail": "Python", "module": 4, "lesson": 4, "note": "Tirar repetição com conjunto e ordenar o resultado é a dupla dessa aula; a task pede as duas juntas."}, {"type": "code", "value": "sorted(set([\"a\", \"b\", \"a\"]))   # [\"a\", \"b\"]"}],
        hints: ["Maiúscula e minúscula são tokens diferentes: não normalize nada aqui.", "Duas funções resolvem: uma tira as repetições, a outra ordena o resultado."],
        description: "A lista de tokens distintos que o modelo conhece, em ordem alfabética.",
        points: 3,
        entryPoint: "vocabulario",
        criteria: [
            "Tokens repetidos aparecem uma vez só.",
            "A lista sai em ordem alfabética.",
            "Lista vazia devolve lista vazia.",
            "Maiúscula e minúscula são tokens diferentes.",
            "A ordem de chegada não importa, a saída é sempre ordenada.",
        ],
        tests: [
            { name: "repetidos_aparecem_uma_vez", input: '[["a", "b", "a"]]', expectedOutput: '["a", "b"]' },
            { name: "saida_em_ordem_alfabetica", input: '[["c", "a", "b"]]', expectedOutput: '["a", "b", "c"]' },
            { name: "lista_vazia_devolve_vazia", input: "[[]]", expectedOutput: "[]" },
            { name: "maiuscula_e_diferente", input: '[["A", "a", "A"]]', expectedOutput: '["A", "a"]' },
            {
                name: "ordem_de_chegada_nao_importa",
                input: '[["z", "m", "z", "b"]]',
                expectedOutput: '["b", "m", "z"]',
            },
        ],
        starterCode: `def vocabulario(tokens):
    # O vocabulario do modelo: tokens unicos, em ordem alfabetica.
    # TODO: remover repetidos e ordenar
    return tokens`,
    },
    {
        position: 3,
        trackName: "Contagem",
        title: "Contar os pares",
        guide: [{"type": "steps", "value": ["Percorra os pares vizinhos: cada token e o que vem logo depois.", "Para cada par, o primeiro token é a chave de fora.", "Se esse primeiro token ainda não tem dicionário próprio, crie um vazio.", "Dentro dele, some 1 na contagem do segundo token, começando do 0.", "Devolva o dicionário de dicionários."]}, {"type": "text", "value": "O modelo de bigramas conta quantas vezes cada token veio logo depois de cada token. zip(tokens, tokens[1:]) percorre os pares vizinhos sem laço manual; a contagem vive num dicionário de dicionários: o primeiro token aponta pra outro dicionário com o segundo e a contagem."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 1, "lesson": 2, "note": "O bigrama que você está contando é o n-grama mais simples dessa história; a aula mostra o caminho dele até o transformer."}, {"type": "code", "value": "list(zip([\"a\", \"b\", \"a\"], [\"b\", \"a\"]))\n# [(\"a\", \"b\"), (\"b\", \"a\")]"}],
        hints: ["Pra cada par (a, b): contagem.setdefault(a, {}) e depois contagem[a][b] = contagem[a].get(b, 0) + 1.", "Lista com um token só não tem vizinhos: o zip vazio já devolve {} naturalmente."],
        description: "O coração do modelo: quantas vezes cada token veio depois de cada token.",
        points: 5,
        entryPoint: "contar_pares",
        criteria: [
            "A contagem é um dicionário aninhado: primeiro token, depois segundo.",
            "Pares repetidos acumulam.",
            "Um token só devolve dicionário vazio.",
            "Lista vazia devolve dicionário vazio.",
            "A ordem interna segue a ordem de primeira aparição.",
        ],
        tests: [
            {
                name: "par_vira_dicionario_aninhado",
                input: '[["a", "b"]]',
                expectedOutput: '{"a": {"b": 1}}',
            },
            {
                name: "pares_repetidos_acumulam",
                input: '[["a", "b", "a", "b"]]',
                expectedOutput: '{"a": {"b": 2}, "b": {"a": 1}}',
            },
            {
                name: "par_invertido_e_outro_par",
                input: '[["a", "b", "a"]]',
                expectedOutput: '{"a": {"b": 1}, "b": {"a": 1}}',
            },
            { name: "token_unico_devolve_vazio", input: '[["x"]]', expectedOutput: "{}" },
            { name: "lista_vazia_devolve_vazio", input: "[[]]", expectedOutput: "{}" },
        ],
        starterCode: `def contar_pares(tokens):
    # contar_pares(["a","b","a"]) devolve {"a": {"b": 1}, "b": {"a": 1}}.
    # TODO: acumular a contagem de cada par vizinho
    return {}`,
    },
    {
        position: 4,
        trackName: "Probabilidade",
        title: "Suavizar com Laplace",
        guide: [{"type": "steps", "value": ["Ache as contagens do contexto pedido. Contexto que não existe no modelo conta como vazio.", "Calcule o total desse contexto: a soma das contagens de dentro.", "Monte o vocabulário: todos os tokens que aparecem como chave de fora ou como chave de dentro. O tamanho dele é o V.", "Ache a contagem do par contexto → token (0 se ele nunca apareceu).", "Aplique a conta: (contagem + 1) dividido por (total + V)."]}, {"type": "text", "value": "Antes da fórmula, o problema: dividir contagens é frágil. Um par que nunca apareceu daria probabilidade zero, e zero estraga qualquer conta, porque o modelo ficaria proibido de dizer algo novo. Somar 1 em todas as contagens resolve: cada par do vocabulário ganha uma fatia mínima. É a suavização de Laplace."}, {"type": "lesson", "trail": "Estatística Matemática", "module": 1, "lesson": 4, "note": "P(próximo | contexto) é uma probabilidade condicional; a aula formaliza o que a fórmula calcula."}, {"type": "text", "value": "P = (contagem do par + 1) / (total do contexto + V), onde V é o tamanho do vocabulário do modelo: todos os tokens que aparecem como chave de fora OU de dentro."}, {"type": "code", "value": "# modelo {\"a\": {\"b\": 3}}: V = {a, b} = 2\n# P(b|a) = (3 + 1) / (3 + 2) = 0.8"}, {"type": "check", "ask": "Por que somar 1 em todas as contagens, e não só nas que estão em zero?", "options": ["Para o resultado da divisão ficar sempre maior que 1", "Para que um par nunca visto ainda tenha chance de sair", "Para compensar textos muito curtos"], "answer": 1, "why": "Somar em tudo mantém a ordem relativa dos pares vistos e dá a todos, inclusive os nunca vistos, uma fatia mínima: o modelo nunca diz nunca."}],
        hints: ["Monte o vocabulário juntando as chaves de fora com todas as de dentro: comece com set(modelo) e atualize com cada destinos.", "destinos = modelo.get(ctx, {}) dá as contagens do contexto (vazio se não existe) e total = sum(destinos.values())."],
        description: "P(tok depois de ctx) com suavização de Laplace, pra o modelo nunca dizer zero.",
        points: 5,
        entryPoint: "probabilidade",
        criteria: [
            "Fórmula: (contagem de ctx→tok + 1) / (total depois de ctx + V).",
            "V é o vocabulário do modelo: união dos tokens de fora e de dentro.",
            "Par nunca visto ganha a parcela do +1.",
            "Contexto inexistente: contagens zero, só o +1 e V.",
            "A soma das probabilidades de um contexto não precisa fechar 1 aqui.",
        ],
        tests: [
            // {"a": {"b": 3}}: V = {a, b} = 2; total depois de a = 3.
            // P(b|a) = (3+1)/(3+2) = 0.8; P(a|a) = (0+1)/(3+2) = 0.2.
            {
                name: "par_visto_80_por_cento",
                input: '[{"a": {"b": 3}}, "a", "b"]',
                expectedOutput: "0.8",
            },
            {
                name: "par_nunca_visto_ganha_a_parte_do_mais_um",
                input: '[{"a": {"b": 3}}, "a", "a"]',
                expectedOutput: "0.2",
            },
            // Contexto inexistente: (0+1)/(0+2) = 0.5.
            {
                name: "contexto_inexistente_so_mais_um_e_v",
                input: '[{"a": {"b": 3}}, "z", "b"]',
                expectedOutput: "0.5",
            },
            // {"x": {"y": 1, "z": 1}}: V = {x, y, z} = 3; total = 2.
            // P(y|x) = (1+1)/(2+3) = 0.4; P(w|x) = (0+1)/(2+3) = 0.2.
            {
                name: "dois_contextos_internos",
                input: '[{"x": {"y": 1, "z": 1}}, "x", "y"]',
                expectedOutput: "0.4",
            },
            {
                name: "token_fora_do_vocabulario",
                input: '[{"x": {"y": 1, "z": 1}}, "x", "w"]',
                expectedOutput: "0.2",
            },
        ],
        starterCode: `def probabilidade(modelo, ctx, tok):
    # Laplace, como combinado com o time:
    # P = (contagem de ctx -> tok + 1) / (total depois de ctx + V)
    # V e o vocabulario do modelo: todos os tokens de fora e de dentro.
    # Exemplo: no modelo {"a": {"b": 3}}, V vale 2 e P(b|a) vale 0.8.
    # TODO: aplicar a formula
    return 1.0`,
    },
    {
        position: 5,
        trackName: "Geração",
        title: "Gerar texto",
        guide: [{"type": "steps", "value": ["Comece a saída com os tokens de início e crie o sorteio com a seed recebida.", "Repita n vezes: olhe as opções do contexto atual, que é o último token da saída.", "Sem opções? Pare: beco sem saída.", "Sorteie o próximo token pelos pesos, na ordem em que aparecem no contexto.", "Guarde o sorteado na saída: ele vira o próximo contexto."]}, {"type": "text", "value": "Geração é sortear o próximo token olhando as contagens do contexto atual. random.Random(seed) cria um sorteio reproduzível: a mesma seed sorteia sempre a mesma coisa. .choices(tokens, weights=pesos)[0] sorteia um item ponderado, na ordem em que os tokens aparecem no contexto."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 5, "lesson": 2, "note": "Sortear pelo peso é amostragem; a aula mostra como os modelos reais escolhem o próximo token."}, {"type": "code", "value": "r = random.Random(7)\nr.choices([\"b\", \"c\"], weights=[2, 1])[0]\n# sorteio ponderado: b tem peso 2, c tem peso 1"}, {"type": "check", "ask": "No sorteio do próximo token, um token com peso 6 contra outro com peso 2: o que acontece?", "options": ["O de peso 6 sempre sai", "Os dois podem sair, mas o de peso 6 sai cerca de três vezes mais", "Os dois saem em partes iguais"], "answer": 1, "why": "O sorteio é ponderado: o peso define a chance relativa. 6 contra 2 é o triplo de chance, não certeza. É isso que dá variedade ao texto gerado."}],
        hints: ["A cada passo: opcoes = modelo.get(ctx, {}); sem opções, break (beco sem saída).", "O token sorteado entra na saída e vira o próximo contexto. Liste tokens e pesos na ordem do dict: list(opcoes.keys()) e list(opcoes.values())."],
        description: "A SLM fala: sorteia o próximo token pelos pesos do modelo, com seed fixa.",
        points: 5,
        entryPoint: "gerar",
        criteria: [
            "Começa pelos tokens de início e gera mais n sorteios.",
            "Cada sorteio usa random.Random(seed) e .choices com pesos, na ordem em que os tokens aparecem no contexto.",
            "Contexto sem continuação para a geração (beco sem saída).",
            "A seed devolve sempre a mesma sequência.",
            "O último token gerado vira o contexto do próximo.",
        ],
        tests: [
            {
                name: "gera_tres_tokens_com_seed_7",
                input: '[{"a": {"b": 2, "c": 1}, "b": {"a": 3}, "c": {"a": 1}}, ["a"], 3, 7]',
                expectedOutput: '["a", "b", "a", "b"]',
            },
            {
                name: "seed_diferente_pode_gerar_outro_caminho",
                input: '[{"a": {"b": 2, "c": 1}, "b": {"a": 3}, "c": {"a": 1}}, ["b"], 2, 7]',
                expectedOutput: '["b", "a", "b"]',
            },
            {
                name: "um_sorteio_so",
                input: '[{"o": {"i": 1, "a": 1}}, ["o"], 1, 3]',
                expectedOutput: '["o", "i"]',
            },
            {
                name: "beco_sem_saida_para_antes",
                input: '[{"a": {"b": 1}}, ["b"], 5, 1]',
                expectedOutput: '["b"]',
            },
            {
                name: "mesma_seed_mesmo_resultado",
                input: '[{"a": {"b": 2, "c": 1}, "b": {"a": 3}, "c": {"a": 1}}, ["a"], 3, 7]',
                expectedOutput: '["a", "b", "a", "b"]',
            },
        ],
        starterCode: `import random

def gerar(modelo, inicio, n, seed):
    # Como o time combinou: r = random.Random(seed); a cada passo, olhe as
    # opcoes do contexto atual e sorteie com .choices(tokens, weights=pesos)
    # na ordem em que aparecem no modelo. Sem opcoes, pare. O token sorteado
    # entra na saida e vira o proximo contexto.
    # TODO: implementar a geracao
    return list(inicio)`,
    },
];

async function seed() {
    const [existing] = await db.select().from(sprints).where(eq(sprints.slug, SLUG));
    const endsAt = new Date(Date.now() + END_MS);
    let sprintId: string;
    if (!existing) {
        const [created] = await db
            .insert(sprints)
            .values({ slug: SLUG, product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", recommendedTrail: "Fundamentos de LLMs", endsAt, position: 4, published: true })
            .returning();
        sprintId = created.id;
        console.log(`Sprint criada: ${created.product}`);
    } else {
        sprintId = existing.id;
        await db
            .update(sprints)
            .set({ product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", recommendedTrail: "Fundamentos de LLMs", endsAt, published: true })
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
