import api from './api';

// The sprint game engine's client. Payloads are English, like every new API
// surface (screens translate what the student sees).

// Mirrors XP_PER_SPRINT_POINT in backend/src/domain/xp.ts. The board and the
// sprint summary derive XP from it until the API carries xpEarned per task.
export const XP_PER_SPRINT_POINT = 20;

export type SprintTaskView = {
  id: string;
  position: number;
  trackName: string;
  title: string;
  description: string;
  points: number;
  tag: string;
  status: 'backlog' | 'doing' | 'review' | 'done';
  locked: boolean;
};

export type RankEntry = { position: number; name: string; points: number; you: boolean };

export type SprintArea = 'backend' | 'data' | 'ml';

export type SprintCatalogEntry = {
  id: string;
  slug: string;
  product: string;
  summary: string;
  area: SprintArea;
  language: string;
  recommendedTrail: { id: string; name: string } | null;
  totalTasks: number;
  delivered: number;
  over: boolean;
};

export type SprintData = {
  sprint: {
    id: string;
    number: number;
    product: string;
    summary: string;
    area: SprintArea;
    language: string;
    endsAt: string;
    totalTasks: number;
    totalPoints: number;
    delivered: number;
    earned: number;
    over: boolean;
  };
  tasks: SprintTaskView[];
  ranking: RankEntry[];
};

// The teaching layer travels as blocks: the steps to follow, prose, a code
// sample, a checkpoint question the student answers before coding (with its
// explanation), or a pointer to the class where the concept was taught
// (resolved by the API).
export type GuideBlock =
  | { type: 'text' | 'code'; value: string }
  | { type: 'steps'; value: string[] }
  | { type: 'check'; ask: string; options: string[]; answer: number; why: string }
  | {
      type: 'lesson';
      note: string;
      trailName: string;
      lessonTitle: string;
      trailId: string | null;
      lessonId: string | null;
    };

export type SprintTaskDetail = {
  id: string;
  position: number;
  trackName: string;
  title: string;
  description: string;
  points: number;
  tag: string;
  language: string;
  criteria: string[];
  guide: GuideBlock[];
  hints: string[];
  tests: { name: string }[];
  starterCode: string;
  code: string;
  status: SprintTaskView['status'];
  sprint: { id: string; number: number; product: string; endsAt: string; totalTasks: number };
};

export type SprintRunResult = {
  compileError: string | null;
  cases: {
    name: string;
    expected: string;
    got: string;
    stderr: string;
    passed: boolean;
  }[];
  timeMs: number;
  allPassed: boolean;
};

export async function fetchSprintCatalog(): Promise<SprintCatalogEntry[]> {
  const { data } = await api.get<{ sprints: SprintCatalogEntry[] }>('/sprints');
  return data.sprints;
}

export async function fetchSprint(sprintId: string): Promise<SprintData> {
  const { data } = await api.get<SprintData>(`/sprints/${sprintId}`);
  return data;
}

export async function fetchSprintTask(taskId: string): Promise<SprintTaskDetail> {
  const { data } = await api.get<SprintTaskDetail>(`/sprints/tasks/${taskId}`);
  return data;
}

export async function saveSprintCode(taskId: string, code: string): Promise<void> {
  await api.post(`/sprints/tasks/${taskId}/code`, { code });
}

export async function runSprintTask(taskId: string, code: string): Promise<SprintRunResult> {
  const { data } = await api.post<SprintRunResult>(`/sprints/tasks/${taskId}/run`, { code });
  return data;
}

export async function claimSprintTask(taskId: string): Promise<void> {
  await api.post(`/sprints/tasks/${taskId}/claim`);
}

export async function returnSprintTask(taskId: string): Promise<void> {
  await api.post(`/sprints/tasks/${taskId}/return`);
}

export type SprintTaskCompletion = {
  xpEarned: number;
  points: number;
  ranking: RankEntry[];
};

export async function completeSprintTask(taskId: string): Promise<SprintTaskCompletion> {
  const { data } = await api.post<SprintTaskCompletion>(`/sprints/tasks/${taskId}/complete`);
  return data;
}
