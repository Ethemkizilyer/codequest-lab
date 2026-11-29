import { QuestProgressStatus } from "../../generated/prisma/client.js";
import { AppError } from "../../errors/app-error.js";
import { prisma } from "../../lib/prisma.js";

export const getDashboardSummary = async (
  userId: string,
) => {
  const [user, totalQuestCount, completedQuestCount, recentQuests] =
    await Promise.all([
      prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          displayName: true,
          totalXp: true,
        },
      }),

      prisma.quest.count({
        where: {
          learningPath: {
            isPublished: true,
          },
        },
      }),

      prisma.questProgress.count({
        where: {
          userId,
          status: QuestProgressStatus.COMPLETED,
          quest: {
            learningPath: {
              isPublished: true,
            },
          },
        },
      }),

      prisma.questProgress.findMany({
        where: {
          userId,
          status: QuestProgressStatus.COMPLETED,
          quest: {
            learningPath: {
              isPublished: true,
            },
          },
        },
        orderBy: {
          completedAt: "desc",
        },
        take: 5,
        select: {
          id: true,
          completedAt: true,
          earnedXp: true,
          quest: {
            select: {
              id: true,
              slug: true,
              title: true,
              difficulty: true,
              learningPath: {
                select: {
                  slug: true,
                  title: true,
                },
              },
            },
          },
        },
      }),
    ]);

  if (user === null) {
    throw new AppError({
      statusCode: 404,
      code: "USER_NOT_FOUND",
      message: "User was not found",
    });
  }

  const completionPercentage =
    totalQuestCount === 0
      ? 0
      : Math.round(
          (completedQuestCount / totalQuestCount) * 100,
        );

  return {
    user,
    progress: {
      completedQuestCount,
      totalQuestCount,
      completionPercentage,
    },
    recentQuests,
  };
};