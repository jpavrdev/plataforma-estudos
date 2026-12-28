# Runner de desafios

Serviço interno que executa o código enviado nos desafios de forma isolada. O backend
público nunca fala com o Docker: ele chama `POST http://runner:8080/run` e o runner sobe
um container efêmero por submissão.

## Fluxo

1. Backend envia `{ language, code, stdins: string[] }`.
2. O runner sobe um container da imagem da linguagem (`desafio-js`, `desafio-python`),
   passa `{ code, stdins, caseTimeoutMs }` pelo stdin e lê o resultado do stdout.
3. Cada imagem tem um _harness_ que roda o código uma vez por entrada e devolve
   `{ compileOutput, results: [{ stdout, stderr, exitCode, timedOut }] }`.

## Isolamento

Cada container roda com: `--network none`, memória/CPU/pids limitados, usuário não-root,
`--read-only` + tmpfs, `--cap-drop ALL` e `--security-opt no-new-privileges`. A concorrência
é limitada por `MAX_CONCURRENT`. Em produção, defina `RUNNER_RUNTIME=runsc` para rodar os
containers de execução sob gVisor (isolamento de kernel).

## Setup

```bash
bash runner/build-images.sh   # constrói as imagens desafio-* no daemon
docker compose up -d runner
```

## Go

A imagem `desafio-go` compila o programa uma vez (`go build`) e roda o binário por caso. No
modo function, um driver chama a função pelo nome com reflexão, convertendo cada argumento
pro tipo declarado do parâmetro; o prelude importa os pacotes básicos (fmt, strings, strconv,
math, sort, errors, unicode, encoding/json) e os marca como usados, então o código do aluno
não escreve imports.

## Kotlin

A imagem `desafio-kotlin` compila o arquivo do aluno uma vez com o compilador oficial (versão e
checksum fixados no Dockerfile) e roda cada caso numa JVM própria. Só o formato de função: o
aluno escreve funções de topo no arquivo `Solution.kt`, e um driver pré-compilado chama a
função pelo nome, convertendo os argumentos JSON para os tipos declarados nos parâmetros.
Números inteiros chegam como `Int` quando cabem, então comparam igual aos literais do código.
O que o aluno imprime vai para o stderr; o stdout fica só com o retorno.

Como a imagem compartilha o `gson.jar` com a do Java, ela nasce a partir de `runner/images`:

```bash
docker build -t desafio-kotlin -f kotlin/Dockerfile runner/images
```

## C#

Fora por enquanto. Para adicionar: criar `images/csharp` (harness que compila uma vez e
roda por caso), registrar em `server.mjs` (`LIMITS`), no schema de execução do backend e no
seletor do front. O enum `challenge_language` do banco já reserva o valor `csharp`.
