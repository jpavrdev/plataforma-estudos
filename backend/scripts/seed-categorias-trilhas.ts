// Cria as tags de categoria e as associa às trilhas (idempotente). Reaproveita o
// sistema de tags que já existe (tabela tags + trail_tags), sem migração.
//
// Rodar em prod: docker compose -f docker-compose.prod.yml exec -T backend node scripts/seed-categorias-trilhas.ts
import { db } from "../db.ts";
import { trails, tags, trailTags } from "../schema.ts";
import { eq } from "drizzle-orm";

const MAPA: Record<string, string[]> = {
    "AWS CLF-C02": ["Nuvem"],
    "AWS DVA-C02": ["Nuvem"],
    "AWS Data Engineer Associate": ["Nuvem", "Dados"],
    "Google Cloud Associate Data Practitioner": ["Nuvem", "Dados"],
    "Datadog APM & Distributed Tracing Fundamentals": ["Observabilidade"],
    "Datadog Cloud SIEM for AWS Fundamentals": ["Observabilidade"],
    "Datadog Database Monitoring Fundamentals": ["Observabilidade"],
    "Datadog Fundamentals": ["Observabilidade"],
    "Datadog Log Management Fundamentals": ["Observabilidade"],
    "Google Cloud Professional Security Engineer": ["Nuvem", "Cibersegurança"],
    "AWS Security Specialty": ["Nuvem", "Cibersegurança"],
    "AZURE AZ-900": ["Nuvem"],
    "AZURE DP-900": ["Nuvem", "Dados"],
    "SQL para Dados": ["Dados"],
    "AZURE AI-900": ["Nuvem", "IA"],
    "AZURE AI-901": ["Nuvem", "IA"],
    "AZURE SC-900": ["Nuvem", "Cibersegurança"],
    "AZURE AZ-104": ["Nuvem"],
    "AWS AI Practitioner": ["Nuvem", "IA"],
    "Fundamentos de LLMs": ["IA"],
    "Aplicações com LLMs": ["IA"],
    "RAG na Prática": ["IA"],
    "Agentes de IA": ["IA"],
    "LLMs em Produção": ["IA"],
    "C++": ["Sistemas"],
    "Por Dentro da Máquina": ["Sistemas"],
    "C++ Moderno": ["Sistemas"],
    "Sistemas Operacionais e Concorrência": ["Sistemas"],
    "Compiladores e Toolchain": ["Sistemas"],
    "Sistemas de Tempo Real": ["Sistemas"],
    "Embarcados na Prática": ["Sistemas"],
    "Fundamentos de Produto": ["Produto"],
    "Ágil e Delivery na Prática": ["Produto"],
    "Dados para Produto": ["Produto"],
    "Discovery e Pesquisa": ["Produto"],
    "Estratégia e Priorização": ["Produto"],
    "Produto na Prática": ["Produto"],
    HTML: ["Front-end"],
    CSS: ["Front-end"],
    JavaScript: ["Front-end"],
    "UI/UX Design": ["Front-end"],
    "Fundamentos de Cibersegurança": ["Cibersegurança"],
    "Ameaças e Ataques na Prática": ["Cibersegurança"],
    "Defesa e o SOC": ["Cibersegurança"],
    "Pentest com Método": ["Cibersegurança"],
    "Segurança em Nuvem e Identidade": ["Cibersegurança", "Nuvem"],
    "Segurança de Aplicações Web": ["Cibersegurança", "Front-end"],
    "ISC2 Certified in Cybersecurity (CC)": ["Cibersegurança"],
    "Fundamentos de QA": ["QA"],
    "Testes e Qualidade": ["QA"],
    "Testes E2E com Cypress e Playwright": ["QA", "Front-end"],
    "ISTQB CTFL": ["QA"],
};

async function seed() {
    const nomes = [...new Set(Object.values(MAPA).flat())];
    const idPorTag = new Map<string, string>();
    for (const nome of nomes) {
        let [tag] = await db.select().from(tags).where(eq(tags.name, nome));
        if (!tag) {
            [tag] = await db.insert(tags).values({ name: nome }).returning();
            console.log("Tag criada: " + nome);
        }
        idPorTag.set(nome, tag.id);
    }

    let assoc = 0;
    for (const [nomeTrilha, cats] of Object.entries(MAPA)) {
        const [trilha] = await db.select().from(trails).where(eq(trails.name, nomeTrilha));
        if (!trilha) {
            console.log("Trilha não encontrada, pulando: " + nomeTrilha);
            continue;
        }
        for (const cat of cats) {
            const inserida = await db
                .insert(trailTags)
                .values({ trailId: trilha.id, tagId: idPorTag.get(cat)! })
                .onConflictDoNothing()
                .returning();
            if (inserida.length) assoc++;
        }
    }
    console.log(`Concluído: ${nomes.length} tags garantidas, ${assoc} novas associações.`);
}

seed()
    .then(() => process.exit(0))
    .catch((e) => {
        console.error("Falha ao categorizar trilhas:", e);
        process.exit(1);
    });
