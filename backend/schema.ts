import {
    pgTable,
    uuid,
    varchar,
    date,
    timestamp,
    pgEnum,
    integer,
    text,
    unique,
    index,
    boolean,
    jsonb,
    type AnyPgColumn,
    numeric,
    smallint,
    primaryKey,
} from "drizzle-orm/pg-core";
import type { Contacts } from "./src/domain/contacts.ts";
import type { Locale } from "./src/i18n/locale.ts";

export const userRole = pgEnum("user_role", ["user", "admin", "moderator"]);
export const trailLevel = pgEnum("trail_level", ["iniciante", "intermediario", "avancado"]);
export const questionDifficulty = pgEnum("question_difficulty", ["facil", "medio", "dificil"]);
export const challengeLanguage = pgEnum("challenge_language", [
    "javascript",
    "python",
    "csharp",
    "java",
    "go",
    "kotlin",
]);
// stdin: aluno lê stdin e imprime stdout. function: aluno implementa uma função
// (class Solution.entry) chamada com os argumentos do teste; compara-se o retorno.
export const challengeKind = pgEnum("challenge_kind", ["stdin", "function"]);
export const challengeSubmissionStatus = pgEnum("challenge_submission_status", [
    "queued",
    "running",
    "passed",
    "failed",
    "error",
    "timeout",
]);

export const users = pgTable("users", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 255 }).notNull(),
    username: varchar("username", { length: 20 }).unique(),
    // Quando o username foi trocado pela última vez (trava de 30 dias entre trocas).
    usernameChangedAt: timestamp("username_changed_at", { withTimezone: true }),
    email: varchar("email", { length: 255 }).notNull().unique(),
    // Opcionais: quem entra por login social (Google/GitHub) não informa esses campos.
    passwordHash: varchar("password_hash", { length: 255 }),
    birthDate: date("birth_date"),
    gender: varchar("gender", { length: 50 }),
    phone: varchar("phone", { length: 20 }),
    // O código de senha por WhatsApp só vai para telefone verificado.
    phoneVerifiedAt: timestamp("phone_verified_at", { withTimezone: true }),
    bio: text("bio"),
    location: varchar("location", { length: 120 }),
    occupation: varchar("occupation", { length: 120 }),
    languages: jsonb("languages").$type<string[]>(),
    github: varchar("github", { length: 200 }),
    linkedin: varchar("linkedin", { length: 200 }),
    // Perfil no X (antigo Twitter).
    x: varchar("x", { length: 200 }),
    avatarUrl: varchar("avatar_url", { length: 300 }),
    coverUrl: varchar("cover_url", { length: 300 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
    role: userRole("role").default("user").notNull(),
    failedLoginAttempts: integer("failed_login_attempts").default(0).notNull(),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    // Meta semanal escolhida pelo usuário: "aulas" (X aulas por dia) ou "dias"
    // (streak de X dias). Nulo = meta padrão de 7 dias ativos na semana.
    weeklyGoalKind: varchar("weekly_goal_kind", { length: 10 }),
    weeklyGoalTarget: integer("weekly_goal_target"),
    // Cor de destaque escolhida (benefício de apoiador). Nulo = azul padrão.
    accent: varchar("accent", { length: 7 }),
    // Imagem de fundo do app (benefício de apoiador) e a intensidade do véu
    // por cima dela (0-100; nulo = padrão de 60).
    backgroundUrl: varchar("background_url", { length: 300 }),
    backgroundDim: integer("background_dim"),
    // Language of the screens and of the emails ("pt-BR" or "en"). Accounts created
    // before the platform had two languages used Portuguese, hence the default.
    locale: varchar("locale", { length: 5 }).$type<Locale>().default("pt-BR").notNull(),
});

// Identidades de login social vinculadas a um usuário. Um usuário pode ter mais de
// uma (ex.: Google e GitHub) e o par (provider, providerId) é único.
export const oauthAccounts = pgTable(
    "oauth_accounts",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        provider: varchar("provider", { length: 20 }).notNull(),
        providerId: varchar("provider_id", { length: 255 }).notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.provider, table.providerId),
        index("oauth_accounts_user_id_idx").on(table.userId),
    ],
);

export const tokens = pgTable(
    "tokens",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
        type: varchar("type", { length: 50 }).notNull().default("refresh"),
        usedAt: timestamp("used_at", { withTimezone: true }),
        expiredAt: timestamp("expired_at", { withTimezone: true }).notNull(),
        // Erros no código de 6 dígitos; o código é apagado ao chegar no limite.
        tentativas: smallint("tentativas").notNull().default(0),
        // Channel the recovery code was asked on (email/whatsapp). The one-minute
        // window is per channel, so switching channels still delivers. Null on
        // rows written before this column existed.
        channel: varchar("channel", { length: 10 }),
    },
    (table) => [index("tokens_user_id_idx").on(table.userId)],
);

