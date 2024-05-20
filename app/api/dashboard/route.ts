import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";


export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session?.user.email!,
      },
    });

    if (!user) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    const totalPredictions = await prisma?.prediction.count();

    const todaysPredictions = await prisma?.prediction.count({
      where: {
        createdAt: {
          equals: new Date(),
        },
      },
    });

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

    const last5DaysPredictions = await prisma?.prediction.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5
    });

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
