import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/authoptions";

// Prevent static generation timeout
export const dynamic = "force-dynamic";

export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    const fifteenDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 15);

    const [
      totalPredictions,
      todaysPredictions,
      luckyNumberCount,
      luckyBallCount,
      luckyWheelCount,
      luckyProphetCount,
      tarotCount,
      luckyNumber15,
      luckyBall15,
      luckyWheel15,
      luckyProphet15,
      tarot15,
      last5DaysPredictions,
      threeBallCount,
      fourBallCount,
    ] = await Promise.all([
      prisma.prediction.count(),
      prisma.prediction.count({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.prediction.count({ where: { type: "LUCKY_NUMBER" } }),
      prisma.prediction.count({ where: { type: "LUCKY_BALL" } }),
      prisma.prediction.count({ where: { type: "LUCKY_WHEEL" } }),
      prisma.prediction.count({ where: { type: "LUCKY_PROPHET" } }),
      prisma.prediction.count({ where: { type: "TAROT" } }),
      prisma.prediction.count({
        where: { type: "LUCKY_NUMBER", createdAt: { gt: fifteenDaysAgo } },
      }),
      prisma.prediction.count({
        where: { type: "LUCKY_BALL", createdAt: { gt: fifteenDaysAgo } },
      }),
      prisma.prediction.count({
        where: { type: "LUCKY_WHEEL", createdAt: { gt: fifteenDaysAgo } },
      }),
      prisma.prediction.count({
        where: { type: "LUCKY_PROPHET", createdAt: { gt: fifteenDaysAgo } },
      }),
      prisma.prediction.count({
        where: { type: "TAROT", createdAt: { gt: fifteenDaysAgo } },
      }),
      prisma.prediction.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.prediction.count({
        where: { ball: "THREE_BALL", createdAt: { gt: fifteenDaysAgo } },
      }),
      prisma.prediction.count({
        where: { ball: "FOUR_BALL", createdAt: { gt: fifteenDaysAgo } },
      }),
    ]);

    return NextResponse.json({
      totalPredictions,
      todaysPredictions,
      typesOfPredictions: {
        lucky_number: luckyNumberCount,
        lucky_ball: luckyBallCount,
        lucky_wheel: luckyWheelCount,
        lucky_prophet: luckyProphetCount,
        tarot: tarotCount,
      },
      last15DaysPredictions: {
        lucky_number: luckyNumber15,
        lucky_ball: luckyBall15,
        lucky_wheel: luckyWheel15,
        lucky_prophet: luckyProphet15,
        tarot: tarot15,
      },
      last5DaysPredictions,
      threeBallCount,
      threeBallCountLast15Days: threeBallCount,
      fourBallCount,
      fourBallCountLast15Days: fourBallCount,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
};
