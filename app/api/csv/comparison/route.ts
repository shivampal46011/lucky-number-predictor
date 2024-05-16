import { NextRequest, NextResponse } from "next/server";
import { PythonShell } from "python-shell";
import { cwd } from "process";
import path from "path";



export const GET = async (req: NextRequest) => {
    try {
        const pyinstanceResult = await new Promise((resolve, reject) => {
            const pyinstance = new PythonShell(path.join(cwd(), 'python', "comparison.py"));
            pyinstance.on("message", function (message) {
              resolve(message);
            });
      
            pyinstance.end((err) => reject(err));
          });
        return NextResponse.json(JSON.parse(pyinstanceResult as string))
    } catch (error) {
        console.log(error)
        return NextResponse.json({
            success: false,
            message: "Internal Server Error"
        })
    }
}