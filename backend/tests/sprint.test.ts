import { test, describe, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { startTestServer } from "./helpers/server.ts";
import { limparBanco } from "./helpers/db.ts";

let server: Awaited<ReturnType<typeof startTestServer>>;

let seq = 0;
const newUser = () => ({
    name: "Aluno Sprint",
    email: `sprint_${++seq}_${Math.round(performance.now() * 1000)}@email.com`,
    username: `sprint_${seq}`,
    password: "Senhaforte123!",
    birthDate: "1990-01-01",
    gender: "outro",
    phone: "11999998888",
});

async function createLoggedInUser() {
    const { db } = await import("../db.ts");
    const { users } = await import("../schema.ts");
    const { eq } = await import("drizzle-orm");
    const data = newUser();
    await server.request("POST", "/register", { body: data });
    await db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.email, data.email));
    const login = await server.request("POST", "/login", {
        body: { email: data.email, password: data.password },
    });
    return login.body.token as string;
}

function auth(token: string) {
    return { Authorization: `Bearer ${token}` };
}

async function get(path: string, token?: string) {
    const res = await fetch(`${server.base}${path}`, { headers: token ? auth(token) : {} });
    return { status: res.status, body: await res.json().catch(() => null) };
}

// The board route is per sprint; the test sprint is the only seeded one.
async function getBoard(token: string) {
    const catalog = await get("/sprints", token);
    const id = catalog.body.sprints[0].id;
    return get(`/sprints/${id}`, token);
}

