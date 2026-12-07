// Seed do simulado Datadog APM & Distributed Tracing Fundamentals (APM). Aditivo por enunciado: insere só as
// questões que ainda não existem. O banco vive em data/datadog-apm-questoes.ts.
//
// Rodar em dev:  node --env-file=.env scripts/seed-simulado-datadog-apm.ts
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend \
//                  node scripts/seed-simulado-datadog-apm.ts
import { db } from "../db.ts";
import { simulados, simuladoQuestions, simuladoOptions } from "../schema.ts";
import { eq, count } from "drizzle-orm";
import { QUESTOES } from "./data/datadog-apm-questoes.ts";

const SLUG = "datadog-apm";

async function seed() {
    let [simulado] = await db.select().from(simulados).where(eq(simulados.slug, SLUG));
    if (!simulado) {
        [simulado] = await db
            .insert(simulados)
            .values({
                slug: SLUG,
                name: "Datadog APM & Distributed Tracing Fundamentals",
                provider: "datadog",
                code: "APM",
                level: "Fundamentals",
                description: "Simulado no formato da prova Datadog APM & Distributed Tracing Fundamentals: 120 minutos, corte de 70%. Mistura resposta única e múltipla, cobrindo os quatro domínios oficiais (APM Fundamentals, Application Instrumentation, Insight Discovery e Troubleshooting Application using APM).",
                durationMinutes: 120,
                questionCount: 65,
                passPercent: 70,
                published: true,
            })
            .returning();
        console.log(`Simulado criado: ${simulado.slug}`);
    }
    await db
        .update(simulados)
        .set({
            provider: "datadog",
            code: "APM",
            level: "Fundamentals",
            durationMinutes: 120,
            questionCount: 65,
            passPercent: 70,
        })
        .where(eq(simulados.id, simulado.id));

    const [{ n }] = await db
        .select({ n: count() })
        .from(simuladoQuestions)
        .where(eq(simuladoQuestions.simuladoId, simulado.id));
    const jaExistem = new Set(
        (
            await db
                .select({ statement: simuladoQuestions.statement })
                .from(simuladoQuestions)
                .where(eq(simuladoQuestions.simuladoId, simulado.id))
        ).map((r) => r.statement),
    );
    const novas = QUESTOES.filter((q) => !jaExistem.has(q.statement));
    if (novas.length === 0) {
        console.log(`Simulado já tem ${n} questões, nada a fazer.`);
        return;
    }

    for (const q of novas) {
        const [questao] = await db
            .insert(simuladoQuestions)
            .values({
                simuladoId: simulado.id,
                statement: q.statement,
                explanation: q.explanation,
                topic: q.topic,
                domain: q.domain,
            })
            .returning();
        await db.insert(simuladoOptions).values(
            q.options.map(([text, isCorrect], idx) => ({
                questionId: questao.id,
                text,
                isCorrect,
                position: idx + 1,
            })),
        );
    }
    console.log(`Seed: ${novas.length} questões novas inseridas (${QUESTOES.length} no banco).`);
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error("Falha no seed:", e);
        process.exit(1);
    });