// Two-factor authentication with an authenticator app (TOTP). Secrets are stored
// encrypted (services/secretBox.ts). The pending one belongs to a setup in
// progress and only becomes the secret once the first code matches.
export const twoFactorAuth = pgTable("two_factor_auth", {
    userId: uuid("user_id")
        .primaryKey()
        .references(() => users.id, { onDelete: "cascade" }),
    secret: text("secret"),
    pendingSecret: text("pending_secret"),
    enabledAt: timestamp("enabled_at", { withTimezone: true }),
    // Last accepted 30-second step: the same code is never accepted twice.
    lastStep: integer("last_step"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// Single-use 2FA recovery codes, stored only as hashes.
export const twoFactorRecoveryCodes = pgTable(
    "two_factor_recovery_codes",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        codeHash: varchar("code_hash", { length: 64 }).notNull().unique(),
        usedAt: timestamp("used_at", { withTimezone: true }),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("two_factor_recovery_codes_user_id_idx").on(table.userId)],
);

export const trails = pgTable("trails", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 255 }).notNull(),
    trailLevel: trailLevel("level").notNull(),
    description: text("description").notNull(),
    whatYouLearn: jsonb("what_you_learn").$type<string[]>(),
    prerequisites: jsonb("prerequisites").$type<string[]>(),
    // Carga horária declarada no certificado. Sem ela a trilha não emite certificado.
    workloadHours: integer("workload_hours"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Avaliacao de uma trilha: uma por usuario, nota obrigatoria e comentario opcional.
export const trailReviews = pgTable(
    "trail_reviews",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        trailId: uuid("trail_id")
            .references(() => trails.id)
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        stars: integer("stars").notNull(),
        comment: text("comment"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.userId, table.trailId),
        index("trail_reviews_trail_id_idx").on(table.trailId),
    ],
);

// Favorite trails: each user pins tracks they want at hand (favorites tab).
export const trailFavorites = pgTable(
    "trail_favorites",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        trailId: uuid("trail_id")
            .references(() => trails.id, { onDelete: "cascade" })
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.trailId, table.userId),
        index("trail_favorites_user_id_idx").on(table.userId),
    ],
);

export const modules = pgTable(
    "modules",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        trailId: uuid("trail_id")
            .references(() => trails.id)
            .notNull(),
        title: varchar("title", { length: 255 }).notNull(),
        position: integer("position").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("modules_trail_id_idx").on(table.trailId)],
);

export const lessons = pgTable(
    "lessons",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        trailId: uuid("trail_id")
            .references(() => trails.id)
            .notNull(),
        moduleId: uuid("module_id")
            .references(() => modules.id)
            .notNull(),
        title: varchar("title", { length: 255 }).notNull(),
        content: text("content"),
        contentBlocks: jsonb("content_blocks").$type<{ type: string; value: string }[]>(),
        position: integer("position").notNull(),
        published: boolean("published").default(false).notNull(),
        durationMin: integer("duration_min"),
        preview: boolean("preview").default(false).notNull(),
        // null = aula neutra, compartilhada por todas as linguagens da trilha.
        language: varchar("language", { length: 20 }),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        index("lessons_trail_id_idx").on(table.trailId),
        index("lessons_module_id_idx").on(table.moduleId),
    ],
);

export const lessonProgress = pgTable(
    "lessons_progress",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        lessonId: uuid("lesson_id")
            .references(() => lessons.id)
            .notNull(),
        completedAt: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
        // Conclusão manual (estágio de roadmap marcado como concluído): conta como progresso, mas não dá XP.
        manual: boolean("manual").default(false).notNull(),
    },
    (table) => [
        unique().on(table.userId, table.lessonId),
        index("lessons_progress_lesson_id_idx").on(table.lessonId),
    ],
);

// Daily access log: one row per user per day, counting the flushed visits.
// Feeds the studio engagement panel (retention, frequency, inactivity).
export const userVisits = pgTable(
    "user_visits",
    {
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        day: date("day").notNull(),
        visits: integer("visits").default(1).notNull(),
        lastAt: timestamp("last_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.userId, table.day] }),
        index("user_visits_day_idx").on(table.day),
    ],
);

// Trails the user left: hidden from "continue" lists without wiping progress.
export const trailHides = pgTable(
    "trail_hides",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        trailId: uuid("trail_id")
            .references(() => trails.id, { onDelete: "cascade" })
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.trailId, table.userId),
        index("trail_hides_user_id_idx").on(table.userId),
    ],
);

// Student notebook: written notes and highlighted excerpts from each lesson.
export const lessonNotes = pgTable(
    "lesson_notes",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        lessonId: uuid("lesson_id")
            .references(() => lessons.id, { onDelete: "cascade" })
            .notNull(),
        // "nota" = written by the student; "grifo" = excerpt selected in the content.
        kind: varchar("kind", { length: 10 }).notNull(),
        body: text("body").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        index("lesson_notes_user_id_idx").on(table.userId),
        index("lesson_notes_lesson_id_idx").on(table.lessonId),
    ],
);

export const questions = pgTable(
    "questions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        lessonId: uuid("lesson_id")
            .references(() => lessons.id)
            .notNull(),
        statement: text("statement").notNull(),
        explanation: text("explanation"),
        difficulty: questionDifficulty("difficulty").default("facil").notNull(),
        position: integer("position").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("questions_lesson_id_idx").on(table.lessonId)],
);

export const questionOptions = pgTable(
    "question_options",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        questionId: uuid("question_id")
            .references(() => questions.id)
            .notNull(),
        text: text("text").notNull(),
        isCorrect: boolean("is_correct").default(false).notNull(),
        position: integer("position").notNull(),
    },
    (table) => [index("question_options_question_id_idx").on(table.questionId)],
);

export const questionAnswers = pgTable(
    "question_answers",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        questionId: uuid("question_id")
            .references(() => questions.id)
            .notNull(),
        // A ÚLTIMA tentativa: o que o aluno marcou por último e se acertou. É o que a
        // aula restaura ao ser reaberta, então precisa ser o estado atual e não o
        // primeiro chute.
        selectedOptionId: uuid("selected_option_id")
            .references(() => questionOptions.id)
            .notNull(),
        isCorrect: boolean("is_correct").notNull(),
        answeredAt: timestamp("answered_at", { withTimezone: true }).defaultNow().notNull(),
        // Quando acertou pela primeira vez, ou nulo se nunca acertou. Separado da
        // última tentativa porque as duas perguntas são diferentes: "o que ele
        // respondeu?" muda a cada tentativa, e "ele já dominou isto?" não volta atrás.
        // Tudo que conta acerto (XP, ranking, domínio, estatísticas) usa esta coluna,
        // e por isso refazer e errar não tira XP nem posição de ninguém.
        acertouEm: timestamp("acertou_em", { withTimezone: true }),
    },
    (table) => [
        unique().on(table.userId, table.questionId),
        index("question_answers_question_id_idx").on(table.questionId),
        index("question_answers_selected_option_id_idx").on(table.selectedOptionId),
    ],
);

