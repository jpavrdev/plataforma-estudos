import { and, asc, count, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../db.ts";
import {
    lessons,
    modules,
    sprints,
    sprintTaskTests,
    sprintTasks,
    trails,
    userSprintTasks,
    users,
} from "../../schema.ts";
import { AppError } from "../errors/AppError.ts";
import { XP_PER_SPRINT_POINT } from "../domain/xp.ts";
import { runOnRunner } from "./runner.client.ts";
import { outputMatches, returnMatches } from "../domain/challenge.ts";

// The sprint game engine. Tasks are content; the student's progress lives in
// user_sprint_tasks (a row per touched task, holding status and live code).
// A task with no row is backlog; the first not-done task is the unlocked one,
// everything after it is locked.

// A lesson reference inside a guide block names the trail by name and the
// lesson by module/lesson position, because ids differ between environments.
// On read it is resolved to real ids so the client can deep-link the class.
type LessonRef = {
    type: "lesson";
    trail: string;
    module: number;
    lesson: number;
    note: string;
};

type ResolvedLesson = {
    type: "lesson";
    note: string;
    trailName: string;
    lessonTitle: string;
    trailId: string | null;
    lessonId: string | null;
};

async function resolveLessonRef(ref: LessonRef): Promise<ResolvedLesson> {
    const [hit] = await db
        .select({
            trailId: trails.id,
            trailName: trails.name,
            lessonId: lessons.id,
            lessonTitle: lessons.title,
        })
        .from(lessons)
        .innerJoin(modules, eq(modules.id, lessons.moduleId))
        .innerJoin(trails, eq(trails.id, lessons.trailId))
        .where(
            and(
                eq(trails.name, ref.trail),
                eq(modules.position, ref.module),
                eq(lessons.position, ref.lesson),
                eq(lessons.published, true),
            ),
        );
    return {
        type: "lesson",
        note: ref.note,
        trailName: hit?.trailName ?? ref.trail,
        lessonTitle: hit?.lessonTitle ?? "",
        trailId: hit?.trailId ?? null,
        lessonId: hit?.lessonId ?? null,
    };
}

async function resolveGuide(guide: unknown): Promise<unknown[]> {
    if (!Array.isArray(guide)) return [];
    return Promise.all(
        guide.map((block) =>
            block && typeof block === "object" && (block as LessonRef).type === "lesson"
                ? resolveLessonRef(block as LessonRef)
                : block,
        ),
    );
}

export type SprintTaskView = {
    id: string;
    position: number;
    trackName: string;
    title: string;
    description: string;
    points: number;
    tag: string;
    status: "backlog" | "doing" | "review" | "done";
    locked: boolean;
};

export type RankEntry = { position: number; name: string; points: number; you: boolean };

// The catalog: every published project with the student's progress on it.
// Choosing a project is also choosing its language and area.
export async function listSprints(userId: string) {
    const all = await db
        .select()
        .from(sprints)
        .where(eq(sprints.published, true))
        // Twins of one product share the position: the oldest (Python) comes first.
        .orderBy(asc(sprints.position), asc(sprints.createdAt));
    if (all.length === 0) return { sprints: [] };

    const counts = await db
        .select({
            sprintId: sprintTasks.sprintId,
            total: count(),
            points: sql<number>`coalesce(sum(${sprintTasks.points}), 0)::int`,
        })
        .from(sprintTasks)
        .groupBy(sprintTasks.sprintId);
    const done = await db
        .select({ sprintId: sprintTasks.sprintId, n: count() })
        .from(userSprintTasks)
        .innerJoin(sprintTasks, eq(sprintTasks.id, userSprintTasks.taskId))
        .where(and(eq(userSprintTasks.userId, userId), eq(userSprintTasks.status, "done")))
        .groupBy(sprintTasks.sprintId);
    const bySprint = new Map(counts.map((c) => [c.sprintId, c]));
    const doneBySprint = new Map(done.map((d) => [d.sprintId, Number(d.n)]));

    // Recommended trails are stored by name; one query resolves them all so
    // the catalog can link the class material behind each project.
    const names = [...new Set(all.map((s) => s.recommendedTrail).filter((n): n is string => !!n))];
    const recommended = names.length
        ? await db
              .select({ id: trails.id, name: trails.name })
              .from(trails)
              .where(inArray(trails.name, names))
        : [];
    const recommendedByName = new Map(recommended.map((r) => [r.name, r]));

    return {
        sprints: all.map((sprint) => {
            const total = Number(bySprint.get(sprint.id)?.total ?? 0);
            const delivered = doneBySprint.get(sprint.id) ?? 0;
            const recommendedTrail = sprint.recommendedTrail
                ? recommendedByName.get(sprint.recommendedTrail) ?? null
                : null;
            return {
                id: sprint.id,
                slug: sprint.slug,
                product: sprint.product,
                summary: sprint.summary,
                area: sprint.area,
                language: sprint.language,
                recommendedTrail,
                totalTasks: total,
                delivered,
                over: total > 0 && delivered === total,
            };
        }),
    };
}

export async function sprintBoard(userId: string, sprintId: string) {
    const [sprint] = await db
        .select()
        .from(sprints)
        .where(and(eq(sprints.id, sprintId), eq(sprints.published, true)));
    if (!sprint) throw new AppError(404, "sprint.notFound");

    const tasks = await db
        .select()
        .from(sprintTasks)
        .where(eq(sprintTasks.sprintId, sprint.id))
        .orderBy(asc(sprintTasks.position));

    const mine = await db
        .select()
        .from(userSprintTasks)
        .where(
            and(
                eq(userSprintTasks.userId, userId),
                inArray(
                    userSprintTasks.taskId,
                    tasks.map((t) => t.id),
                ),
            ),
        );
    const mineByTask = new Map(mine.map((row) => [row.taskId, row]));

    // Only the first not-done task is unlocked; the ones after it stay locked.
    let firstOpen = true;
    const taskViews: SprintTaskView[] = tasks.map((task) => {
        const row = mineByTask.get(task.id);
        const done = row?.status === "done";
        const doing = row?.status === "doing";
        let locked = false;
        if (!done && !doing) {
            if (firstOpen) firstOpen = false;
            else locked = true;
        }
        return {
            id: task.id,
            position: task.position,
            trackName: task.trackName,
            title: task.title,
            description: task.description,
            points: task.points,
            tag: task.tag,
            status: done ? "done" : doing ? "doing" : "backlog",
            locked,
        };
    });

    const delivered = taskViews.filter((t) => t.status === "done").length;
    const earned = taskViews
        .filter((t) => t.status === "done")
        .reduce((sum, t) => sum + t.points, 0);
    const totalPoints = tasks.reduce((sum, t) => sum + t.points, 0);

    return {
        sprint: {
            id: sprint.id,
            number: sprint.position,
            product: sprint.product,
            summary: sprint.summary,
            area: sprint.area,
            language: sprint.language,
            endsAt: sprint.endsAt.toISOString(),
            totalTasks: tasks.length,
            totalPoints,
            delivered,
            earned,
            over: delivered === tasks.length && tasks.length > 0,
        },
        tasks: taskViews,
        ranking: await sprintRanking(userId, sprint.id),
    };
}

// Sprint ranking: delivered points per student, earliest delivery breaking ties.
export async function sprintRanking(userId: string, sprintId: string): Promise<RankEntry[]> {
    const rows = await db
        .select({
            userId: userSprintTasks.userId,
            name: users.name,
            username: users.username,
            points: sql<number>`coalesce(sum(${sprintTasks.points}), 0)::int`,
            lastDone: sql<string>`max(${userSprintTasks.doneAt})`,
        })
        .from(userSprintTasks)
        .innerJoin(sprintTasks, eq(sprintTasks.id, userSprintTasks.taskId))
        .innerJoin(users, eq(users.id, userSprintTasks.userId))
        .where(and(eq(sprintTasks.sprintId, sprintId), eq(userSprintTasks.status, "done")))
        .groupBy(userSprintTasks.userId, users.name, users.username);

    rows.sort((a, b) => b.points - a.points || (a.lastDone < b.lastDone ? -1 : 1));
    return rows.map((row, i) => ({
        position: i + 1,
        name: row.username ?? row.name,
        points: row.points,
        you: row.userId === userId,
    }));
}

export async function taskDetail(userId: string, taskId: string) {
    const [task] = await db.select().from(sprintTasks).where(eq(sprintTasks.id, taskId));
    if (!task) throw new AppError(404, "sprint.taskNotFound");

    const [sprint] = await db.select().from(sprints).where(eq(sprints.id, task.sprintId));
    const [row] = await db
        .select()
        .from(userSprintTasks)
        .where(and(eq(userSprintTasks.userId, userId), eq(userSprintTasks.taskId, taskId)));
    const tests = await findTests(taskId);

    return {
        id: task.id,
        position: task.position,
        trackName: task.trackName,
        title: task.title,
        description: task.description,
        points: task.points,
        tag: task.tag,
        language: task.language,
        criteria: task.criteria,
        guide: await resolveGuide(task.guide),
        hints: task.hints,
        tests: tests.map((t) => ({ name: t.name })),
        starterCode: task.starterCode,
        // The student's live file, or the starter on first open.
        code: row?.code ?? task.starterCode,
        status: row?.status ?? "backlog",
        sprint: {
            id: task.sprintId,
            number: sprint?.position ?? 1,
            product: sprint?.product ?? "",
            endsAt: sprint?.endsAt.toISOString() ?? new Date().toISOString(),
            totalTasks: await db
                .select({ id: sprintTasks.id })
                .from(sprintTasks)
                .where(eq(sprintTasks.sprintId, task.sprintId))
                .then((all) => all.length),
        },
    };
}

// Runs the student's code against the task's cases on the real runner. The
// reply drives the test panel: each case says whether it passed and what came
// out, so the screen can light the matching spec criterion.
export async function runTask(userId: string, taskId: string, code: string) {
    const task = await findTaskOrFail(taskId);
    const tests = await findTests(taskId);
    if (tests.length === 0) throw new AppError(400, "sprint.noTests");

    await saveCode(userId, taskId, code);

    const t0 = performance.now();
    const runner = await runOnRunner(
        task.language,
        code,
        tests.map((t) => t.input),
        task.kind,
        task.entryPoint,
    );
    const timeMs = Math.round(performance.now() - t0);
    if (runner.compileOutput) {
        return { compileError: runner.compileOutput, cases: [], timeMs, allPassed: false };
    }

    const matches = task.kind === "function" ? returnMatches : outputMatches;
    const cases = tests.map((t, i) => {
        const r = runner.results[i];
        const got = r?.stdout ?? "";
        return {
            name: t.name,
            expected: t.expectedOutput,
            got,
            stderr: r?.stderr ?? "",
            passed: !!r && !r.timedOut && r.exitCode === 0 && matches(got, t.expectedOutput),
        };
    });
    return {
        compileError: null,
        cases,
        timeMs,
        allPassed: cases.every((c) => c.passed),
    };
}

async function findTests(taskId: string) {
    return db
        .select()
        .from(sprintTaskTests)
        .where(eq(sprintTaskTests.taskId, taskId))
        .orderBy(asc(sprintTaskTests.position));
}

export async function saveCode(userId: string, taskId: string, code: string) {
    const task = await findTaskOrFail(taskId);
    await db
        .insert(userSprintTasks)
        .values({ userId, taskId, status: "doing", code })
        .onConflictDoUpdate({
            target: [userSprintTasks.userId, userSprintTasks.taskId],
            set: { code, updatedAt: new Date() },
        });
    return { saved: true };
}

export async function claimTask(userId: string, taskId: string) {
    const task = await findTaskOrFail(taskId);
    const [row] = await db
        .select()
        .from(userSprintTasks)
        .where(and(eq(userSprintTasks.userId, userId), eq(userSprintTasks.taskId, taskId)));
    if (row?.status === "done") throw new AppError(409, "sprint.alreadyDone");

    await db
        .insert(userSprintTasks)
        .values({ userId, taskId, status: "doing", code: row?.code ?? task.starterCode })
        .onConflictDoUpdate({
            target: [userSprintTasks.userId, userSprintTasks.taskId],
            set: { status: "doing", updatedAt: new Date() },
        });
    return { status: "doing" };
}

export async function returnTask(userId: string, taskId: string) {
    const [row] = await db
        .select()
        .from(userSprintTasks)
        .where(and(eq(userSprintTasks.userId, userId), eq(userSprintTasks.taskId, taskId)));
    if (!row || row.status !== "doing") throw new AppError(409, "sprint.notDoing");
    // The saved code stays, so picking the task up again resumes where it left.
    await db
        .update(userSprintTasks)
        .set({ status: "backlog", updatedAt: new Date() })
        .where(eq(userSprintTasks.id, row.id));
    return { status: "backlog" };
}

export async function completeTask(userId: string, taskId: string) {
    const task = await findTaskOrFail(taskId);
    const [row] = await db
        .select()
        .from(userSprintTasks)
        .where(and(eq(userSprintTasks.userId, userId), eq(userSprintTasks.taskId, taskId)));
    if (row?.status === "done") throw new AppError(409, "sprint.alreadyDone");
    if (row?.status !== "doing") throw new AppError(409, "sprint.notDoing");

    // The engine grades for real: only code that passes every case completes
    // the task, whatever the screen thinks of the last run.
    const code = row.code ?? task.starterCode;
    const tests = await findTests(taskId);
    const runner = await runOnRunner(
        task.language,
        code,
        tests.map((t) => t.input),
        task.kind,
        task.entryPoint,
    );
    const matches = task.kind === "function" ? returnMatches : outputMatches;
    const allPassed =
        !runner.compileOutput &&
        runner.results.every(
            (r, i) =>
                !!r && !r.timedOut && r.exitCode === 0 && matches(r.stdout ?? "", tests[i].expectedOutput),
        );
    if (!allPassed) throw new AppError(422, "sprint.testsNotPassing");

    const xpEarned = task.points * XP_PER_SPRINT_POINT;
    await db
        .update(userSprintTasks)
        .set({ status: "done", xpEarned, doneAt: new Date(), updatedAt: new Date() })
        .where(eq(userSprintTasks.id, row.id));

    const ranking = await sprintRanking(userId, task.sprintId);
    return { xpEarned, points: task.points, ranking };
}

async function findTaskOrFail(taskId: string) {
    const [task] = await db.select().from(sprintTasks).where(eq(sprintTasks.id, taskId));
    if (!task) throw new AppError(404, "sprint.taskNotFound");
    return task;
}