async function post(path: string, token: string, body?: unknown) {
    const res = await fetch(`${server.base}${path}`, {
        method: "POST",
        headers: { ...auth(token), "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
}

// A published sprint with two tasks and real cases: entry point dobra(n) -> 2n.
async function createSprint() {
    const { db } = await import("../db.ts");
    const { sprints, sprintTasks, sprintTaskTests } = await import("../schema.ts");
    const [sprint] = await db
        .insert(sprints)
        .values({
            slug: `sprint-teste-${++seq}`,
            product: "Sprint de teste",
            summary: "sumario",
            endsAt: new Date(Date.now() + 86_400_000),
            position: 1,
            published: true,
        })
        .returning();
    const tasks = await db
        .insert(sprintTasks)
        .values([
            {
                sprintId: sprint.id,
                position: 1,
                trackName: "Um",
                title: "Primeira task",
                description: "desc",
                points: 5,
                tag: "PYTHON · V1",
                language: "python",
                kind: "function",
                entryPoint: "dobro",
                starterCode: "def dobro(n):\n    return 0",
                criteria: ["crit 1", "crit 2"],
            },
            {
                sprintId: sprint.id,
                position: 2,
                trackName: "Dois",
                title: "Segunda task",
                description: "desc",
                points: 3,
                tag: "PYTHON · V1",
                language: "python",
                kind: "function",
                entryPoint: "dobro",
                starterCode: "def dobro(n):\n    return 0",
                criteria: ["crit 1"],
            },
            {
                sprintId: sprint.id,
                position: 3,
                trackName: "Tres",
                title: "Terceira task",
                description: "desc",
                points: 3,
                tag: "PYTHON · V1",
                language: "python",
                kind: "function",
                entryPoint: "dobro",
                starterCode: "def dobro(n):\n    return 0",
                criteria: ["crit 1"],
            },
        ])
        .returning();
    for (const task of tasks) {
        await db.insert(sprintTaskTests).values([
            {
                taskId: task.id,
                position: 1,
                name: "um_vira_dois",
                input: "[1]",
                expectedOutput: "2",
            },
            {
                taskId: task.id,
                position: 2,
                name: "tres_vira_seis",
                input: "[3]",
                expectedOutput: "6",
            },
        ]);
    }
    return { sprint, tasks };
}

async function turnFlagOn(token: string) {
    const { db } = await import("../db.ts");
    const { featureFlags, featureFlagUsers } = await import("../schema.ts");
    const payload = JSON.parse(
        Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    ) as { userId: string };
    const [flag] = await db
        .insert(featureFlags)
        .values({ key: "projetos-guiados", description: "teste", status: "on" })
        .onConflictDoUpdate({
            target: featureFlags.key,
            set: { status: "on" },
        })
        .returning();
    await db
        .insert(featureFlagUsers)
        .values({ flagId: flag.id, userId: payload.userId })
        .onConflictDoNothing();
}

// Stands in for the runner service: code containing the marker passes every
// case (returning each stdin's expected output); anything else fails. Only
// calls to the runner port are intercepted: the test's own POST .../run to
// the backend must go through untouched.
function mockRunner(marker = "# solucao") {
    const original = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (url.includes(":8080/run")) {
            const body = JSON.parse(String(init?.body ?? "{}")) as {
                code: string;
                stdins: string[];
            };
            const ok = body.code.includes(marker);
            return new Response(
                JSON.stringify({
                    compileOutput: null,
                    results: body.stdins.map((stdin) => ({
                        stdout: ok ? `${Number(JSON.parse(stdin)) * 2}\n` : "0\n",
                        stderr: "",
                        exitCode: 0,
                        timedOut: false,
                    })),
                }),
                { status: 200 },
            );
        }
        return original(input as Parameters<typeof original>[0], init);
    }) as typeof fetch;
    return () => {
        globalThis.fetch = original;
    };
}

const SOLUTION = "def dobro(n):\n    return n * 2  # solucao";
const WRONG = "def dobro(n):\n    return 0";

before(async () => {
    server = await startTestServer();
});

after(async () => {
    await server.close();
});

describe("sprint game", () => {
    beforeEach(limparBanco);

    test("the routes stay invisible without the feature flag", async () => {
        const { sprint } = await createSprint();
        const token = await createLoggedInUser();
        assert.equal((await get("/sprints", token)).status, 404);
        assert.equal((await get(`/sprints/${sprint.id}`, token)).status, 404);
        assert.equal((await get(`/sprints/tasks/${sprint.id}`, token)).status, 404);
    });

    test("the board shows only the first task unlocked and progress as it goes", async () => {
        await createSprint();
        const token = await createLoggedInUser();
        await turnFlagOn(token);

        const first = await getBoard(token);
        assert.equal(first.status, 200, JSON.stringify(first.body));
        assert.equal(first.body.sprint.totalTasks, 3);
        assert.equal(first.body.sprint.delivered, 0);
        assert.deepEqual(
            first.body.tasks.map((t: { status: string; locked: boolean }) => [t.status, t.locked]),
            [
                ["backlog", false],
                ["backlog", true],
                ["backlog", true],
            ],
        );
    });

    test("the catalog lists projects with the student's progress", async () => {
        const { sprint, tasks } = await createSprint();
        const token = await createLoggedInUser();
        await turnFlagOn(token);

        const before = await get("/sprints", token);
        assert.equal(before.status, 200);
        assert.equal(before.body.sprints.length, 1);
        assert.equal(before.body.sprints[0].id, sprint.id);
        assert.equal(before.body.sprints[0].area, "backend");
        assert.equal(before.body.sprints[0].language, "python");
        assert.equal(before.body.sprints[0].delivered, 0);

        const restore = mockRunner();
        await post(`/sprints/tasks/${tasks[0].id}/claim`, token);
        await post(`/sprints/tasks/${tasks[0].id}/code`, token, { code: SOLUTION });
        await post(`/sprints/tasks/${tasks[0].id}/complete`, token);

        const after = await get("/sprints", token);
        assert.equal(after.body.sprints[0].delivered, 1);
        assert.equal(after.body.sprints[0].over, false);
        restore();
    });

    test("run grades the code on the runner and reports each case", async () => {
        const { tasks } = await createSprint();
        const token = await createLoggedInUser();
        await turnFlagOn(token);
        await post(`/sprints/tasks/${tasks[0].id}/claim`, token);

        const restore = mockRunner();

        const wrong = await post(`/sprints/tasks/${tasks[0].id}/run`, token, { code: WRONG });
        assert.equal(wrong.status, 200);
        assert.equal(wrong.body.allPassed, false);
        assert.equal(wrong.body.cases[0].passed, false);
        assert.equal(wrong.body.cases[0].expected, "2");
        assert.equal(wrong.body.cases[0].got, "0\n");

        const right = await post(`/sprints/tasks/${tasks[0].id}/run`, token, { code: SOLUTION });
        assert.equal(right.status, 200);
        assert.equal(right.body.allPassed, true);
        assert.equal(right.body.cases.every((c: { passed: boolean }) => c.passed), true);

        restore();
    });

    test("complete refuses code that fails and pays once when it passes", async () => {
        const { tasks } = await createSprint();
        const token = await createLoggedInUser();
        await turnFlagOn(token);
        const restore = mockRunner();

        await post(`/sprints/tasks/${tasks[0].id}/claim`, token);
        await post(`/sprints/tasks/${tasks[0].id}/code`, token, { code: WRONG });
        const refused = await post(`/sprints/tasks/${tasks[0].id}/complete`, token);
        assert.equal(refused.status, 422);

        await post(`/sprints/tasks/${tasks[0].id}/code`, token, { code: SOLUTION });
        const done = await post(`/sprints/tasks/${tasks[0].id}/complete`, token);
        assert.equal(done.status, 200);
        assert.equal(done.body.xpEarned, 100);

        assert.equal((await post(`/sprints/tasks/${tasks[0].id}/complete`, token)).status, 409);

        const board = await getBoard(token);
        assert.deepEqual(
            board.body.tasks.map((t: { status: string; locked: boolean }) => [t.status, t.locked]),
            [
                ["done", false],
                ["backlog", false],
                ["backlog", true],
            ],
        );
        restore();
    });

    test("returning a claimed task keeps the saved code", async () => {
        const { tasks } = await createSprint();
        const token = await createLoggedInUser();
        await turnFlagOn(token);

        await post(`/sprints/tasks/${tasks[0].id}/claim`, token);
        await post(`/sprints/tasks/${tasks[0].id}/code`, token, { code: "meu codigo" });
        assert.equal((await post(`/sprints/tasks/${tasks[0].id}/return`, token)).status, 200);

        const detail = await get(`/sprints/tasks/${tasks[0].id}`, token);
        assert.equal(detail.body.status, "backlog");
        assert.equal(detail.body.code, "meu codigo");
        // The teaching layer travels with the detail, empty until seeded.
        assert.ok(Array.isArray(detail.body.guide));
        assert.ok(Array.isArray(detail.body.hints));
    });

    test("the sprint ends when every task is done", async () => {
        const { tasks } = await createSprint();
        const token = await createLoggedInUser();
        await turnFlagOn(token);
        const restore = mockRunner();

        for (const task of tasks) {
            await post(`/sprints/tasks/${task.id}/claim`, token);
            await post(`/sprints/tasks/${task.id}/code`, token, { code: SOLUTION });
            await post(`/sprints/tasks/${task.id}/complete`, token);
        }

        const board = await getBoard(token);
        assert.equal(board.body.sprint.over, true);
        assert.equal(board.body.sprint.earned, 11);
        restore();
    });
});
