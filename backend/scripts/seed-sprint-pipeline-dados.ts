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
        trackName: "Parse",
        title: "Dividir uma linha de CSV",
        guide: [{"type": "steps", "value": ["Primeiro o caso especial: linha vazia, ou só com espaços, devolve lista vazia.", "Quebre a linha nas vírgulas, gerando uma lista de campos.", "Tire os espaços das pontas de cada campo.", "Devolva a lista limpa. Campo vazio no meio (\",,\") continua na lista como \"\"."]}, {"type": "text", "value": "CSV é texto separado por vírgulas. str.split(\",\") quebra a linha nos campos e .strip() tira os espaços das pontas de cada um. Só cuidado com um caso: linha vazia devolve lista vazia, e \"\".split(\",\") devolve [\"\"]."}, {"type": "code", "value": "\" a , b \".split(\",\")   # [\" a \", \" b \"]\n\" a \".strip()          # \"a\""}],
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
        guide: [{"type": "steps", "value": ["String vazia vira None: resolva isso antes de qualquer tentativa.", "Se o valor já é número (int ou float), devolva como veio.", "Tente transformar em int; se não conseguir, tente float.", "Se nenhum dos dois deu certo, é texto: devolva a string original."]}, {"type": "text", "value": "Números chegam como texto do CSV. int(\"31\") vira 31 e float(\"3.5\") vira 3.5, mas int(\"ana\") explode com ValueError: daí o try/except pra tentar int, depois float, e desistir por último."}, {"type": "code", "value": "try:\n    return int(valor)\nexcept ValueError:\n    pass"}],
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
        guide: [{"type": "steps", "value": ["Olhe o operador recebido: ele decide qual comparação usar.", "eq fica quem tem o campo igual ao valor; gt, quem tem maior; lt, quem tem menor.", "contains fica quem tem o valor dentro do campo, comparando os dois como texto.", "Operador que não é nenhum desses: devolva lista vazia, sem erro."]}, {"type": "text", "value": "Filtrar é escolher quem fica. Uma lista comprehension com a condição certa resolve: [r for r in registros if condição]. Cada operador é uma condição: == pra eq, > pra gt, < pra lt e \"parte\" in texto pra contains."}, {"type": "code", "value": "[r for r in registros if r.get(\"idade\") > 25]        # gt\n[r for r in registros if \"ana\" in r.get(\"nome\", \"\")]  # contains"}],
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
        guide: [{"type": "steps", "value": ["Comece com um dicionário vazio para as somas.", "Percorra os registros. Em cada um, o valor do campo da chave diz em que grupo ele entra.", "Some o valor do campo pedido no total daquele grupo, começando do 0 quando o grupo aparece pela primeira vez.", "Devolva o dicionário. Ele já fica na ordem de chegada dos grupos; não reordene."]}, {"type": "text", "value": "Agregação é um dicionário acumulando somas: a chave é o valor da coluna agrupada e o número vai somando. dict.get(chave, 0) devolve 0 quando a chave ainda não existe, que é o truque do acumulador."}, {"type": "code", "value": "totais = {}\ntotais[\"SP\"] = totais.get(\"SP\", 0) + 10   # 10\ntotais[\"SP\"] = totais.get(\"SP\", 0) + 7    # 17"}],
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
        guide: [{"type": "steps", "value": ["O total é a quantidade de registros da lista.", "Lista vazia? Devolva total 0 e média None agora, antes de qualquer divisão.", "Some as idades e divida pelo total.", "Arredonde a média para uma casa decimal e devolva o dicionário com total e media_idade."]}, {"type": "text", "value": "O relatório fecha com total e média. O total é len(registros). A média é a soma das idades dividida pelo total, com round(..., 1) pra deixar uma casa. Lista vazia tem média None e total 0: cuide da divisão por zero."}, {"type": "code", "value": "round((30 + 31) / 2, 1)   # 30.5"}],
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

    {
        position: 6,
        trackName: "Ordenar",
        title: "Ordenar os registros",
        guide: [{"type": "steps", "value": ["Use a ordenação do Python (sorted), que devolve uma lista nova.", "Diga qual campo manda na ordem: a chave de cada registro é o valor da coluna pedida.", "Devolva a lista ordenada, em ordem crescente. Não reescreva a lista recebida."]}, {"type": "text", "value": "Relatório pede ordem. sorted() aceita uma função de chave com key=: ela recebe o registro e devolve o campo que manda na ordem. E a ordenação do Python é estável: empate mantém a ordem original, o que salva relatórios com chaves repetidas."}, {"type": "code", "value": "sorted(registros, key=lambda r: r[\"idade\"])\n# o registro inteiro viaja; a chave so decide a ordem"}],
        hints: ["lambda r: r[coluna] devolve o campo certo pra qualquer coluna.", "Não reescreva a lista recebida: devolva a lista nova do sorted()."],
        description: "Ordenar a tabela por qualquer coluna, mantendo a ordem original nos empates.",
        points: 3,
        entryPoint: "ordenar_por",
        criteria: [
            "A ordem segue a coluna pedida, crescente.",
            "Empates mantêm a ordem original.",
            "O registro inteiro viaja, não só a chave.",
            "Lista vazia devolve lista vazia.",
            "A lista recebida não é alterada.",
        ],
        tests: [
            { name: "ordena_por_idade", input: "[[{\"nome\": \"ana\", \"idade\": 31}, {\"nome\": \"bia\", \"idade\": 22}, {\"nome\": \"caio\", \"idade\": 27}], \"idade\"]", expectedOutput: "[{\"nome\": \"bia\", \"idade\": 22}, {\"nome\": \"caio\", \"idade\": 27}, {\"nome\": \"ana\", \"idade\": 31}]" },
            { name: "empate_mantem_a_ordem", input: "[[{\"nome\": \"ana\", \"nota\": 8}, {\"nome\": \"bia\", \"nota\": 8}, {\"nome\": \"caio\", \"nota\": 5}], \"nota\"]", expectedOutput: "[{\"nome\": \"caio\", \"nota\": 5}, {\"nome\": \"ana\", \"nota\": 8}, {\"nome\": \"bia\", \"nota\": 8}]" },
            { name: "ordena_por_nome", input: "[[{\"nome\": \"caio\"}, {\"nome\": \"ana\"}, {\"nome\": \"bia\"}], \"nome\"]", expectedOutput: "[{\"nome\": \"ana\"}, {\"nome\": \"bia\"}, {\"nome\": \"caio\"}]" },
            { name: "lista_vazia", input: "[[], \"idade\"]", expectedOutput: "[]" },
            { name: "um_registro_continua", input: "[[{\"nome\": \"ana\", \"idade\": 31}], \"idade\"]", expectedOutput: "[{\"nome\": \"ana\", \"idade\": 31}]" },
        ],
        starterCode: `def ordenar_por(registros, coluna):
    # ordenar por qualquer coluna, crescente e estavel.
    # TODO: ordenar pela coluna
    return registros`,
    },
    {
        position: 7,
        trackName: "Limpeza",
        title: "Linhas sem buracos",
        guide: [{"type": "steps", "value": ["Percorra a lista e olhe os valores de cada registro.", "Um registro é linha completa se nenhum valor é None e nenhum é string vazia.", "Zero é valor válido: linha com 0 fica.", "Devolva só as linhas completas, na ordem original."]}, {"type": "text", "value": "Dado do mundo real tem buraco: campo None, campo vazio. A decisão do time é a mais simples e honesta: linha com qualquer buraco sai fora, porque média com valor inventado mente. Um dicionário expõe os valores com .values()."}, {"type": "lesson", "trail": "Dados para Produto", "module": 4, "lesson": 4, "note": "Qualidade dos dados decide o que a análise pode prometer; a aula trata exatamente o que fazer com dado faltante."}, {"type": "check", "ask": "Por que jogar a linha inteira fora, em vez de só ignorar o campo vazio?", "options": ["Porque linha pela metade mistura populações diferentes na mesma conta", "Porque economiza memória", "Porque campo vazio corrói os demais campos"], "answer": 0, "why": "Ignorar só o campo conta a pessoa em algumas métricas e não em outras; a mesma base passa a responder coisas diferentes. Sair da base mantém todas as contas sobre as mesmas pessoas."}],
        hints: ["O teste de linha boa: nenhum valor é None e nenhum é string vazia.", "Zero NÃO é ausente: é um valor válido medido."],
        description: "Tirar da base as linhas com campo faltante, mantendo as completas.",
        points: 3,
        entryPoint: "sem_ausentes",
        criteria: [
            "Linha com None em qualquer campo sai.",
            "Linha com string vazia em qualquer campo sai.",
            "Zero é valor válido e fica.",
            "Linhas completas se mantêm na ordem original.",
            "Lista vazia devolve lista vazia.",
        ],
        tests: [
            { name: "tira_linha_com_none", input: "[[{\"a\": 1}, {\"a\": null}, {\"a\": 2}]]", expectedOutput: "[{\"a\": 1}, {\"a\": 2}]" },
            { name: "tira_linha_com_vazio", input: "[[{\"a\": 1}, {\"a\": \"\"}]]", expectedOutput: "[{\"a\": 1}]" },
            { name: "tudo_ok_mantem_tudo", input: "[[{\"a\": 1}, {\"a\": 2}]]", expectedOutput: "[{\"a\": 1}, {\"a\": 2}]" },
            { name: "campo_zero_nao_e_ausente", input: "[[{\"a\": 0}, {\"a\": 1}]]", expectedOutput: "[{\"a\": 0}, {\"a\": 1}]" },
            { name: "lista_vazia", input: "[[]]", expectedOutput: "[]" },
        ],
        starterCode: `def sem_ausentes(registros):
    # Linha com None ou "" em qualquer campo nao entra.
    # TODO: filtrar as linhas completas
    return registros`,
    },
    {
        position: 8,
        trackName: "Duplicatas",
        title: "Deduplicar a base",
        guide: [{"type": "steps", "value": ["Crie um conjunto vazio para guardar as chaves que já passaram.", "Percorra os registros na ordem. De cada um, tire o valor do campo pedido: é a chave.", "Chave nunca vista? O registro entra na resposta e a chave vai para o conjunto.", "Chave repetida? O registro fica de fora: vale a primeira ocorrência."]}, {"type": "text", "value": "Importação dupla é clássico: o mesmo registro aparece duas vezes e o relatório conta gente demais. A regra da deduplicação: pra cada valor da chave, vale a PRIMEIRA ocorrência; as demais saem. Um set de vistos guarda quem já passou."}, {"type": "check", "ask": "Por que manter a primeira ocorrência e não a última?", "options": ["Porque preserva a ordem de chegada, um critério determinístico usado no resto do produto", "Porque a última costuma estar desatualizada", "Tanto faz, é sorteio"], "answer": 0, "why": "Manter a primeira é determinístico, preserva a ordem de chegada e é o mesmo contrato de outras partes do produto: quem viu primeiro, ficou."}],
        hints: ["vistos = set() antes do laço; vistos.add(chave) depois de copiar a linha.", "A chave é o valor do campo pedido em cada registro."],
        description: "Manter só a primeira ocorrência de cada valor da chave.",
        points: 3,
        entryPoint: "deduplicar",
        criteria: [
            "Chave repetida mantém a primeira ocorrência.",
            "Linhas sem repetição ficam todas.",
            "A ordem das mantidas é a original.",
            "A chave pode ser qualquer valor, até None.",
            "Lista vazia devolve lista vazia.",
        ],
        tests: [
            { name: "mantem_a_primeira", input: "[[{\"id\": 1, \"email\": \"a@x.com\"}, {\"id\": 2, \"email\": \"a@x.com\"}, {\"id\": 3, \"email\": \"b@x.com\"}], \"email\"]", expectedOutput: "[{\"id\": 1, \"email\": \"a@x.com\"}, {\"id\": 3, \"email\": \"b@x.com\"}]" },
            { name: "sem_duplicata_mantem_tudo", input: "[[{\"id\": 1}, {\"id\": 2}], \"id\"]", expectedOutput: "[{\"id\": 1}, {\"id\": 2}]" },
            { name: "tres_da_mesma_chave", input: "[[{\"id\": 1, \"k\": \"x\"}, {\"id\": 2, \"k\": \"x\"}, {\"id\": 3, \"k\": \"x\"}], \"k\"]", expectedOutput: "[{\"id\": 1, \"k\": \"x\"}]" },
            { name: "lista_vazia", input: "[[], \"id\"]", expectedOutput: "[]" },
            { name: "chave_none_conta_como_valor", input: "[[{\"k\": null}, {\"k\": null}], \"k\"]", expectedOutput: "[{\"k\": null}]" },
        ],
        starterCode: `def deduplicar(registros, coluna):
    # Manter so a primeira ocorrencia de cada valor da coluna.
    # TODO: deduplicar pela chave
    return registros`,
    },
    {
        position: 9,
        trackName: "Média",
        title: "Média por grupo",
        guide: [{"type": "steps", "value": ["Percorra os registros guardando duas coisas por grupo: a soma da coluna e quantas linhas já somaram.", "No fim, para cada grupo, divida a soma pela quantidade.", "Arredonde para uma casa decimal e devolva o dicionário, na ordem em que os grupos apareceram."]}, {"type": "text", "value": "A soma do agrupamento ganha um divisor: a média por grupo. Duas contas por chave, soma e quantidade, andam juntas no dicionário; no fim, soma dividido pela quantidade com round de uma casa, o contrato do relatório."}, {"type": "lesson", "trail": "Dados para Produto", "module": 1, "lesson": 4, "note": "Contadores, taxas e razões: a média por grupo é a razão entre dois contadores, o tema da aula."}],
        hints: ["Guarde os pares de soma e quantidade por chave e divida no final.", "Ordem dos grupos: primeira aparição, como no agrupar e somar."],
        description: "A média de uma coluna para cada valor do grupo, com uma casa decimal.",
        points: 5,
        entryPoint: "media_por_grupo",
        criteria: [
            "Cada grupo devolve a média da coluna.",
            "A média vem com uma casa decimal.",
            "A ordem dos grupos segue a primeira aparição.",
            "Grupo com uma linha devolve o próprio valor.",
            "Lista vazia devolve dicionário vazio.",
        ],
        tests: [
            { name: "dois_grupos", input: "[[{\"time\": \"a\", \"pts\": 10}, {\"time\": \"a\", \"pts\": 20}, {\"time\": \"b\", \"pts\": 5}], \"time\", \"pts\"]", expectedOutput: "{\"a\": 15.0, \"b\": 5.0}" },
            { name: "media_exata_uma_casa", input: "[[{\"time\": \"a\", \"pts\": 1}, {\"time\": \"a\", \"pts\": 2}], \"time\", \"pts\"]", expectedOutput: "{\"a\": 1.5}" },
            { name: "um_grupo_so", input: "[[{\"time\": \"a\", \"pts\": 7}], \"time\", \"pts\"]", expectedOutput: "{\"a\": 7.0}" },
            { name: "arredonda_para_baixo", input: "[[{\"time\": \"a\", \"pts\": 1}, {\"time\": \"a\", \"pts\": 1}, {\"time\": \"a\", \"pts\": 2}], \"time\", \"pts\"]", expectedOutput: "{\"a\": 1.3}" },
            { name: "lista_vazia", input: "[[], \"time\", \"pts\"]", expectedOutput: "{}" },
        ],
        starterCode: `def media_por_grupo(registros, grupo, coluna):
    # Media da coluna por valor do grupo, com uma casa decimal.
    # TODO: somar, contar e dividir por grupo
    return {}`,
    },
    {
        position: 10,
        trackName: "Tabela",
        title: "Ler a tabela inteira",
        guide: [{"type": "steps", "value": ["Separe o texto em linhas e descarte as vazias, inclusive as que só têm espaços.", "Não sobrou linha nenhuma? Devolva lista vazia.", "A primeira linha é o cabeçalho: os nomes das colunas.", "Cada linha seguinte vira um registro: cada valor tipado (com a função da task 2) e casado com o nome da coluna.", "Devolva a lista de registros."]}, {"type": "text", "value": "O fechamento do pipeline: texto CSV inteiro vira tabela de verdade. A primeira linha é o cabeçalho, que nomeia as colunas; as demais viram dicionários campo pra valor, com o valor já tipado pela função da task de tipos. Linha vazia no meio não existe pra gente."}, {"type": "lesson", "trail": "Dados para Produto", "module": 6, "lesson": 1, "note": "Da pergunta ao dado: toda tabela começa decidindo o que cada linha significa, o ponto de partida da aula."}, {"type": "code", "value": "header = linha0.split(\",\")\\nregistro = dict(zip(header, valores))"}],
        hints: ["Filtre as linhas vazias antes de tudo: if linha.strip() != ''.", "Cada registro casa cabeçalho com valores: dict(zip(header, valores_tipados))."],
        description: "O pipeline completo: CSV em texto vira lista de registros tipados.",
        points: 5,
        entryPoint: "ler_tabela",
        criteria: [
            "A primeira linha nomeia as colunas.",
            "Cada linha restante vira um dicionário.",
            "Os valores chegam tipados: int, float ou None.",
            "Linha vazia no meio é ignorada.",
            "Só cabeçalho, ou texto vazio, devolve lista vazia.",
        ],
        tests: [
            { name: "duas_linhas_dois_campos", input: "[\"nome,idade\\nana,31\\nbia,22\"]", expectedOutput: "[{\"nome\": \"ana\", \"idade\": 31}, {\"nome\": \"bia\", \"idade\": 22}]" },
            { name: "tipos_aplicados", input: "[\"a,b\\n1,2.5\\nx,y\"]", expectedOutput: "[{\"a\": 1, \"b\": 2.5}, {\"a\": \"x\", \"b\": \"y\"}]" },
            { name: "linha_vazia_no_meio_ignorada", input: "[\"a,b\\n1,2\\n\\n3,4\"]", expectedOutput: "[{\"a\": 1, \"b\": 2}, {\"a\": 3, \"b\": 4}]" },
            { name: "so_header_devolve_vazio", input: "[\"a,b\"]", expectedOutput: "[]" },
            { name: "texto_vazio_devolve_vazio", input: "[\"\"]", expectedOutput: "[]" },
        ],
        starterCode: `def ler_tabela(texto):
    # Primeira linha e o header; as demais viram dicts com valores tipados.
    # TODO: montar a tabela inteira
    return []`,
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
