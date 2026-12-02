import { readFile } from 'node:fs/promises';



export async function loadDocument(filepath) {
    console.log("--------------- loading document -------------------")
    return await readFile(filepath, "utf-8");    
}