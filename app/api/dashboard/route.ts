import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/authoptions";

export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    const totalPredictions = await prisma?.prediction.count();

    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    const todaysPredictions = await prisma?.prediction.count({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    console.log(startDate, endDate);

    const typesOfPredictions = {
      lucky_number: await prisma.prediction.count({
        where: { type: "LUCKY_NUMBER" },
      }),
      lucky_ball: await prisma.prediction.count({
        where: { type: "LUCKY_BALL" },
      }),
      lucky_wheel: await prisma.prediction.count({
        where: { type: "LUCKY_WHEEL" },
      }),
      lucky_prophet: await prisma.prediction.count({
        where: { type: "LUCKY_PROPHET" },
      }),
      tarot: await prisma.prediction.count({ where: { type: "TAROT" } }),
    };

    // Calculate the date 15 days ago
    const fifteenDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 15);

    const last15DaysPredictions = {
      lucky_number: await prisma.prediction.count({
        where: { type: "LUCKY_NUMBER", createdAt: { gt: fifteenDaysAgo } },
      }),
      lucky_ball: await prisma.prediction.count({
        where: { type: "LUCKY_BALL", createdAt: { gt: fifteenDaysAgo } },
      }),
      lucky_wheel: await prisma.prediction.count({
        where: { type: "LUCKY_WHEEL", createdAt: { gt: fifteenDaysAgo } },
      }),
      lucky_prophet: await prisma.prediction.count({
        where: { type: "LUCKY_PROPHET", createdAt: { gt: fifteenDaysAgo } },
      }),
      tarot: await prisma.prediction.count({
        where: { type: "TAROT", createdAt: { gt: fifteenDaysAgo } },
      }),
    };

    const last5DaysPredictions = await prisma.prediction.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    });

    const threeBallCount = await prisma.prediction.count({
      where: { ball: "THREE_BALL", createdAt: { gt: fifteenDaysAgo } },
    });

    const fourBallCount = await prisma.prediction.count({
      where: { ball: "FOUR_BALL", createdAt: { gt: fifteenDaysAgo } },
    });

    const threeBallCountLast15Days = await prisma.prediction.count({
      where: { ball: "THREE_BALL", createdAt: { gt: fifteenDaysAgo } },
    });

    const fourBallCountLast15Days = await prisma.prediction.count({
      where: { ball: "FOUR_BALL", createdAt: { gt: fifteenDaysAgo } },
    });

    console.log({
      totalPredictions,
      todaysPredictions,
      typesOfPredictions,
      threeBallCount,
      threeBallCountLast15Days,
      fourBallCount,
      fourBallCountLast15Days,
      last15DaysPredictions,
      last5DaysPredictions,
    });

    return NextResponse.json({
      totalPredictions,
      todaysPredictions,
      typesOfPredictions,
      threeBallCount,
      threeBallCountLast15Days,
      fourBallCount,
      fourBallCountLast15Days,
      last15DaysPredictions,
      last5DaysPredictions,
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json({
      message: "Internal Server Error",
    });
  }
};
