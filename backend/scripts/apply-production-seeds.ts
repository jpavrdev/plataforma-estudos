// Roda, em ordem, os seeds de conteúdo que o deploy aplica em produção.
//
// O pipeline chama este script depois das migrations e antes de subir o backend
// novo, num container da imagem nova, então os seeds da release já estão aqui. A
// lista inteira roda em todo deploy, por isso só entra seed idempotente. Os
// atualizadores de banco de simulado (atualizar-*.ts) ficam de fora: apagam
// respostas de tentativas e pedem backup antes, então continuam manuais.
//
// Release de conteúdo acrescenta os seeds dela antes de seed-detalhes-trilhas e
// seed-conquistas-trilhas, que dependem das trilhas já criadas.
//
// Rodar à mão: docker compose -f docker-compose.prod.yml exec -T backend node scripts/apply-production-seeds.ts
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const SEEDS = [
    "seed-trilha-csharp-dotnet.ts",
    "seed-trilha-mensageria-rabbitmq.ts",
    "seed-trilha-observabilidade.ts",
    "seed-trilha-aws-na-pratica.ts",
    "seed-trilha-machine-learning.ts",
    "seed-trilha-ml-na-pratica.ts",
    "seed-trilha-do-modelo-ao-produto.ts",
    "seed-trilha-aws-data-engineer.ts",
    "seed-trilha-aws-security.ts",
    "seed-simulado-dea-c01.ts",
    "seed-simulado-scs-c03.ts",
    "seed-sprint-python-aquecimento.ts",
    "seed-sprint-api-cadastro.ts",
    "seed-sprint-api-cadastro-go.ts",
    "seed-sprint-api-cadastro-kotlin.ts",
    "seed-sprint-pipeline-dados.ts",
    "seed-sprint-slm-do-zero.ts",
    "seed-sprint-slm-treino.ts",
    "seed-trilha-gcp-data-practitioner.ts",
    "seed-trilha-gcp-security-engineer.ts",
    "seed-simulado-gcp-adp.ts",
    "seed-simulado-gcp-pcse.ts",
    "seed-trilha-datadog.ts",
    "seed-simulado-datadog-fundamentals.ts",
    "seed-trilha-datadog-logs.ts",
    "seed-simulado-datadog-logs.ts",
    "seed-trilha-datadog-apm.ts",
    "seed-simulado-datadog-apm.ts",
    "seed-trilha-datadog-siem.ts",
    "seed-simulado-datadog-siem.ts",
    "seed-trilha-datadog-dbm.ts",
    "seed-simulado-datadog-dbm.ts",
    "seed-categorias-trilhas.ts",
    "seed-roadmap-engenharia-dados.ts",
    "apply-content-fixes.ts",
    "seed-detalhes-trilhas.ts",
    "seed-conquistas-trilhas.ts",
];

// Confere a lista inteira antes de rodar o primeiro, para um nome errado não
// deixar a release aplicada pela metade.
const faltando = SEEDS.filter((s) => !existsSync(path.join(import.meta.dirname, s)));
if (faltando.length > 0) {
    console.error(`Seeds não encontrados: ${faltando.join(", ")}`);
    process.exit(1);
}

for (const seed of SEEDS) {
    console.log(`==> ${seed}`);
    const r = spawnSync(process.execPath, [path.join(import.meta.dirname, seed)], {
        stdio: "inherit",
    });
    if (r.status !== 0) {
        console.error(
            `Seed falhou: ${seed} (${r.error?.message ?? `saída ${r.status ?? r.signal}`})`,
        );
        process.exit(1);
    }
}
console.log(`Seeds aplicados: ${SEEDS.length}.`);
