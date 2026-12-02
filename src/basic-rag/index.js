import { chunkDocument } from "./chunkDocument.js";
import { DOCUMENT_PATHS } from "./config.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { loadDocument } from "./loadDocument.js";
import { storeEmbeddings } from "./storeEmbeddings.js";


for (const filepath of DOCUMENT_PATHS) {
    await indexDocuments(filepath);
}

async function indexDocuments(filepath) {
    const data = await loadDocument(filepath);
    
    const chunks = await chunkDocument(data);
    
    const embeddings = await createEmbeddings(chunks);
    
    await storeEmbeddings(filepath, chunks, embeddings);
}
