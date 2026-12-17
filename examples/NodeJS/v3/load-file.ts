import { readFile } from 'fs/promises';

export default async function loadFile(filePath: string, required = false) {
    try {
        return await readFile(filePath, {
            encoding: 'utf-8'
        });
    } catch (error) {
        throw new Error(`Failed to load file at ${filePath}:`, { cause: error });
    }
}
