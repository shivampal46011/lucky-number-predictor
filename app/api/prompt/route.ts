import { authOptions } from "@/lib/authoptions";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import * as z from 'zod'

const schema = z.object({
    prompt: z.string()
})

export const GET = async (req: NextRequest) => {
    try {
        const session = await getServerSession(authOptions);
        if(!session) {
            return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
        }
        const prompt = await prisma.prompt.findFirst()
        return NextResponse.json(prompt)
    } catch (err){
        console.log(err)
        return NextResponse.json({
            message: "Internal Server Error"
        }, {
            status: 500
        })
    }
}

export const POST = async (req: NextRequest) => {
    try {
        const session = await getServerSession(authOptions);
        if(!session) {
            return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
        }

        if(!session) {
            return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
        }

        const prevPrompt = await prisma.prompt.findFirst()

        const body = schema.parse((await req.json()))

        if(!prevPrompt) {
            await prisma.prompt.create({
                data: {
                    prompt: body.prompt,
                }
            })
        } else {
            await prisma.prompt.update({
                where: {
                    id: prevPrompt.id
                },
                data: {
                    prompt: body.prompt,
                }
            })
        }

        return NextResponse.json({
            success: false,
            result: "Successfully updated prompt"
        })

    } catch (error) {
        console.log(error)
        return NextResponse.json({
            success: false,
            result: "Something went wrong"
        }, {
            status: 500
        })
    }
}