export const tags = pgTable("tags", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 60 }).notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Glossário: termos técnicos (IaaS, CapEx...) com definição, mostrados como tooltip nas aulas.
export const glossary = pgTable("glossary", {
    id: uuid("id").primaryKey().defaultRandom(),
    term: varchar("term", { length: 60 }).notNull().unique(),
    definition: varchar("definition", { length: 400 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Conjunto canonico de linguagens do perfil (gerenciado pelo admin em Configuracoes).
export const languages = pgTable("languages", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 60 }).notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Conquistas: catalogo gerenciado pelo admin. Desbloqueiam sozinhas quando o
// aluno atinge o limite (threshold) do criterio escolhido.
export const achievementCriteria = pgEnum("achievement_criteria", [
    "xp_total",
    "lessons_completed",
    "questions_correct",
    "special",
    // Dias corridos de estudo (usa o recorde do usuário, não o streak do momento).
    "streak_days",
    // Desafios de código resolvidos, contados por dificuldade.
    "challenges_facil",
    "challenges_medio",
    "challenges_dificil",
    // Conclusão de uma trilha específica (a trilha vai em ref_id).
    "trail_completed",
]);

export const achievements = pgTable("achievements", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 80 }).notNull().unique(),
    description: varchar("description", { length: 200 }).notNull(),
    icon: varchar("icon", { length: 30 }).notNull(),
    criteriaType: achievementCriteria("criteria_type").notNull(),
    threshold: integer("threshold").notNull(),
    // Referência polimórfica sem FK: hoje aponta a trilha quando criteria = trail_completed.
    refId: uuid("ref_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Conquistas ja desbloqueadas por cada usuario (guarda quando foi pra montar o feed).
export const userAchievements = pgTable(
    "user_achievements",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        achievementId: uuid("achievement_id")
            .references(() => achievements.id)
            .notNull(),
        earnedAt: timestamp("earned_at", { withTimezone: true }).defaultNow().notNull(),
        // false enquanto a notificação de desbloqueio ainda não foi mostrada ao usuário.
        notified: boolean("notified").default(false).notNull(),
    },
    (table) => [
        unique().on(table.userId, table.achievementId),
        index("user_achievements_achievement_id_idx").on(table.achievementId),
    ],
);

// Snapshot diário das posições do ranking (XP total), para calcular a movimentação.
export const rankingSnapshots = pgTable(
    "ranking_snapshots",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        position: integer("position").notNull(),
        snapshotDate: date("snapshot_date").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [unique().on(table.userId, table.snapshotDate)],
);

export const trailTags = pgTable(
    "trail_tags",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        trailId: uuid("trail_id")
            .references(() => trails.id)
            .notNull(),
        tagId: uuid("tag_id")
            .references(() => tags.id)
            .notNull(),
    },
    (table) => [
        unique().on(table.trailId, table.tagId),
        index("trail_tags_tag_id_idx").on(table.tagId),
    ],
);

// Prova cronometrada com banco de questões próprio, separado das aulas.
export const simulados = pgTable("simulados", {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    description: text("description"),
    // Provedor da certificação (chave: aws, azure, gcp), código (ex.: DP-900) e nível
    // (ex.: Fundamental, Associate). Usados na organização e nos filtros da lista.
    provider: varchar("provider", { length: 40 }),
    code: varchar("code", { length: 40 }),
    level: varchar("level", { length: 40 }),
    durationMinutes: integer("duration_minutes").notNull(),
    questionCount: integer("question_count").notNull(),
    passPercent: integer("pass_percent").notNull(),
    published: boolean("published").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const simuladoQuestions = pgTable(
    "simulado_questions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        simuladoId: uuid("simulado_id")
            .references(() => simulados.id)
            .notNull(),
        statement: text("statement").notNull(),
        explanation: text("explanation"),
        topic: varchar("topic", { length: 60 }),
        // Em alguns simulados o topic é o serviço testado, não o domínio da prova.
        // O filtro de assuntos usa este domínio quando ele existe.
        domain: varchar("domain", { length: 60 }),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("simulado_questions_simulado_id_idx").on(table.simuladoId)],
);

export const simuladoOptions = pgTable(
    "simulado_options",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        questionId: uuid("question_id")
            .references(() => simuladoQuestions.id)
            .notNull(),
        text: text("text").notNull(),
        isCorrect: boolean("is_correct").default(false).notNull(),
        position: integer("position").notNull(),
    },
    (table) => [index("simulado_options_question_id_idx").on(table.questionId)],
);

// Uma execução do simulado por um usuário (sessão cronometrada).
export const simuladoAttempts = pgTable(
    "simulado_attempts",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        simuladoId: uuid("simulado_id")
            .references(() => simulados.id)
            .notNull(),
        startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
        // Nulo quando o aluno escolheu treinar sem cronômetro.
        expiresAt: timestamp("expires_at", { withTimezone: true }),
        submittedAt: timestamp("submitted_at", { withTimezone: true }),
        score: integer("score"),
        passed: boolean("passed"),
        // Marca o treino montado pelo aluno, para não se confundir com a prova
        // completa no histórico.
        personalizado: boolean("personalizado").default(false).notNull(),
        // Modo de prática: o aluno confere a resposta questão por questão, em vez de
        // só no fim. Nunca tem cronômetro, porque ler a explicação leva tempo.
        pratica: boolean("pratica").default(false).notNull(),
        topicos: jsonb("topicos").$type<string[]>(),
    },
    (table) => [
        index("simulado_attempts_user_id_idx").on(table.userId),
        index("simulado_attempts_simulado_id_idx").on(table.simuladoId),
    ],
);

export const simuladoFavoritos = pgTable(
    "simulado_favoritos",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        simuladoId: uuid("simulado_id")
            .references(() => simulados.id, { onDelete: "cascade" })
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.simuladoId, table.userId),
        index("simulado_favoritos_user_id_idx").on(table.userId),
    ],
);

