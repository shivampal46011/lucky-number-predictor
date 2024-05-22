import prisma from "@/lib/prisma";
import { PredictionType } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import * as zod from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { PythonShell } from "python-shell";
import path from "path";
import { cwd } from "process";
import { authOptions } from "@/lib/authoptions";

export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }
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

const MAX_RETRIES = 5;
const createPredictionValidation = zod.object({
  detail: zod.string(),
  type: zod.nativeEnum(PredictionType),
});
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API });
let luckyNumbers: number[] = [];

export const POST = async (req: NextRequest) => {
  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      const parsedBody = await req.json();
      const validatedbody = createPredictionValidation.parse(parsedBody);

      const oldWinningNumbers: number[] = await new Promise((resolve, reject) => {
        const pyinstance = new PythonShell(
          path.join(cwd(), "python", "comparison.py")
        );
        pyinstance.on("message", function (message) {
          console.log(message)
          resolve(message);
        });
        pyinstance.end((err) => reject(err));
      });

      console.log("luckyNumbers", luckyNumbers)
      const anthropicRes = await anthropic.messages.create({
        model: "claude-3-sonnet-20240229",
        max_tokens: 1024,
        system: `You are an AI assistant that generates lucky numbers and their explanations based on numerological significance. You will receive a CSV data file, a list of previously predicted lucky numbers, and a user's detail. Your task is to analyze the CSV data and choose a number from the csv no random value is allowed to choose, then use numerology to generate the most suitable lucky number for the given user's detail from given csv. Provide a response in the following format: "number=123 and message=Whatever_explanation_will_be_for_number". Do not provide any personalized explanations or calculations of numbers. and try to not use this numbers from this array :- ${luckyNumbers.map((item) => item.toString()).join(', ')}`,
        messages: [
          {
            role: "user",
            content: `${oldWinningNumbers}\n\nUser detail: ${validatedbody.detail
              }\n\nRequest type: ${validatedbody.type}`,
          },
        ],
      });
      console.log(`You are an AI assistant that generates lucky numbers and their explanations based on numerological significance. You will receive a CSV data file, a list of previously predicted lucky numbers, and a user's detail. Your task is to analyze the CSV data and choose a number from the csv no random value is allowed to choose, then use numerology to generate the most suitable lucky number for the given user's detail from given csv. Provide a response in the following format: "number=123 and message=Whatever_explanation_will_be_for_number". Do not provide any personalized explanations or calculations of numbers. and try to not use the already used numbers which are this :- ${luckyNumbers.map((item) => item.toString()).join(', ')}`)
      console.log(anthropicRes)
      const message = anthropicRes.content[0].text.split("and message=")[1];
      const luckyNumberPredicted = anthropicRes.content[0].text
        .split("number=")[1]
        .split(" ")[0];
      luckyNumbers.push(Number(luckyNumberPredicted));
      if (luckyNumbers.length > 50) {
        luckyNumbers.shift();
      }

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
      retries++;
      console.log(retries);

      if (retries === MAX_RETRIES) {
        if (error instanceof zod.ZodError) {
          return NextResponse.json(
            {
              message: error.issues,
            },
            { status: 400 }
          );
        }
        return NextResponse.json(
          {
            message: "Internal Server Error",
          },
          { status: 500 }
        );
      }
    }
  }
};