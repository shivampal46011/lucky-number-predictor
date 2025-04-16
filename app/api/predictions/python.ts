import { PythonShell, Options as PythonShellOptions } from "python-shell";
import path from "path";
import { cwd } from "process";

export async function runPythonScript(scriptName: string, args: string[] = []): Promise<string> {
    const scriptPath = path.join(cwd(), "python", scriptName);
    const options: PythonShellOptions = {
        mode: 'text', // Ensure text mode
        pythonPath: process.env.PYTHON_PATH, // Optional: Specify python path if needed
        scriptPath: path.dirname(scriptPath), // Specify directory containing the script
        args: args
    };

    console.log(`Running Python script: ${scriptName} with args: ${args.join(', ')}`);

    return new Promise((resolve, reject) => {
        let output = '';
        const pyShell = new PythonShell(path.basename(scriptPath), options);

        pyShell.on('message', (message) => {
            output += message;
        });

        pyShell.on('stderr', (stderr) => {
            console.warn(`[${scriptName} stderr]: ${stderr}`);
        });

        pyShell.on('error', (err) => {
            console.error(`Error executing Python script ${scriptName}:`, err);
            reject(new Error(`Python script '${scriptName}' execution error.`));
        });

        pyShell.end((err, code, signal) => {
            if (err) {
                console.error(`Python script ${scriptName} ended with error:`, err);
                reject(new Error(`Python script '${scriptName}' failed.`));
            } else if (code !== 0 && code !== null) {
                 console.error(`Python script ${scriptName} exited with code ${code}.`);
                 reject(new Error(`Python script '${scriptName}' exited abnormally (code ${code}). Output: ${output}`));
            } else {
                console.log(`Python script ${scriptName} finished successfully. Raw output length: ${output.length}`);
                resolve(output);
            }
        });
    });
}