// Frozen review on submission: the exam as the student saw it, immune to later
// changes in the question bank.
export type ReviewQuestionSnapshot = {
    statement: string;
    explanation: string | null;
    topic: string | null;
    options: { text: string; isCorrect: boolean; marked: boolean }[];
};

export const simuladoAttemptQuestions = pgTable(
    "simulado_attempt_questions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        attemptId: uuid("attempt_id")
            .references(() => simuladoAttempts.id)
            .notNull(),
        // Nulo quando a questão foi removida do banco depois do envio; o snapshot
        // preserva a revisão.
        questionId: uuid("question_id").references(() => simuladoQuestions.id),
        position: integer("position").notNull(),
        snapshot: jsonb("snapshot").$type<ReviewQuestionSnapshot>(),
        // Quando o aluno conferiu o gabarito desta questão, no modo de prática.
        // Conferida trava a resposta: sem isso a nota do fim não valeria nada.
        revealedAt: timestamp("revealed_at", { withTimezone: true }),
    },
    (table) => [
        unique().on(table.attemptId, table.questionId),
        index("simulado_attempt_questions_question_id_idx").on(table.questionId),
    ],
);

// Opções marcadas pelo usuário (uma linha por opção: é o que permite multi-seleção).
export const simuladoAttemptAnswers = pgTable(
    "simulado_attempt_answers",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        attemptId: uuid("attempt_id")
            .references(() => simuladoAttempts.id)
            .notNull(),
        questionId: uuid("question_id")
            .references(() => simuladoQuestions.id)
            .notNull(),
        optionId: uuid("option_id")
            .references(() => simuladoOptions.id)
            .notNull(),
    },
    (table) => [
        unique().on(table.attemptId, table.questionId, table.optionId),
        index("simulado_attempt_answers_question_id_idx").on(table.questionId),
        index("simulado_attempt_answers_option_id_idx").on(table.optionId),
    ],
);

// Desafios de código. O enunciado usa os mesmos blocos das aulas; activeDate marca
// o dia em que ele é "o desafio do dia" (única data com XP).
export const challenges = pgTable("challenges", {
    id: uuid("id").primaryKey().defaultRandom(),
    // Número de exibição (estilo LeetCode "142."). Atribuído no cadastro.
    number: integer("number").unique(),
    title: varchar("title", { length: 255 }).notNull(),
    // Tema(s) em uma string com separador " · " (ex.: "Array · Hash Table").
    topic: varchar("topic", { length: 160 }),
    kind: challengeKind("kind").default("stdin").notNull(),
    // Nome do método a chamar quando kind = function (ex.: "twoSum").
    entryPoint: varchar("entry_point", { length: 120 }),
    statementBlocks: jsonb("statement_blocks").$type<{ type: string; value: string }[]>(),
    difficulty: questionDifficulty("difficulty").default("facil").notNull(),
    // Código inicial por linguagem (javascript/python/csharp), já com a leitura do stdin.
    starterCode: jsonb("starter_code").$type<Record<string, string>>(),
    activeDate: date("active_date").unique(),
    published: boolean("published").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Casos de teste: os públicos aparecem no enunciado; os ocultos só contam na correção.
export const challengeTests = pgTable(
    "challenge_tests",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        challengeId: uuid("challenge_id")
            .references(() => challenges.id)
            .notNull(),
        input: text("input").notNull(),
        expectedOutput: text("expected_output").notNull(),
        isPublic: boolean("is_public").default(false).notNull(),
        position: integer("position").notNull(),
    },
    (table) => [index("challenge_tests_challenge_id_idx").on(table.challengeId)],
);

export const challengeSubmissions = pgTable(
    "challenge_submissions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        challengeId: uuid("challenge_id")
            .references(() => challenges.id)
            .notNull(),
        language: challengeLanguage("language").notNull(),
        code: text("code").notNull(),
        status: challengeSubmissionStatus("status").default("queued").notNull(),
        passedCount: integer("passed_count").default(0).notNull(),
        totalCount: integer("total_count").default(0).notNull(),
        // Saída de erro visível ao aluno (compilação ou caso público); nunca a de caso oculto.
        output: text("output"),
        // XP concedido nesta submissão (0 quando não gera XP; > 0 só na 1ª aprovação do desafio).
        xpEarned: integer("xp_earned").default(0).notNull(),
        // Tempo que o aluno levou até enviar, em segundos (informado pelo cliente).
        durationSeconds: integer("duration_seconds"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        index("challenge_submissions_user_id_idx").on(table.userId),
        index("challenge_submissions_challenge_id_idx").on(table.challengeId),
    ],
);

// Discussão por desafio: thread simples de comentários.
export const challengeComments = pgTable(
    "challenge_comments",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        challengeId: uuid("challenge_id")
            .references(() => challenges.id)
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        content: text("content").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        index("challenge_comments_challenge_id_idx").on(table.challengeId),
        index("challenge_comments_user_id_idx").on(table.userId),
    ],
);

// Roadmaps: orquestração sobre o conteúdo existente; progresso derivado dos sinais atuais.
export const roadmapPhase = pgEnum("roadmap_phase", ["fundamentos", "core", "avancado", "deploy"]);
export const roadmapRefType = pgEnum("roadmap_ref_type", [
    "trail",
    "module",
    "lesson",
    "simulado",
    "challenge",
]);

