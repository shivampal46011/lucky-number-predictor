import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { getSession } from "next-auth/react";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route";
import { z } from "zod";
import bcryptjs from "bcryptjs";

export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    console.log(session)
    if (!session) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    const user = await prisma.user.findUnique({
      where: {
        id: session?.user.id,
      },
    });

    if (!user) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    return NextResponse.json(user);
  } catch (error) {
    console.log(error);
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

const updatePasswordSchema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmPassword: z.string().optional(),
  username: z.string().min(2).max(50).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const PATCH = async (req: NextRequest) => {
  try {
    const parsedBody = await req.json();
    console.log(parsedBody)
    const validatedbody = updatePasswordSchema.parse(parsedBody);
    const session = await getServerSession(authOptions);
    console.log(session)
    if (!session) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    const user = await prisma.user.findUnique({
      where: {
        id: session?.user.id,
      },
    });

    if (!user) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    if (
      validatedbody.newPassword &&
      validatedbody.confirmPassword &&
      validatedbody.currentPassword
    ) {
      if (
        validatedbody.newPassword !== "" &&
        validatedbody.confirmPassword !== "" &&
        validatedbody.currentPassword !== ""
      ) {
        // check new password and confirm password are matching or not
        const checkForConfirmAndNewPasswordMatch =
          validatedbody.confirmPassword === validatedbody.newPassword;

        if (!checkForConfirmAndNewPasswordMatch) {
          throw new z.ZodError([
            {
              code: "custom",
              message: "Password are not matching",
              path: ["confirmPassword", "newPassword"],
            },
          ]);
        }

        // check if currentPassword is correctPassword
        const isPasswordValid = bcryptjs.compare(
          validatedbody?.currentPassword,
          user.password
        );

        if (!isPasswordValid) {
          throw new z.ZodError([
            {
              code: "custom",
              message: "Invalid password",
              path: ["currentPassword"],
            },
          ]);
        }

        const hashedPassword = await bcryptjs.hash(
          validatedbody.newPassword,
          10
        );

        await prisma.user.update({
          where: {
            id: user.id,
          },
          data: {
            password: hashedPassword,
          },
        });
      }
    }

    if (
      validatedbody.email !== "" ||
      validatedbody.phone !== "" ||
      validatedbody.username !== ""
    ) {
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          ...(validatedbody.email !== "" && { email: validatedbody.email }),
          ...(validatedbody.phone !== "" && { phone: validatedbody.phone }),
          ...(validatedbody.username !== "" && { username: validatedbody.username }),
        },
      });
    }

    return NextResponse.json({ message: "updates has been made" });
  } catch (error) {
    console.log(error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        message: error.issues,
      }, {
        status: 404
      });
    }

    return NextResponse.json({
      message: "Internal Server Error",
    });
  }
};
