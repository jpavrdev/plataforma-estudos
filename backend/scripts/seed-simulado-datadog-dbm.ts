// Seed do simulado Datadog Database Monitoring Fundamentals (DBM). Aditivo por enunciado: insere só as
// questões que ainda não existem. O banco vive em data/datadog-dbm-questoes.ts.
//
// Rodar em dev:  node --env-file=.env scripts/seed-simulado-datadog-dbm.ts
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend \
//                  node scripts/seed-simulado-datadog-dbm.ts
import { db } from "../db.ts";
import { simulados, simuladoQuestions, simuladoOptions } from "../schema.ts";
import { eq, count } from "drizzle-orm";
import { QUESTOES } from "./data/datadog-dbm-questoes.ts";

const SLUG = "datadog-dbm";

async function seed() {
    let [simulado] = await db.select().from(simulados).where(eq(simulados.slug, SLUG));
    if (!simulado) {
        [simulado] = await db
            .insert(simulados)
            .values({
                slug: SLUG,
                name: "Datadog Database Monitoring Fundamentals",
                provider: "datadog",
                code: "DBM",
                level: "Fundamentals",
                description: "Simulado no formato da prova Datadog Database Monitoring Fundamentals: 120 minutos, corte de 70%. Mistura resposta única e múltipla, cobrindo os cinco domínios oficiais do exame.",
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
            code: "DBM",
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