export const roadmaps = pgTable("roadmaps", {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    description: text("description").notNull(),
    level: trailLevel("level").notNull(),
    icon: varchar("icon", { length: 40 }),
    position: integer("position").default(0).notNull(),
    premium: boolean("premium").default(false).notNull(),
    published: boolean("published").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const roadmapStages = pgTable(
    "roadmap_stages",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        roadmapId: uuid("roadmap_id")
            .references(() => roadmaps.id)
            .notNull(),
        phase: roadmapPhase("phase").notNull(),
        title: varchar("title", { length: 200 }).notNull(),
        description: text("description").notNull(),
        tags: jsonb("tags").$type<string[]>(),
        position: integer("position").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("roadmap_stages_roadmap_id_idx").on(table.roadmapId)],
);

// refId polimórfico (sem FK): aponta pra trails/modules/lessons/simulados/challenges conforme refType.
export const roadmapStageRefs = pgTable(
    "roadmap_stage_refs",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        stageId: uuid("stage_id")
            .references(() => roadmapStages.id)
            .notNull(),
        refType: roadmapRefType("ref_type").notNull(),
        refId: uuid("ref_id").notNull(),
        position: integer("position").default(0).notNull(),
    },
    (table) => [index("roadmap_stage_refs_stage_id_idx").on(table.stageId)],
);

// Qual roadmap o aluno está seguindo. Guarda INTENÇÃO e RECÊNCIA, nunca progresso:
// o progresso do roadmap continua derivado do progresso das trilhas, como sempre foi.
// Existe porque a mesma trilha vive em vários roadmaps, e sem isso o app só conseguia
// adivinhar qual caminho o aluno segue ao sugerir a próxima trilha.
export const userRoadmaps = pgTable(
    "user_roadmaps",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        roadmapId: uuid("roadmap_id")
            .references(() => roadmaps.id)
            .notNull(),
        // Verdadeiro quando o próprio aluno escolheu seguir; falso quando foi inferido
        // do progresso dele. A escolha explícita sempre vence a inferência.
        explicito: boolean("explicito").default(false).notNull(),
        startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
        lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.userId, table.roadmapId),
        index("user_roadmaps_user_id_idx").on(table.userId),
        index("user_roadmaps_roadmap_id_idx").on(table.roadmapId),
    ],
);

// Favorite roadmaps: pinned by the user, independent of following (user_roadmaps).
export const roadmapFavorites = pgTable(
    "roadmap_favorites",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        roadmapId: uuid("roadmap_id")
            .references(() => roadmaps.id, { onDelete: "cascade" })
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.roadmapId, table.userId),
        index("roadmap_favorites_user_id_idx").on(table.userId),
    ],
);

// Cartão de revisão de uma aula. Autorado, não derivado das questões do quiz: a aula
// ensina bem mais que os cinco fatos que o quiz cobra, e o cartão existe para pegar
// justamente o que sobrou.
export const flashcards = pgTable(
    "flashcards",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        lessonId: uuid("lesson_id")
            .references(() => lessons.id)
            .notNull(),
        frente: text("frente").notNull(),
        verso: varchar("verso", { length: 200 }).notNull(),
        position: integer("position").default(0).notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("flashcards_lesson_id_idx").on(table.lessonId)],
);

// Assunto de entrevista. Tabela própria, e não a trilha: "comportamental" e "SQL
// puro" não têm trilha correspondente, e não faz sentido criar trilha só para
// existir tópico.
export const interviewTopics = pgTable("interview_topics", {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 60 }).notNull().unique(),
    nome: varchar("nome", { length: 80 }).notNull(),
    position: integer("position").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const interviewLevel = pgEnum("interview_level", ["estagio", "junior", "pleno", "senior"]);

// Pergunta de entrevista técnica. Fora da estrutura de trilhas de propósito: o que
// cai numa entrevista não segue a ordem de nenhum currículo. O verso tem o mesmo
// espaço do glossário porque é um esqueleto de resposta, com três ou quatro pontos,
// e não uma definição de uma linha como no cartão de aula.
export const interviewCards = pgTable(
    "interview_cards",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        topicoId: uuid("topico_id")
            .references(() => interviewTopics.id)
            .notNull(),
        nivel: interviewLevel("nivel").notNull(),
        frente: text("frente").notNull(),
        verso: varchar("verso", { length: 400 }).notNull(),
        position: integer("position").default(0).notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        index("interview_cards_topico_id_idx").on(table.topicoId),
        index("interview_cards_nivel_idx").on(table.nivel),
    ],
);

export const cardOrigem = pgEnum("card_origem", ["flashcard", "glossario", "entrevista"]);

// Estado de memória de cada cartão para cada aluno, no modelo da curva do
// esquecimento. Guarda só o necessário para calcular a próxima data: estabilidade,
// facilidade e histórico de acerto.
export const userCards = pgTable(
    "user_cards",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        origem: cardOrigem("origem").notNull(),
        // Polimórfico sem FK: aponta para flashcards.id ou glossary.id conforme a origem.
        origemId: uuid("origem_id").notNull(),
        // Estabilidade da memória, em dias até a retenção cair ao alvo da curva do
        // esquecimento. É o estado do modelo; o intervalo é ela arredondada, guardado
        // à parte por ser o número que aparece para o aluno.
        estabilidade: numeric("estabilidade", { precision: 8, scale: 2 }).default("0").notNull(),
        intervaloDias: integer("intervalo_dias").default(0).notNull(),
        facilidade: numeric("facilidade", { precision: 4, scale: 2 }).default("2.50").notNull(),
        repeticoes: integer("repeticoes").default(0).notNull(),
        lapsos: integer("lapsos").default(0).notNull(),
        proximaRevisao: timestamp("proxima_revisao", { withTimezone: true }).defaultNow().notNull(),
        ultimaRevisao: timestamp("ultima_revisao", { withTimezone: true }),
    },
    (table) => [
        unique().on(table.userId, table.origem, table.origemId),
        // A consulta quente é sempre "meus cartões vencidos até agora".
        index("user_cards_fila_idx").on(table.userId, table.proximaRevisao),
    ],
);

export const cardResposta = pgEnum("card_resposta", ["errei", "dificil", "intermediaria", "facil"]);

