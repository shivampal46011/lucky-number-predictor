import prisma from "@/lib/prisma";
import { PredictionType } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import * as zod from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { PythonShell } from "python-shell";
import path from "path";
import { cwd } from "process";

export const GET = async (req: NextRequest) => {
  try {
    const searchParams = new URL(req.url).searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const itemsPerPage = parseInt(searchParams.get("items") || "5", 10);
    const type = searchParams.get("type") as any;
    const searchTerm = searchParams.get("search") || "";
    console.log(type);

    const totalItems = await prisma.prediction.count({
      where: {
        OR: [
          { detail: { contains: searchTerm, mode: "insensitive" } },
          { prediction: { contains: searchTerm, mode: "insensitive" } },
          { score: { contains: searchTerm } },
        ],
        ...(type && type !== "ALL" && { type }),
      },
    });
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const predictions = await prisma.prediction.findMany({
      where: {
        OR: [
          { detail: { contains: searchTerm, mode: "insensitive" } },
          { prediction: { contains: searchTerm, mode: "insensitive" } },
          { score: { contains: searchTerm } },
        ],
        ...(type && type !== "ALL" && { type }),
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * itemsPerPage,
      take: itemsPerPage,
    });

    return NextResponse.json({
      results: predictions,
      totalPages,
      totalItems,
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
};

const createPredictionValidation = zod.object({
  detail: zod.string(),
  type: zod.nativeEnum(PredictionType),
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API,
});

export const POST = async (req: NextRequest) => {
  try {
    const session = await getServerSession();
    const user = await prisma.user.findFirst({
      where: {
        username: session?.user.username!,
      },
    });
    if (!user) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/auth/signin`);
    }

    const parsedBody = await req.json();
    const validatedbody = createPredictionValidation.parse(parsedBody);

    const pyinstanceResult = await new Promise((resolve, reject) => {
      const pyinstance = new PythonShell(
        path.join(cwd(), "python", "convertToText.py")
      );
      pyinstance.on("message", function (message) {
        resolve(message);
      });

      pyinstance.end((err) => reject(err));
    });

    const anthropicRes = await anthropic.messages.create({
      model: "claude-3-sonnet-20240229",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `${pyinstanceResult} this is the past results data in csv format i want you to guess most suitable lucky number from this csv only no random values are allowed using numerology and give explanation of the number dont give personalised explaination and calculation of numbers explaining how you got this result instead give general explanation of significance of number just like the example like this "819 = This number can represent the end of a phase or cycle (8), as well as introspection and reflection (1 and 9). In the context of the dream, it could symbolize the necessity to let go of certain aspects of life or past experiences." considering the user's detail like dob, name or dream. here is the detail = "${
            validatedbody.detail
          }" and also as i shared example i want response like that no need to add anything other than that and also the response should be wrapped in backtick and the predicted number should be wrapped in quotation for example ${`"214" = ....`}`,
        },
      ],
    });
    console.log(anthropicRes);

    const message = anthropicRes.content[0].text.split("=")[1].replace("`", "");
    const luckyNumberPredicted = anthropicRes.content[0].text.split('"')[1];
    console.log("message", message);
    console.log("lucky number", luckyNumberPredicted);

    const score = await new Promise((resolve, reject) => {
      const pyinstance = new PythonShell(
        path.join(cwd(), "python", "score.py"),
        {
          args: [luckyNumberPredicted],
        }
      );
      pyinstance.on("message", function (message) {
        console.log("score message", message);
        const result = JSON.parse(message);
        console.log(result);
        resolve(`${result["win_possibility"]}/${result["ratio"]}`);
      });

      pyinstance.end((err) => reject(err));
    });

    await prisma.prediction.create({
      data: {
        type: validatedbody.type,
        number: Number(luckyNumberPredicted),
        prediction: message,
        detail: validatedbody.detail,
        score: score as string,
        userId: user.id,
      },
    });

    return NextResponse.json({
      result: {
        number: luckyNumberPredicted,
        explanation: message,
        score: score as string,
      },
    });
  } catch (error) {
    console.log(error);
    if (error instanceof zod.ZodError) {
      return NextResponse.json(
        {
          message: error.issues,
        },
        {
          status: 400,
        }
      );
    }
    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
};
