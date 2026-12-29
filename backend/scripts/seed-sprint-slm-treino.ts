// Seed of the sprint game's ML project, chapter two: "SLM do zero: o modelo
// aprende" (Python, V2). The counting model from chapter one comes back as a
// trainable one: softmax, loss, the p-y gradient, a training step and epoch,
// perplexity, trigram contexts and seeded generation with temperature.
//
// Run in prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-sprint-slm-treino.ts
import { db } from "../db.ts";
import { sprints, sprintTaskTests, sprintTasks } from "../schema.ts";
import { eq, and } from "drizzle-orm";

const SLUG = "slm-treino";
const PRODUCT = "SLM do zero: o modelo aprende";
const SUMMARY =
    "A SLM volta, mas agora ela aprende: perda, gradiente, época de treino e geração com temperatura.";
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
        trackName: "Softmax",
        title: "Do logito à probabilidade",
        guide: [{"type": "steps", "value": ["Para cada logito, calcule e elevado a ele.", "Some todos esses resultados: é o denominador.", "Cada probabilidade é o e elevado ao logito, dividido pelo denominador.", "Arredonde para 4 casas e devolva um dicionário novo, com os mesmos tokens."]}, {"type": "text", "value": "Antes da fórmula, o problema: o modelo guarda números livres, que podem ser negativos ou gigantes, e precisa transformá-los em fatias de um bolo que somem 1. Exponenciar resolve as duas coisas ao mesmo tempo: e^x nunca é negativo e cresce rápido, então o logito maior leva a fatia maior. Falta só dividir pela soma para fechar em 1. Isso é o softmax."}, {"type": "lesson", "trail": "Machine Learning", "module": 4, "lesson": 2, "note": "O softmax é a regressão logística esticada pra várias classes; a aula apresenta a versão de duas."}, {"type": "code", "value": "import math\nmath.exp(1.0)   # 2.7182...\nmath.exp(0.0)   # 1.0"}, {"type": "text", "value": "No capítulo 1 a probabilidade vinha da contagem; agora vem dos logits pelo softmax. Cada logito vira e elevado a x, e tudo é dividido pela soma: nada fica negativo e tudo soma 1."}, {"type": "check", "ask": "Por que o softmax exponencia os logits antes de dividir pela soma?", "options": ["Porque e^x é sempre positivo e cresce rápido, virando qualquer número em uma fatia da soma", "Porque acelera o cálculo do denominador", "Porque elimina do modelo os logits negativos"], "answer": 0, "why": "Exponenciar garante tudo positivo e preserva a ordem: logito maior continua com fatia maior, e a divisão pela soma fecha em 1."}],
        hints: ["O denominador é a soma dos e^logito de todos os tokens: sum(math.exp(x) for x in logits.values()).", "Devolva um dicionário novo com round(valor, 4), como o time combinou nos relatórios."],
        description: "Transformar os logits do modelo em probabilidades que somam 1.",
        points: 3,
        entryPoint: "softmax",
        criteria: [
            "Cada probabilidade é e^logito dividido pela soma dos e^logito.",
            "Logitos iguais viram probabilidades iguais.",
            "Logito maior vira probabilidade maior, mesmo negativo.",
            "As probabilidades somam 1 (a menos do arredondamento).",
            "Os valores vêm arredondados a 4 casas.",
        ],
        tests: [
            { name: "iguais_viram_metade", input: '[{"a": 1.0, "b": 1.0}]', expectedOutput: '{"a": 0.5, "b": 0.5}' },
            { name: "logito_maior_ganha", input: '[{"a": 2.0, "b": 0.0}]', expectedOutput: '{"a": 0.8808, "b": 0.1192}' },
            { name: "tres_tokens", input: '[{"a": 1.0, "b": 1.0, "c": 0.0}]', expectedOutput: '{"a": 0.4223, "b": 0.4223, "c": 0.1554}' },
            { name: "logito_negativo_tambem_vale", input: '[{"a": -1.0, "b": 0.0}]', expectedOutput: '{"a": 0.2689, "b": 0.7311}' },
            { name: "tudo_zero_empata", input: '[{"a": 0.0, "b": 0.0, "c": 0.0}]', expectedOutput: '{"a": 0.3333, "b": 0.3333, "c": 0.3333}' },
        ],
        starterCode: `import math

def softmax(logits):
    # logits e um dicionario {token: numero livre do modelo}.
    # TODO: cada e^logito dividido pela soma dos e^logito, round 4
    return dict(logits)`,
    },
    {
        position: 2,
        trackName: "Perda",
        title: "O preço de errar",
        guide: [{"type": "steps", "value": ["Ache no dicionário a probabilidade do token alvo (não do primeiro).", "Calcule o logaritmo natural dessa probabilidade.", "Tire o sinal: a perda é o negativo desse log.", "Arredonde para 4 casas e devolva."]}, {"type": "text", "value": "Antes da fórmula, o problema: medir o susto com a própria probabilidade seria estranho. Cair de 0,4 para 0,2 deveria doer mais que cair de 0,9 para 0,8, e a escala de 0 a 1 esconde isso. O logaritmo tem o efeito certo: corta as probabilidades altas perto do zero e explode as baixas. Por isso a perda é o menos o log da probabilidade."}, {"type": "lesson", "trail": "Cálculo 1", "module": 4, "lesson": 4, "note": "O comportamento de e^x e do ln que a perda explora é o tema dessa aula."}, {"type": "code", "value": "import math\n-math.log(0.9)   # 0.1053, quase de graça\n-math.log(0.5)   # 0.6931, uma moeda\n-math.log(0.25)  # 1.3863, dobra o susto"}, {"type": "check", "ask": "Por que a perda usa o logaritmo em vez da própria probabilidade?", "options": ["Porque probabilidade 1 viraria a maior perda possível", "Porque pequenas probabilidades viram sustos grandes rapidamente, e acertar com certeza custa zero", "Porque logaritmos são mais rápidos de somar"], "answer": 1, "why": "Menos ln de 1 é 0 e menos ln de quase 0 explode: a curva pune a desconfiança na hora certa, o que uma escala linear de 0 a 1 não faz."}],
        hints: ["math.log(p) é o logaritmo natural; a perda é o negativo dele.", "Procure a probabilidade do alvo no dicionário: probs[alvo]."],
        description: "Medir o tamanho do susto: a perda do token que veio.",
        points: 3,
        entryPoint: "perda",
        criteria: [
            "A perda é menos o logaritmo natural da probabilidade do alvo.",
            "Probabilidade 1 custa zero.",
            "Probabilidade pequena custa caro.",
            "O token consultado é o alvo, não o primeiro do dicionário.",
            "O valor vem arredondado a 4 casas.",
        ],
        tests: [
            { name: "moeda_custam_log_dois", input: '[{"a": 0.5, "b": 0.5}, "a"]', expectedOutput: "0.6931" },
            { name: "onisciente_nao_paga_nada", input: '[{"a": 1.0, "b": 0.0}, "a"]', expectedOutput: "-0.0" },
            { name: "um_quarto_custam_log_quatro", input: '[{"a": 0.25, "b": 0.75}, "a"]', expectedOutput: "1.3863" },
            { name: "token_errado_fica_caro", input: '[{"a": 0.8, "b": 0.2}, "b"]', expectedOutput: "1.6094" },
            { name: "probabilidade_alta_e_barata", input: '[{"a": 0.8, "b": 0.2}, "a"]', expectedOutput: "0.2231" },
        ],
        starterCode: `import math

def perda(probs, alvo):
    # probs e a distribuicao do modelo; alvo e o token que veio de fato.
    # TODO: menos o log natural da probabilidade do alvo, round 4
    return 0.0`,
    },
    {
        position: 3,
        trackName: "Temperatura",
        title: "Esquentar ou esfriar",
        guide: [{"type": "steps", "value": ["Divida cada logito pela temperatura, antes de qualquer outra conta.", "Aplique o softmax de sempre nesses novos logits.", "Arredonde para 4 casas e devolva."]}, {"type": "text", "value": "Antes do softmax, os logits são divididos pela temperatura. Temperatura alta achata as diferenças: o modelo arrisca mais. Temperatura baixa amplia: o modelo crava no que acha. Com temperatura 1 fica do jeito que treinou, o mesmo softmax da task 1."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 5, "lesson": 1, "note": "A temperatura que você está implementando é exatamente o parâmetro dessa aula, o controle da ousadia."}, {"type": "code", "value": "# logits {\"a\": 2.0, \"b\": 0.0}\n# temperatura 2.0 vira {\"a\": 1.0, \"b\": 0.0} antes do softmax"}],
        hints: ["Primeiro esfrie: {tok: x / temperatura for tok, x in logits.items()}.", "Depois é o softmax de sempre sobre os logits frios, com round 4."],
        description: "Controlar a ousadia do modelo dividindo os logits pela temperatura.",
        points: 5,
        entryPoint: "softmax_temperatura",
        criteria: [
            "Os logits são divididos pela temperatura antes do softmax.",
            "Temperatura 1 devolve o softmax puro.",
            "Temperatura alta deixa a saída mais uniforme.",
            "Temperatura baixa aumenta a distância entre os tokens.",
            "Logits iguais continuam iguais em qualquer temperatura.",
        ],
        tests: [
            { name: "temperatura_um_e_o_softmax", input: '[{"a": 2.0, "b": 0.0}, 1.0]', expectedOutput: '{"a": 0.8808, "b": 0.1192}' },
            { name: "quente_achata_as_diferencas", input: '[{"a": 2.0, "b": 0.0}, 2.0]', expectedOutput: '{"a": 0.7311, "b": 0.2689}' },
            { name: "frio_crava_no_forte", input: '[{"a": 2.0, "b": 0.0}, 0.5]', expectedOutput: '{"a": 0.982, "b": 0.018}' },
            { name: "quente_com_tres_tokens", input: '[{"a": 1.0, "b": 1.0, "c": 0.0}, 2.0]', expectedOutput: '{"a": 0.3837, "b": 0.3837, "c": 0.2327}' },
            { name: "iguais_continuam_iguais", input: '[{"a": 1.0, "b": 1.0}, 0.5]', expectedOutput: '{"a": 0.5, "b": 0.5}' },
        ],
        starterCode: `import math

def softmax_temperatura(logits, temperatura):
    # A temperatura entra antes do softmax: logits frios = logits / temperatura.
    # TODO: esfriar os logits e aplicar o softmax com round 4
    return {tok: 0.5 for tok in logits}`,
    },
    {
        position: 4,
        trackName: "Gradiente",
        title: "Pra onde mexer os pesos",
        guide: [{"type": "steps", "value": ["Para cada token, compare com o alvo: o gabarito vale 1 nele e 0 nos demais.", "Subtraia da probabilidade: o gradiente é probabilidade menos gabarito.", "Arredonde para 4 casas e devolva o dicionário do gradiente.", "Para conferir: as entradas somam zero."]}, {"type": "text", "value": "O coração do aprendizado: pra onde mexer cada logito pra reduzir a perda? A resposta clássica é p menos y, a probabilidade menos o gabarito. O gabarito y vale 1 no token certo e 0 nos outros. Se o modelo dava 0,8 pro token certo, o gradiente dele é 0,8 menos 1: negativo, então o peso sobe. Nos errados sobra a própria probabilidade: o peso desce."}, {"type": "lesson", "trail": "Cálculo 1", "module": 3, "lesson": 4, "note": "O gradiente aponta a direção em que a perda mais cresce; a interpretação da derivada dessa aula é a mesma ideia numa variável."}, {"type": "code", "value": "# p = {\"a\": 0.8, \"b\": 0.2}, alvo a\n# gradiente = {\"a\": 0.8 - 1, \"b\": 0.2 - 0}\n#           = {\"a\": -0.2, \"b\": 0.2}"}, {"type": "check", "ask": "O modelo dava 0,2 de probabilidade pro token certo, e o gradiente dele saiu negativo. O que o passo de treino faz com esse peso?", "options": ["Desce o peso, porque gradiente negativo é punição", "Sobe o peso, aumentando a chance do token certo", "Nada, porque o peso só muda na próxima época"], "answer": 1, "why": "Peso novo é peso menos taxa vezes gradiente: subtrair um negativo soma. O passo sempre caminha contra o gradiente, e aqui o modelo errava por baixo."}],
        hints: ["O gabarito é 1 só no alvo: g = p - (1 if tok == alvo else 0).", "A soma do gradiente sempre dá zero: conferência rápida do resultado."],
        description: "Descobrir pra onde mexer cada peso: o gradiente p menos y.",
        points: 5,
        entryPoint: "gradiente",
        criteria: [
            "Cada entrada é a probabilidade menos o gabarito (1 no alvo, 0 nos demais).",
            "O gradiente do token certo é negativo ou zero.",
            "O gradiente dos outros tokens é a própria probabilidade.",
            "As entradas somam zero.",
            "Os valores vêm arredondados a 4 casas.",
        ],
        tests: [
            { name: "moeda_empata_o_passo", input: '[{"a": 0.5, "b": 0.5}, "a"]', expectedOutput: '{"a": -0.5, "b": 0.5}' },
            { name: "acerto_de_oito", input: '[{"a": 0.8, "b": 0.2}, "a"]', expectedOutput: '{"a": -0.2, "b": 0.2}' },
            { name: "erro_barato_pesa_o_dobro", input: '[{"a": 0.8, "b": 0.2}, "b"]', expectedOutput: '{"a": 0.8, "b": -0.8}' },
            { name: "tres_tokens_somam_zero", input: '[{"a": 0.5, "b": 0.3, "c": 0.2}, "b"]', expectedOutput: '{"a": 0.5, "b": -0.7, "c": 0.2}' },
            { name: "onisciente_nao_mexe", input: '[{"a": 1.0, "b": 0.0}, "a"]', expectedOutput: '{"a": 0.0, "b": 0.0}' },
        ],
        starterCode: `def gradiente(probs, alvo):
    # p menos y: y vale 1 no token certo e 0 nos outros.
    # TODO: devolver o gradiente de cada token, round 4
    return dict(probs)`,
    },
    {
        position: 5,
        trackName: "Passo",
        title: "Um passo de treino",
        guide: [{"type": "steps", "value": ["Faça uma cópia dos pesos: você só vai mexer no contexto do passo.", "Transforme os pesos desse contexto em probabilidades, com o softmax.", "Calcule o gradiente: probabilidades menos o gabarito, que vale 1 no alvo.", "Cada peso novo é o peso antigo menos a taxa vezes o gradiente daquele token.", "Arredonde para 4 casas e devolva a cópia atualizada."]}, {"type": "text", "value": "Juntando as peças: o modelo olha um contexto, transforma os pesos em probabilidades (softmax), calcula o gradiente p menos y e dá um passo contrário, do tamanho da taxa de aprendizado: peso novo é peso menos taxa vezes gradiente. Onde o modelo erra por baixo, o peso sobe."}, {"type": "lesson", "trail": "Machine Learning na Prática", "module": 4, "lesson": 5, "note": "A taxa de aprendizado é o learning rate que o boosting ajusta nessa aula: passo grande diverge, passo mínimo demora."}, {"type": "code", "value": "# pesos zerados, par (a, b), taxa 1\n# softmax -> {\"a\": 0.5, \"b\": 0.5}\n# gradiente -> {\"a\": -0.5, \"b\": 0.5}\n# pesos novos -> {\"a\": -0.5, \"b\": 0.5}"}],
        hints: ["Copie os pesos antes de mexer, contexto por contexto, pra não perder os que não mudam.", "Só o contexto do passo muda: cada peso novo é o valor atual menos taxa vezes o gradiente daquele token."],
        description: "Atualizar os pesos de um contexto dando um passo contra o gradiente.",
        points: 5,
        entryPoint: "passo",
        criteria: [
            "As probabilidades vêm do softmax dos pesos do contexto.",
            "O gradiente é p menos y com o alvo do par.",
            "Peso novo é peso menos taxa vezes gradiente.",
            "Só o contexto do passo muda; os outros ficam intactos.",
            "Os valores vêm arredondados a 4 casas.",
        ],
        tests: [
            { name: "primeiro_passo_simetrico", input: '[{"a": {"a": 0.0, "b": 0.0}}, "a", "b", 1.0]', expectedOutput: '{"a": {"a": -0.5, "b": 0.5}}' },
            { name: "passo_menor_anda_menos", input: '[{"a": {"a": 0.0, "b": 0.0}}, "a", "b", 0.5]', expectedOutput: '{"a": {"a": -0.25, "b": 0.25}}' },
            { name: "outros_contextos_intactos", input: '[{"a": {"a": 0.0, "b": 0.0}, "z": {"x": 1.0, "y": 0.0}}, "a", "b", 1.0]', expectedOutput: '{"a": {"a": -0.5, "b": 0.5}, "z": {"x": 1.0, "y": 0.0}}' },
            { name: "pesos_desiguais_se_cruzam", input: '[{"a": {"a": 1.0, "b": 0.0}}, "a", "b", 1.0]', expectedOutput: '{"a": {"a": 0.2689, "b": 0.7311}}' },
            { name: "segundo_passo_acelera", input: '[{"a": {"a": -0.5, "b": 0.5}}, "a", "b", 1.0]', expectedOutput: '{"a": {"a": -0.7689, "b": 0.7689}}' },
        ],
        starterCode: `import math

def passo(pesos, ctx, alvo, taxa):
    # Um passo contra o gradiente em um contexto so.
    # TODO: softmax dos pesos[ctx], gradiente p-y e peso novo com round 4
    return pesos`,
    },
    {
        position: 6,
        trackName: "Época",
        title: "Uma época inteira",
        guide: [{"type": "steps", "value": ["Faça uma cópia dos pesos e percorra os pares na ordem.", "Cada par traz o contexto e o token que veio depois dele.", "Aplique o passo da task anterior nesse par, nos pesos já atualizados.", "Siga para o próximo par. Corpus vazio devolve os pesos como estavam.", "Devolva os pesos finais, com arredondamento de 4 casas."]}, {"type": "text", "value": "Uma época é o modelo atravessando todos os pares do corpus, na ordem, um passo em cada. Como os pesos de um passo já alimentam o próximo, ver o mesmo par duas vezes o afina duas vezes: na primeira época de um modelo zerado, o último objetivo do contexto é o que fica mais forte."}, {"type": "lesson", "trail": "Machine Learning", "module": 2, "lesson": 4, "note": "Ver o modelo aprender de ponta a ponta, ajustando a cada passada, é o que essa aula mostra com o scikit-learn."}, {"type": "code", "value": "# pares [(a, b), (a, a)]: o passo do (a, b) sobe b,\n# depois o passo do (a, a) sobe a por cima"}, {"type": "check", "ask": "Num modelo zerado, a primeira época vê os pares (a, b) e depois (a, a). No fim, qual token fica com o maior peso no contexto a?", "options": ["O b, que foi visto primeiro", "O a, que foi visto por último e corrigiu por cima", "Os dois empatam, viram o mesmo número de passos"], "answer": 1, "why": "Cada passo parte dos pesos já atualizados: o segundo desconta o primeiro e deixa a marca por cima. Ordem importa."}],
        hints: ["Percorra os pares na ordem recalculando sempre o softmax dos pesos atuais do contexto.", "Reaproveite a lógica da task anterior: épocas são passos em sequência, com round 4 no fim."],
        description: "Percorrer todos os pares do corpus, um passo por par, na ordem.",
        points: 5,
        entryPoint: "epoca",
        criteria: [
            "Um passo por par, na ordem em que os pares chegam.",
            "O passo de cada par parte dos pesos já atualizados pelos pares anteriores.",
            "Contextos diferentes são ajustados de forma independente.",
            "Corpus vazio devolve os pesos como estavam.",
            "Os valores vêm arredondados a 4 casas.",
        ],
        tests: [
            { name: "um_par_e_um_passo", input: '[{"a": {"a": 0.0, "b": 0.0}}, [["a", "b"]], 1.0]', expectedOutput: '{"a": {"a": -0.5, "b": 0.5}}' },
            { name: "par_repetido_afina", input: '[{"a": {"a": 0.0, "b": 0.0}}, [["a", "b"], ["a", "b"]], 1.0]', expectedOutput: '{"a": {"a": -0.7689, "b": 0.7689}}' },
            { name: "contextos_se_ajustam_separados", input: '[{"a": {"a": 0.0, "b": 0.0}, "b": {"a": 0.0, "b": 0.0}}, [["a", "b"], ["b", "a"]], 1.0]', expectedOutput: '{"a": {"a": -0.5, "b": 0.5}, "b": {"a": 0.5, "b": -0.5}}' },
            { name: "taxa_pequena_anda_devagar", input: '[{"a": {"a": 0.0, "b": 0.0}}, [["a", "b"], ["a", "b"], ["a", "b"]], 0.1]', expectedOutput: '{"a": {"a": -0.1426, "b": 0.1426}}' },
            { name: "dois_alvos_se_alternam", input: '[{"a": {"a": 0.0, "b": 0.0}}, [["a", "b"], ["a", "a"]], 1.0]', expectedOutput: '{"a": {"a": 0.2311, "b": -0.2311}}' },
        ],
        starterCode: `import math

def epoca(pesos, pares, taxa):
    # Uma passada por todos os pares, na ordem, um passo por par.
    # TODO: aplicar a logica do passo em cada par, atualizando os pesos
    return pesos`,
    },
    {
        position: 7,
        trackName: "Perplexidade",
        title: "O modelo em números",
        guide: [{"type": "steps", "value": ["Para cada probabilidade da lista, calcule a perda: menos o log dela.", "Some as perdas e divida pela quantidade de probabilidades.", "Aplique exp no resultado.", "Arredonde para 4 casas e devolva."]}, {"type": "text", "value": "A perplexidade resume o modelo num número: entre quantas opções, em média, ele fica na dúvida. É a perda média passada pelo exp. Perplexidade 1 é onisciente; 2 é uma moeda; 4 é um dado de 4 faces. Modelos reais se gabam de perplexidade baixa."}, {"type": "lesson", "trail": "Machine Learning", "module": 5, "lesson": 1, "note": "Perplexidade é a métrica de avaliação dos modelos de linguagem; a aula discute por que a métrica certa importa."}, {"type": "code", "value": "import math\n# probs [0.5, 0.5]: perda media ln 2, perplexidade 2\nmath.exp(-math.log(0.5))   # 2.0"}, {"type": "check", "ask": "Um modelo de caracteres termina com perplexidade 4. Isso equivale a quê?", "options": ["A um modelo que erra 4 de cada 10 caracteres", "A um modelo com vocabulário de só 4 caracteres", "A um dado de 4 faces chutando o próximo caractere"], "answer": 2, "why": "Perplexidade é o número de opções equiprováveis equivalentes: o modelo tem a mesma dúvida média que alguém sorteando entre 4 portas iguais."}],
        hints: ["Some as perdas, menos o log de cada probabilidade, e divida pela quantidade delas.", "Depois é só exp da média, com round 4."],
        description: "Resumir o modelo num número: a perplexidade das probabilidades.",
        points: 3,
        entryPoint: "perplexidade",
        criteria: [
            "A base é a média das perdas, menos o log de cada probabilidade.",
            "A perplexidade é o exp dessa média.",
            "Probabilidades 1 levam a perplexidade 1.",
            "A lista inteira entra na média, não só a primeira.",
            "O valor vem arredondado a 4 casas.",
        ],
        tests: [
            { name: "onisciente_e_um", input: "[[1.0]]", expectedOutput: "1.0" },
            { name: "moeda_vale_dois", input: "[[0.5, 0.5]]", expectedOutput: "2.0" },
            { name: "dado_de_quatro_faces", input: "[[0.25]]", expectedOutput: "4.0" },
            { name: "moeda_e_onisciente", input: "[[0.5, 1.0]]", expectedOutput: "1.4142" },
            { name: "quarto_e_moeda", input: "[[0.25, 0.5]]", expectedOutput: "2.8284" },
        ],
        starterCode: `import math

def perplexidade(probs):
    # probs e a lista de probabilidades que o modelo deu pros tokens que vieram.
    # TODO: exp da media de -ln(p), round 4
    return 0.0`,
    },
    {
        position: 8,
        trackName: "Trigramas",
        title: "Um contexto maior",
        guide: [{"type": "steps", "value": ["Percorra os trios vizinhos: cada token, o seguinte e o próximo dele.", "Para cada trio, o primeiro token é a chave de fora.", "Garanta que ele tem um dicionário para o segundo token, e que esse segundo tem um para o terceiro.", "Some 1 na contagem do terceiro token, começando do 0.", "Devolva o dicionário de três níveis."]}, {"type": "text", "value": "O bigrama só olha o último token; o trigrama olha dois. A contagem ganha um andar: o primeiro token aponta pro segundo, que aponta pro terceiro com a contagem. É o mesmo contar_pares do capítulo 1, um nível mais fundo."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 1, "lesson": 2, "note": "Do bigrama ao transformer, o caminho passa por aqui: mais contexto, mais memória do que veio antes."}, {"type": "code", "value": "list(zip([\"a\", \"b\", \"a\"], [\"b\", \"a\"], [\"a\"]))\n# [(\"a\", \"b\", \"a\")]  # um trio so"}],
        hints: ["zip(tokens, tokens[1:], tokens[2:]) percorre os trios vizinhos sem laço manual.", "Dois setdefault aninhados e depois contagem[a][b][c] = contagem[a][b].get(c, 0) + 1."],
        description: "Contar trigramas: um andar a mais na contagem do contexto.",
        points: 3,
        entryPoint: "contar_trigramas",
        criteria: [
            "A contagem é um dicionário aninhado de três níveis.",
            "Trios repetidos acumulam.",
            "Caminhos que se separam ficam lado a lado no último andar.",
            "Lista com menos de três tokens devolve dicionário vazio.",
            "A ordem interna segue a ordem de primeira aparição.",
        ],
        tests: [
            { name: "um_trio_vira_tres_andares", input: '[["a", "b", "a"]]', expectedOutput: '{"a": {"b": {"a": 1}}}' },
            { name: "trios_repetidos_acumulam", input: '[["a", "b", "c", "a", "b", "c"]]', expectedOutput: '{"a": {"b": {"c": 2}}, "b": {"c": {"a": 1}}, "c": {"a": {"b": 1}}}' },
            { name: "caminhos_se_separam", input: '[["a", "b", "x", "a", "b", "y"]]', expectedOutput: '{"a": {"b": {"x": 1, "y": 1}}, "b": {"x": {"a": 1}}, "x": {"a": {"b": 1}}}' },
            { name: "lista_curta_sem_trio", input: '[["a", "b"]]', expectedOutput: "{}" },
            { name: "lista_vazia_devolve_vazio", input: "[[]]", expectedOutput: "{}" },
        ],
        starterCode: `def contar_trigramas(tokens):
    # contar_trigramas(["a", "b", "a"]) devolve {"a": {"b": {"a": 1}}}.
    # TODO: acumular a contagem de cada trio vizinho
    return {}`,
    },
    {
        position: 9,
        trackName: "Geração",
        title: "A SLM treinada fala",
        guide: [{"type": "steps", "value": ["Comece a saída com os tokens de início e crie o sorteio com a seed recebida.", "Repita n vezes: olhe os pesos do contexto atual, que é o último token da saída.", "Sem pesos? Pare: beco sem saída.", "Transforme esses pesos em probabilidades com o softmax com temperatura.", "Sorteie o próximo token por essas probabilidades, na ordem em que aparecem, e guarde: ele vira o próximo contexto."]}, {"type": "text", "value": "O gerador completo do modelo treinado: a cada passo, os pesos do contexto viram probabilidades pelo softmax com temperatura, e o próximo token é sorteado por esses pesos com random.Random(seed) e .choices, na ordem em que os tokens aparecem no contexto. O sorteado entra na saída e vira o próximo contexto."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 5, "lesson": 4, "note": "A seed fixa que torna o sorteio reproduzível é o tema dessa aula sobre determinismo."}, {"type": "code", "value": "r = random.Random(15)\nfrios = [x / temperatura for x in opcoes.values()]\nden = sum(math.exp(x) for x in frios)\npesos_p = [math.exp(x) / den for x in frios]\nr.choices(list(opcoes), weights=pesos_p)[0]"}, {"type": "check", "ask": "Temperatura 0,1 deixaria a geração como?", "options": ["Quase determinística, cravando no token de maior peso", "Bem variada, explorando tokens raros", "Igual à temperatura 1, só mais lenta"], "answer": 0, "why": "Dividir por 0,1 multiplica as diferenças por 10: o softmax vai quase todo para o lado do maior logito. Temperatura perto de zero é o modelo de opinião firme."}],
        hints: ["Sem opções para o contexto, pare: beco sem saída.", "Liste tokens e pesos na ordem do dict: list(opcoes) e a lista de probabilidades na mesma ordem."],
        description: "Gerar texto com os pesos treinados, softmax com temperatura e seed fixa.",
        points: 5,
        entryPoint: "gerar_treinado",
        criteria: [
            "Começa pelos tokens de início e gera mais n sorteios.",
            "Cada sorteio usa o softmax com temperatura dos pesos do contexto.",
            "O sorteio usa random.Random(seed) e .choices com pesos, na ordem do dict.",
            "Contexto sem continuação para a geração.",
            "O último token gerado vira o contexto do próximo.",
        ],
        tests: [
            { name: "tres_tokens_seed_15", input: '[{"a": {"b": 2.0, "c": 0.0}, "b": {"a": 1.0}, "c": {"a": 1.0, "b": 1.0}}, ["a"], 3, 15, 1.0]', expectedOutput: '["a", "c", "a", "b"]' },
            { name: "quente_aventura_caminho_novo", input: '[{"a": {"b": 2.0, "c": 0.0}, "b": {"a": 1.0}, "c": {"a": 1.0, "b": 1.0}}, ["a"], 3, 15, 2.0]', expectedOutput: '["a", "c", "a", "c"]' },
            { name: "frio_crava_no_forte", input: '[{"a": {"b": 2.0, "c": 0.0}, "b": {"a": 1.0}, "c": {"a": 1.0, "b": 1.0}}, ["a"], 3, 15, 0.5]', expectedOutput: '["a", "b", "a", "b"]' },
            { name: "beco_sem_saida_para_antes", input: '[{"a": {"b": 1.0}}, ["b"], 5, 1, 1.0]', expectedOutput: '["b"]' },
            { name: "mesma_seed_mesmo_caminho", input: '[{"a": {"b": 2.0, "c": 0.0}, "b": {"a": 1.0}, "c": {"a": 1.0, "b": 1.0}}, ["a"], 3, 15, 1.0]', expectedOutput: '["a", "c", "a", "b"]' },
        ],
        starterCode: `import math
import random

def gerar_treinado(pesos, inicio, n, seed, temperatura):
    # A cada passo: softmax com temperatura dos pesos do contexto, sorteio
    # ponderado com random.Random(seed) e .choices na ordem do dict. Sem
    # opcoes, pare. O token sorteado entra na saida e vira o proximo contexto.
    # TODO: implementar a geracao
    return list(inicio)`,
    },
    {
        position: 10,
        trackName: "Dois tokens",
        title: "A SLM lembra de dois tokens",
        guide: [{"type": "steps", "value": ["Comece a saída com os tokens de início e crie o sorteio com a seed.", "A cada passo, o contexto são os dois últimos tokens da saída.", "As opções ficam dois andares abaixo: primeiro token, depois o segundo. Sem opções? Pare.", "Transforme os pesos em probabilidades (softmax com temperatura) e sorteie o próximo token, na ordem em que aparecem.", "Guarde o sorteado na saída: a janela de dois tokens desliza."]}, {"type": "text", "value": "A contagem de trigramas da task 8 vira geração: o contexto agora são os DOIS últimos tokens, e as opções moram um andar abaixo, em pesos[c1][c2]. O resto é o gerador da task anterior: softmax com temperatura, sorteio ponderado com random.Random(seed) e .choices na ordem do dict, e o sorteado entra na saída empurrando a janela de contexto."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 4, "lesson": 1, "note": "Dois tokens de contexto é uma janela de contexto minúscula; a aula mostra o papel da janela nos modelos reais."}, {"type": "code", "value": "c1, c2 = saida[-2], saida[-1]\nopcoes = pesos.get(c1, {}).get(c2, {})"}],
        hints: ["O contexto desliza: a cada passo, os dois últimos tokens da saída são a nova chave.", "Sem opções para o par de contexto, pare: beco sem saída, igual à task anterior."],
        description: "Gerar olhando dois tokens de contexto: a memória que o trigrama dá ao modelo.",
        points: 5,
        entryPoint: "gerar_trigrama",
        criteria: [
            "Começa pelos tokens de início e gera mais n sorteios.",
            "O contexto de cada passo são os dois últimos tokens da saída.",
            "As opções vêm do segundo andar: pesos do primeiro token, do segundo, do próximo.",
            "O sorteio usa random.Random(seed) e .choices com pesos, na ordem do dict.",
            "Par de contexto sem continuação para a geração.",
        ],
        tests: [
            { name: "dois_tokens_de_contexto_seed_8", input: '[{"a": {"b": {"c": 2.0, "a": 1.0}, "c": {"b": 1.0, "c": 2.0}}, "b": {"c": {"a": 1.0, "b": 1.0}, "a": {"b": 2.0, "c": 1.0}}, "c": {"a": {"b": 2.0, "c": 1.0}, "b": {"a": 1.0, "b": 2.0}}}, ["a", "b"], 4, 8, 1.0]', expectedOutput: '["a", "b", "c", "b", "a", "b"]' },
            { name: "quente_aventura_outro_caminho", input: '[{"a": {"b": {"c": 2.0, "a": 1.0}, "c": {"b": 1.0, "c": 2.0}}, "b": {"c": {"a": 1.0, "b": 1.0}, "a": {"b": 2.0, "c": 1.0}}, "c": {"a": {"b": 2.0, "c": 1.0}, "b": {"a": 1.0, "b": 2.0}}}, ["a", "b"], 4, 8, 2.0]', expectedOutput: '["a", "b", "c", "b", "a", "c"]' },
            { name: "frio_crava_no_forte", input: '[{"a": {"b": {"c": 2.0, "a": 1.0}, "c": {"b": 1.0, "c": 2.0}}, "b": {"c": {"a": 1.0, "b": 1.0}, "a": {"b": 2.0, "c": 1.0}}, "c": {"a": {"b": 2.0, "c": 1.0}, "b": {"a": 1.0, "b": 2.0}}}, ["a", "b"], 4, 8, 0.5]', expectedOutput: '["a", "b", "c", "b", "b"]' },
            { name: "contexto_nunca_visto_para", input: '[{"a": {"b": {"c": 1.0}}}, ["x", "y"], 5, 1, 1.0]', expectedOutput: '["x", "y"]' },
            { name: "mesma_seed_mesmo_caminho", input: '[{"a": {"b": {"c": 2.0, "a": 1.0}, "c": {"b": 1.0, "c": 2.0}}, "b": {"c": {"a": 1.0, "b": 1.0}, "a": {"b": 2.0, "c": 1.0}}, "c": {"a": {"b": 2.0, "c": 1.0}, "b": {"a": 1.0, "b": 2.0}}}, ["a", "b"], 4, 8, 1.0]', expectedOutput: '["a", "b", "c", "b", "a", "b"]' },
        ],
        starterCode: `import math
import random

def gerar_trigrama(pesos, inicio, n, seed, temperatura):
    # Igual ao gerador da task anterior, mas o contexto sao os DOIS ultimos
    # tokens: as opcoes moram em pesos[c1][c2]. Sem opcoes, pare.
    # TODO: implementar a geracao com dois tokens de contexto
    return list(inicio)`,
    },
    {
        position: 11,
        trackName: "Avaliação",
        title: "O modelo se avalia",
        guide: [{"type": "steps", "value": ["Texto com um token só não tem o que medir: devolva 1.0.", "Percorra o texto da segunda posição em diante.", "Em cada posição, o token anterior é o contexto e o token atual é o alvo.", "Transforme os pesos do contexto em probabilidades (softmax com temperatura) e calcule a perda do alvo: menos o log da probabilidade dele.", "Tire a média das perdas, aplique exp e arredonde para 4 casas."]}, {"type": "text", "value": "O experimento de fechamento: aplicar a perplexidade da task 7 ao próprio modelo treinado. Percorra o texto gerado da segunda posição em diante; em cada passo, o token anterior é o contexto, o softmax com temperatura transforma os pesos dele em probabilidades, e a perda é o menos log da probabilidade do token que veio de fato. A média das perdas passada pelo exp é a perplexidade do modelo sobre aquele texto."}, {"type": "lesson", "trail": "Fundamentos de LLMs", "module": 1, "lesson": 4, "note": "A perda média que você calcula é a loss de treino que essa aula mostra sendo minimizada nos LLMs reais."}, {"type": "code", "value": "# pesos {\"a\": {\"a\": 0.0, \"b\": 2.0}}: P(b|a) = 0.88\n# texto [\"a\", \"b\"]: perda -ln(0.88) = 0.127"}, {"type": "check", "ask": "Seu modelo termina com perplexidade 1,2 sobre um texto. O que isso diz sobre ele?", "options": ["Ele erra 1,2 tokens por frase", "Ele fica quase sem dúvida sobre o próximo token", "Ele tem um vocabulário de 1,2 tokens"], "answer": 1, "why": "Perplexidade perto de 1 é quase onisciente: entre 1 e 2 portas, muito perto de uma só. É o sinal de um modelo confiante e certo."}],
        hints: ["Percorra da segunda posição em diante: a anterior é o contexto e a atual é o alvo.", "Texto de um token não tem pares pra medir: devolva 1.0, nada aconteceu ainda."],
        description: "O fechamento: a perplexidade da task 7 aplicada ao próprio modelo, sobre um texto.",
        points: 5,
        entryPoint: "perplexidade_do_modelo",
        criteria: [
            "Cada posição a partir da segunda olha o token anterior como contexto.",
            "As probabilidades vêm do softmax com temperatura dos pesos do contexto.",
            "A perda de cada posição é o menos log da probabilidade do token observado.",
            "O resultado é o exp da perda média, arredondado a 4 casas.",
            "Texto de um token devolve 1.0.",
        ],
        tests: [
            { name: "certeza_e_duvida_fecham_bonito", input: '[{"a": {"a": 0.0, "b": 2.0}, "b": {"a": 0.5}}, ["a", "b", "a"], 1.0]', expectedOutput: "1.0655" },
            { name: "temperatura_dois_amortece", input: '[{"a": {"a": 0.0, "b": 2.0}, "b": {"a": 0.5}}, ["a", "b", "a"], 2.0]', expectedOutput: "1.1696" },
            { name: "modelo_certeza_quase_onisciente", input: '[{"x": {"x": 5.0, "y": 0.0}}, ["x", "x"], 1.0]', expectedOutput: "1.0067" },
            { name: "modelo_sempre_errado_fica_caro", input: '[{"x": {"x": 5.0, "y": 0.0}, "y": {"x": 0.0, "y": 5.0}}, ["x", "y", "x"], 1.0]', expectedOutput: "149.4132" },
            { name: "saida_de_um_token_nao_tem_o_que_medir", input: '[{"a": {"a": 0.0, "b": 2.0}, "b": {"a": 0.5}}, ["a"], 1.0]', expectedOutput: "1.0" },
        ],
        starterCode: `import math

def perplexidade_do_modelo(pesos, saida, temperatura):
    # Da segunda posicao em diante: o token anterior e o contexto, o atual e
    # o alvo. Perda -ln(P), media, exp, round 4.
    # TODO: avaliar o modelo sobre o texto
    return 1.0`,
    },
];

async function seed() {
    const [existing] = await db.select().from(sprints).where(eq(sprints.slug, SLUG));
    const endsAt = new Date(Date.now() + END_MS);
    let sprintId: string;
    if (!existing) {
        const [created] = await db
            .insert(sprints)
            .values({ slug: SLUG, product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", recommendedTrail: "Machine Learning", endsAt, position: 5, published: true })
            .returning();
        sprintId = created.id;
        console.log(`Sprint criada: ${created.product}`);
    } else {
        sprintId = existing.id;
        await db
            .update(sprints)
            .set({ product: PRODUCT, summary: SUMMARY, area: AREA, language: "python", recommendedTrail: "Machine Learning", endsAt, published: true })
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
                .values({ sprintId, tag: "PYTHON · V2", language: "python", kind: "function", ...taskFields })
                .returning();
            taskId = created.id;
        } else {
            taskId = row.id;
            await db
                .update(sprintTasks)
                .set({ ...taskFields, tag: "PYTHON · V2", language: "python", kind: "function" })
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