// Uma linha por resposta dada. O estado do cartão em user_cards é sobrescrito a cada
// revisão, então sem este registro não há como mostrar estatística nem histórico, nem,
// mais adiante, calibrar o modelo de memória com o que o aluno de fato lembrou.
export const cardReviews = pgTable(
    "card_reviews",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        origem: cardOrigem("origem").notNull(),
        origemId: uuid("origem_id").notNull(),
        resposta: cardResposta("resposta").notNull(),
        // Retenção que a curva previa no instante da resposta. É o que permite
        // comparar depois o previsto com o que a pessoa realmente lembrou.
        retencaoPrevista: numeric("retencao_prevista", { precision: 4, scale: 3 }),
        estabilidadeAntes: numeric("estabilidade_antes", { precision: 8, scale: 2 }).notNull(),
        estabilidadeDepois: numeric("estabilidade_depois", { precision: 8, scale: 2 }).notNull(),
        intervaloDias: integer("intervalo_dias").notNull(),
        // Quanto tempo entre a carta aparecer e o aluno se avaliar, em milissegundos.
        // Nulo quando o cliente não mandou.
        tempoMs: integer("tempo_ms"),
        criadoEm: timestamp("criado_em", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("card_reviews_user_idx").on(table.userId, table.criadoEm)],
);

// Carta sinalizada pelo aluno. Com centenas de cartas autoradas, alguma vai sair
// confusa ou errada, e sem um canal a gente só descobriria por reclamação avulsa.
// Único por (aluno, carta): reportar de novo atualiza o comentário em vez de
// empilhar linha.
export const cardReports = pgTable(
    "card_reports",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        origem: cardOrigem("origem").notNull(),
        origemId: uuid("origem_id").notNull(),
        comentario: varchar("comentario", { length: 300 }),
        resolvidoEm: timestamp("resolvido_em", { withTimezone: true }),
        criadoEm: timestamp("criado_em", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.userId, table.origem, table.origemId),
        index("card_reports_aberto_idx").on(table.resolvidoEm, table.criadoEm),
    ],
);

export const comunicadoKind = pgEnum("comunicado_kind", ["aviso", "pesquisa"]);
export const comunicadoRespostaStatus = pgEnum("comunicado_resposta_status", [
    "respondido",
    "dispensado",
]);

// Comunicado lançado pelo admin: aviso (só mensagem) ou pesquisa (nota 1-5 + comentário opcional).
export const comunicados = pgTable("comunicados", {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: comunicadoKind("kind").notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    message: text("message").notNull(),
    published: boolean("published").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const comunicadoRespostas = pgTable(
    "comunicado_respostas",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        comunicadoId: uuid("comunicado_id")
            .references(() => comunicados.id)
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        status: comunicadoRespostaStatus("status").notNull(),
        rating: integer("rating"),
        comment: text("comment"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.comunicadoId, table.userId),
        index("comunicado_respostas_user_id_idx").on(table.userId),
    ],
);

// Conclusão manual de estágio ("já sei isso"): conta como concluído, sem conceder XP.
export const roadmapStageCompletions = pgTable(
    "roadmap_stage_completions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        stageId: uuid("stage_id")
            .references(() => roadmapStages.id)
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.userId, table.stageId),
        index("roadmap_stage_completions_stage_id_idx").on(table.stageId),
    ],
);

// Certificado de conclusão de trilha. Os dados são congelados na emissão:
// o documento não muda se a trilha ou o nome do usuário mudarem depois.
export const certificates = pgTable(
    "certificates",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        code: varchar("code", { length: 20 }).notNull().unique(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        trailId: uuid("trail_id")
            .references(() => trails.id)
            .notNull(),
        studentName: varchar("student_name", { length: 255 }).notNull(),
        cpf: varchar("cpf", { length: 11 }).notNull(),
        trailName: varchar("trail_name", { length: 255 }).notNull(),
        workloadHours: integer("workload_hours").notNull(),
        language: varchar("language", { length: 40 }),
        startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
        completedAt: timestamp("completed_at", { withTimezone: true }).notNull(),
        issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.userId, table.trailId),
        index("certificates_trail_id_idx").on(table.trailId),
    ],
);

export const subscriptionPlan = pgEnum("subscription_plan", [
    "mensal",
    "trimestral",
    "anual",
    "pix_auto",
]);
// "expirada": o QRCode Pix venceu (PIX_TTL_SEGUNDOS) e a cobrança não pode mais
// ser paga. É diferente de "cancelada", que é ato do usuário ou do admin.
export const subscriptionStatus = pgEnum("subscription_status", [
    "pendente",
    "ativa",
    "cancelada",
    "expirada",
]);

// Apoio ao projeto. Cada pagamento vira uma linha; apoiador ativo = alguma
// linha ativa com expires_at no futuro. O gateway confirma via webhook.
export const subscriptions = pgTable(
    "subscriptions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        plan: subscriptionPlan("plan").notNull(),
        status: subscriptionStatus("status").default("pendente").notNull(),
        amountCents: integer("amount_cents").notNull(),
        gateway: varchar("gateway", { length: 20 }).default("abacatepay").notNull(),
        gatewayId: varchar("gateway_id", { length: 120 }),
        paidAt: timestamp("paid_at", { withTimezone: true }),
        expiresAt: timestamp("expires_at", { withTimezone: true }),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("subscriptions_user_id_idx").on(table.userId)],
);

export const resumeAnalysisEngine = pgEnum("resume_analysis_engine", ["heuristica", "ia"]);

// Análise de currículo contra uma vaga. Nem o PDF nem o texto extraído ficam
// aqui: é dado pessoal que não precisamos depois que a análise sai.
export const resumeAnalyses = pgTable(
    "resume_analyses",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        jobTitle: varchar("job_title", { length: 160 }),
        score: integer("score").notNull(),
        verdict: varchar("verdict", { length: 80 }).notNull(),
        description: text("description").notNull(),
        engine: resumeAnalysisEngine("engine").notNull(),
        summary: jsonb("summary").notNull(),
        breakdown: jsonb("breakdown").notNull(),
        keywordsFound: jsonb("keywords_found").notNull(),
        keywordsPartial: jsonb("keywords_partial").notNull(),
        keywordsMissing: jsonb("keywords_missing").notNull(),
        suggestions: jsonb("suggestions").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("resume_analyses_user_id_idx").on(table.userId)],
);

