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
      name: await prisma?.prediction.count({ where: { type: "NAME" } }),
      dob: await prisma?.prediction.count({ where: { type: "DOB" } }),
      dream: await prisma?.prediction.count({ where: { type: "DREAM" } }),
    };

    const last15DaysPredictions = {
      name: await prisma?.prediction.count({
        where: {
          type: "NAME",
          createdAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15) },
        },
      }),
      dob: await prisma?.prediction.count({
        where: {
          type: "DOB",
          createdAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15) },
        },
      }),
      dream: await prisma?.prediction.count({
        where: {
          type: "DREAM",
          createdAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15) },
        },
      }),
    };

    const last5DaysPredictions = await prisma.prediction.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5
    });

    console.log({
      totalPredictions,
      todaysPredictions,
      typesOfPredictions,
      last15DaysPredictions,
      last5DaysPredictions,
    })

    return NextResponse.json({
      totalPredictions,
      todaysPredictions,
      typesOfPredictions,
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