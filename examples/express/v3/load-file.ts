import { readFile } from 'fs/promises';
import { existsSync } from 'fs';

export default function loadFile(filePath: string, required: boolean = true) {
    if (!existsSync(filePath)) {
        if (required) {
            throw new Error(`File not found: ${filePath}`);
        }
        return null;
    }
    return readFile(filePath, 'utf-8');
}