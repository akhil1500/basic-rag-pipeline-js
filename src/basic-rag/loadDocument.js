import { readFile } from 'node:fs/promises';



export async function loadDocument(filepath) {
    console.log("--------------- loading document -------------------\n")
    return await readFile(filepath, "utf-8");    
}