export const communityPostKind = pgEnum("community_post_kind", [
    "duvida",
    "solucao",
    "conquista",
    "post",
]);

// Publicação na comunidade. code/codeLanguage e imageUrl são opcionais.
export const communityPosts = pgTable(
    "community_posts",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        kind: communityPostKind("kind").default("post").notNull(),
        content: text("content").notNull(),
        code: text("code"),
        codeLanguage: varchar("code_language", { length: 30 }),
        imageUrl: varchar("image_url", { length: 300 }),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("community_posts_user_id_idx").on(table.userId)],
);

// Tags de um post (hashtags). Denormalizado para contar os tópicos populares.
export const communityPostTags = pgTable(
    "community_post_tags",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        postId: uuid("post_id")
            .references(() => communityPosts.id)
            .notNull(),
        tag: varchar("tag", { length: 40 }).notNull(),
    },
    (table) => [unique().on(table.postId, table.tag)],
);

export const communityLikes = pgTable(
    "community_likes",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        postId: uuid("post_id")
            .references(() => communityPosts.id)
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.postId, table.userId),
        index("community_likes_user_id_idx").on(table.userId),
    ],
);

export const communityComments = pgTable(
    "community_comments",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        postId: uuid("post_id")
            .references(() => communityPosts.id)
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        // Comentário-pai quando é uma resposta; sempre aponta para um comentário
        // de primeiro nível (thread de um nível só, estilo Twitter).
        parentId: uuid("parent_id").references((): AnyPgColumn => communityComments.id),
        content: text("content").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        index("community_comments_post_id_idx").on(table.postId),
        index("community_comments_user_id_idx").on(table.userId),
        index("community_comments_parent_id_idx").on(table.parentId),
    ],
);

export const communityCommentLikes = pgTable(
    "community_comment_likes",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        commentId: uuid("comment_id")
            .references(() => communityComments.id)
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.commentId, table.userId),
        index("community_comment_likes_user_id_idx").on(table.userId),
    ],
);

// Quem segue quem. followerId segue followingId.
export const userFollows = pgTable(
    "user_follows",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        followerId: uuid("follower_id")
            .references(() => users.id)
            .notNull(),
        followingId: uuid("following_id")
            .references(() => users.id)
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.followerId, table.followingId),
        index("user_follows_following_id_idx").on(table.followingId),
    ],
);

// Feature flags: lançamento controlado (beta fechado antes do geral).
// off = ninguém vê (kill switch); beta = só a allowlist; on = todo mundo.
export const featureFlagStatus = pgEnum("feature_flag_status", ["off", "beta", "on"]);

export const featureFlags = pgTable("feature_flags", {
    id: uuid("id").primaryKey().defaultRandom(),
    key: varchar("key", { length: 80 }).notNull().unique(),
    description: varchar("description", { length: 200 }).notNull(),
    status: featureFlagStatus("status").default("off").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Allowlist do beta: quem vê a feature enquanto o status é "beta".
export const featureFlagUsers = pgTable(
    "feature_flag_users",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        flagId: uuid("flag_id")
            .references(() => featureFlags.id)
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id)
            .notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.flagId, table.userId),
        index("feature_flag_users_user_id_idx").on(table.userId),
    ],
);

// Sorteio para os alunos, com período de inscrição. Quem sorteia é o admin,
// depois do fim; sorteado_em preenchido torna o resultado definitivo.
export const sorteios = pgTable("sorteios", {
    id: uuid("id").primaryKey().defaultRandom(),
    titulo: varchar("titulo", { length: 120 }).notNull(),
    descricao: text("descricao").notNull(),
    inicio: timestamp("inicio", { withTimezone: true }).notNull(),
    fim: timestamp("fim", { withTimezone: true }).notNull(),
    sorteadoEm: timestamp("sorteado_em", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// Inscrição de um aluno num sorteio. No ato do sorteio os contatos de quem não
// ganhou são apagados (minimização, LGPD), mas a linha fica: registra quem
// participou e quando.
export const sorteioParticipacoes = pgTable(
    "sorteio_participacoes",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        sorteioId: uuid("sorteio_id")
            .references(() => sorteios.id, { onDelete: "cascade" })
            .notNull(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        contatos: jsonb("contatos").$type<Contacts>(),
        // Colocação de 1 a 3, só nos ganhadores.
        posicao: smallint("posicao"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.sorteioId, table.userId),
        unique().on(table.sorteioId, table.posicao),
        index("sorteio_participacoes_user_id_idx").on(table.userId),
    ],
);

// ===================== TRADUÇÕES DE CONTEÚDO (fase bilíngue) =====================
// As tabelas base seguem sendo o pt-BR. A leitura faz o overlay pelo idioma e
// cai no pt-BR quando a tradução não existe. O gabarito nunca é traduzido: fica
// na tabela base. PK composta (entidade, locale) e FK indexada.

export const trailTranslations = pgTable(
    "trail_translations",
    {
        trailId: uuid("trail_id")
            .references(() => trails.id, { onDelete: "cascade" })
            .notNull(),
        locale: varchar("locale", { length: 5 }).$type<Locale>().notNull(),
        name: varchar("name", { length: 255 }).notNull(),
        description: text("description").notNull(),
        whatYouLearn: jsonb("what_you_learn").$type<string[]>(),
        prerequisites: jsonb("prerequisites").$type<string[]>(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.trailId, table.locale] }),
        index("trail_translations_trail_id_idx").on(table.trailId),
    ],
);

export const moduleTranslations = pgTable(
    "module_translations",
    {
        moduleId: uuid("module_id")
            .references(() => modules.id, { onDelete: "cascade" })
            .notNull(),
        locale: varchar("locale", { length: 5 }).$type<Locale>().notNull(),
        title: varchar("title", { length: 255 }).notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.moduleId, table.locale] }),
        index("module_translations_module_id_idx").on(table.moduleId),
    ],
);

