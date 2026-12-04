import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaClientMock = vi.hoisted(() => ({
  $transaction: vi.fn(
    async (callback: (client: unknown) => unknown) =>
      callback(prismaClientMock),
  ),
  user: {
    findUnique: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
  },
  learningPath: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
  },
  quest: {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
  },
  questProgress: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    count: vi.fn(),
  },
  refreshToken: {
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock("./lib/prisma.js", () => ({
  prisma: prismaClientMock,
}));

import { createApp } from "./app.js";
import { createAccessToken } from "./modules/auth/auth.tokens.js";

const app = createApp();
const QUEST_ID = "c1h4ysjkl0d0i2abcf3xyz98q";

beforeEach(() => {
  vi.clearAllMocks();
  prismaClientMock.$transaction.mockImplementation(
    async (callback: (client: unknown) => unknown) =>
      callback(prismaClientMock),
  );
});

describe("validation errors", () => {
  it("returns 400 for an invalid registration email", async () => {
    const response = await request(app)
      .post("/api/v1/users")
      .send({ email: "not-an-email", password: "12345678", displayName: "Ali" });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/v1/users")
      .set("Content-Type", "application/json")
      .send("{ broken json");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_JSON");
  });
});

describe("authentication requirements", () => {
  it.each([
    ["GET", "/api/v1/me/dashboard"],
    ["GET", "/api/v1/me/progress"],
    ["POST", "/api/v1/learning-paths"],
  ])("returns 401 for %s %s without a token", async (method, path) => {
    const response =
      method === "GET"
        ? await request(app).get(path)
        : await request(app).post(path).send({});

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("AUTHENTICATION_REQUIRED");
  });

  it("returns 401 for an invalid access token", async () => {
    const response = await request(app)
      .get("/api/v1/me/dashboard")
      .set("Authorization", "Bearer not-a-real-token");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("INVALID_ACCESS_TOKEN");
  });
});

describe("GET /api/v1/learning-paths", () => {
  it("returns published learning paths", async () => {
    prismaClientMock.learningPath.findMany.mockResolvedValue([
      {
        id: "c1h4ysjkl0d0i2abcf3xyz98p",
        slug: "backend-basics",
        title: "Backend Basics",
        description: "Learn backend from scratch.",
        isPublished: true,
        createdAt: new Date("2026-01-01"),
        updatedAt: new Date("2026-01-01"),
      },
    ]);

    const response = await request(app).get("/api/v1/learning-paths");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].slug).toBe("backend-basics");
  });
});

describe("GET /api/v1/quests/:questId", () => {
  it("returns the quest detail for a published path", async () => {
    prismaClientMock.quest.findFirst.mockResolvedValue({
      id: QUEST_ID,
      learningPathId: "c1h4ysjkl0d0i2abcf3xyz98p",
      slug: "first-endpoint",
      title: "First Endpoint",
      summary: "Build your first endpoint.",
      content: "In this quest you will...",
      difficulty: "BEGINNER",
      order: 1,
      xp: 100,
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
      learningPath: { slug: "backend-basics", title: "Backend Basics" },
    });

    const response = await request(app).get(`/api/v1/quests/${QUEST_ID}`);

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe("First Endpoint");
    expect(response.body.data.learningPath.slug).toBe("backend-basics");
  });

  it("returns 404 when the quest does not exist", async () => {
    prismaClientMock.quest.findFirst.mockResolvedValue(null);

    const response = await request(app).get(`/api/v1/quests/${QUEST_ID}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("QUEST_NOT_FOUND");
  });
});

describe("POST /api/v1/quests/:questId/complete", () => {
  const authHeader = () =>
    `Bearer ${createAccessToken("c1h4ysjkl0d0i2abcf3xyz98u")}`;

  it("completes a quest and increments XP", async () => {
    prismaClientMock.quest.findUnique.mockResolvedValue({
      id: QUEST_ID,
      xp: 100,
      learningPath: { isPublished: true },
    });
    prismaClientMock.questProgress.findUnique.mockResolvedValue(null);
    prismaClientMock.questProgress.create.mockResolvedValue({
      id: "c1h4ysjkl0d0i2abcf3xyz98r",
      questId: QUEST_ID,
      status: "COMPLETED",
      completedAt: new Date("2026-01-01"),
      earnedXp: 100,
    });
    prismaClientMock.user.update.mockResolvedValue({ totalXp: 300 });

    const response = await request(app)
      .post(`/api/v1/quests/${QUEST_ID}/complete`)
      .set("Authorization", authHeader());

    expect(response.status).toBe(200);
    expect(response.body.data.totalXp).toBe(300);
    expect(response.body.data.alreadyCompleted).toBe(false);
  });

  it("returns alreadyCompleted for a repeated completion", async () => {
    prismaClientMock.quest.findUnique.mockResolvedValue({
      id: QUEST_ID,
      xp: 100,
      learningPath: { isPublished: true },
    });
    prismaClientMock.questProgress.findUnique.mockResolvedValue({
      id: "c1h4ysjkl0d0i2abcf3xyz98r",
      status: "COMPLETED",
      completedAt: new Date("2026-01-01"),
      earnedXp: 100,
    });
    prismaClientMock.user.findUnique.mockResolvedValue({ totalXp: 300 });

    const response = await request(app)
      .post(`/api/v1/quests/${QUEST_ID}/complete`)
      .set("Authorization", authHeader());

    expect(response.status).toBe(200);
    expect(response.body.data.alreadyCompleted).toBe(true);
    expect(response.body.data.totalXp).toBe(300);
  });

  it("returns 404 for a quest in an unpublished path", async () => {
    prismaClientMock.quest.findUnique.mockResolvedValue({
      id: QUEST_ID,
      xp: 100,
      learningPath: { isPublished: false },
    });

    const response = await request(app)
      .post(`/api/v1/quests/${QUEST_ID}/complete`)
      .set("Authorization", authHeader());

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("QUEST_NOT_FOUND");
  });
});

describe("GET /api/v1/auth/me", () => {
  it("returns the current user with a valid token", async () => {
    const userId = "c1h4ysjkl0d0i2abcf3xyz98u";
    prismaClientMock.user.findUnique.mockResolvedValue({
      id: userId,
      email: "ali@example.com",
      displayName: "Ali",
      role: "USER",
      createdAt: new Date("2026-01-01"),
    });

    const response = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${createAccessToken(userId)}`);

    expect(response.status).toBe(200);
    expect(response.body.data.email).toBe("ali@example.com");
    expect(response.body.data).not.toHaveProperty("passwordHash");
  });
});

describe("POST /api/v1/auth/logout", () => {
  it("returns 204 without a refresh cookie", async () => {
    const response = await request(app).post("/api/v1/auth/logout");

    expect(response.status).toBe(204);
  });
});