export const lessonTranslations = pgTable(
    "lesson_translations",
    {
        lessonId: uuid("lesson_id")
            .references(() => lessons.id, { onDelete: "cascade" })
            .notNull(),
        locale: varchar("locale", { length: 5 }).$type<Locale>().notNull(),
        title: varchar("title", { length: 255 }).notNull(),
        content: text("content"),
        contentBlocks: jsonb("content_blocks").$type<{ type: string; value: string }[]>(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.lessonId, table.locale] }),
        index("lesson_translations_lesson_id_idx").on(table.lessonId),
    ],
);

export const questionTranslations = pgTable(
    "question_translations",
    {
        questionId: uuid("question_id")
            .references(() => questions.id, { onDelete: "cascade" })
            .notNull(),
        locale: varchar("locale", { length: 5 }).$type<Locale>().notNull(),
        statement: text("statement").notNull(),
        explanation: text("explanation"),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.questionId, table.locale] }),
        index("question_translations_question_id_idx").on(table.questionId),
    ],
);

export const optionTranslations = pgTable(
    "option_translations",
    {
        optionId: uuid("option_id")
            .references(() => questionOptions.id, { onDelete: "cascade" })
            .notNull(),
        locale: varchar("locale", { length: 5 }).$type<Locale>().notNull(),
        text: text("text").notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.optionId, table.locale] }),
        index("option_translations_option_id_idx").on(table.optionId),
    ],
);

// ===================== SPRINT GAME =====================
// The Projects tab game: a fictional team, a sprint of tasks and the student
// implementing them. Sprints and tasks are content; user_sprint_tasks holds
// each student's progress (status and the live code file).

export const userSprintTaskStatus = pgEnum("user_sprint_task_status", [
    "backlog",
    "doing",
    "done",
]);

// Guide blocks of a sprint task: prose, a code sample, a checkpoint question
// and a pointer to the trail lesson that teaches the concept (resolved to
// real ids on read, so content stays id-free and portable).
export type SprintGuideBlock =
    | { type: "text" | "code"; value: string }
    | { type: "steps"; value: string[] }
    | { type: "check"; ask: string; options: string[]; answer: number; why: string }
    | { type: "lesson"; trail: string; module: number; lesson: number; note: string };

export const sprints = pgTable("sprints", {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    product: varchar("product", { length: 120 }).notNull(),
    summary: text("summary").notNull(),
    // The catalog is browsed by area (backend, data, ml...): the student picks
    // a project, and with it the language it is written in.
    area: varchar("area", { length: 20 }).notNull().default("backend"),
    language: challengeLanguage("language").notNull().default("python"),
    // Trail name recommended before this project; resolved to an id on read.
    recommendedTrail: varchar("recommended_trail", { length: 255 }),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    position: integer("position").notNull().default(1),
    published: boolean("published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sprintTasks = pgTable(
    "sprint_tasks",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        sprintId: uuid("sprint_id")
            .references(() => sprints.id, { onDelete: "cascade" })
            .notNull(),
        position: integer("position").notNull(),
        trackName: varchar("track_name", { length: 40 }).notNull(),
        title: varchar("title", { length: 160 }).notNull(),
        description: text("description").notNull(),
        points: integer("points").notNull(),
        tag: varchar("tag", { length: 40 }).notNull(),
        language: challengeLanguage("language").notNull().default("python"),
        kind: challengeKind("kind").default("function").notNull(),
        entryPoint: varchar("entry_point", { length: 80 }),
        starterCode: text("starter_code").notNull(),
        // The spec criteria the PO wrote; they light up with their test.
        criteria: jsonb("criteria").$type<string[]>().notNull().default([]),
        // Teaching layer: short blocks explaining the concept (with an
        // example) so a task never demands knowledge it did not teach.
        guide: jsonb("guide").$type<SprintGuideBlock[]>().notNull().default([]),
        // Progressive hints, revealed one at a time when the student asks.
        hints: jsonb("hints").$type<string[]>().notNull().default([]),
        // Deprecated display-only list; real cases live in sprint_task_tests.
        tests: jsonb("tests")
            .$type<{ name: string; ms: number }[]>()
            .notNull()
            .default([]),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.sprintId, table.position),
        index("sprint_tasks_sprint_id_idx").on(table.sprintId),
    ],
);

// A task's executable cases, mirroring the challenge tests: input is the JSON
// array of arguments for the entry point, expected_output the JSON return.
export const sprintTaskTests = pgTable(
    "sprint_task_tests",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        taskId: uuid("task_id")
            .references(() => sprintTasks.id, { onDelete: "cascade" })
            .notNull(),
        position: integer("position").notNull(),
        name: varchar("name", { length: 80 }).notNull(),
        input: text("input").notNull(),
        expectedOutput: text("expected_output").notNull(),
        isPublic: boolean("is_public").notNull().default(true),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.taskId, table.position),
        index("sprint_task_tests_task_id_idx").on(table.taskId),
    ],
);

export const userSprintTasks = pgTable(
    "user_sprint_tasks",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        taskId: uuid("task_id")
            .references(() => sprintTasks.id, { onDelete: "cascade" })
            .notNull(),
        status: userSprintTaskStatus("status").notNull(),
        code: text("code"),
        xpEarned: integer("xp_earned").notNull().default(0),
        doneAt: timestamp("done_at", { withTimezone: true }),
        updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique().on(table.userId, table.taskId),
        index("user_sprint_tasks_user_id_idx").on(table.userId),
        index("user_sprint_tasks_task_id_idx").on(table.taskId),
    ],
);
