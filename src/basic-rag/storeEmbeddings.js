import { QdrantClient } from '@qdrant/js-client-rest';
import "dotenv/config"

import CONSTANTS from './constants.js';
import { randomUUID } from 'node:crypto';

const COLLECTOIN_NAME = 'people';

const qdrant = new QdrantClient({
    url: process.env.QDRANT_HOST,
    apiKey: process.env.QDRANT_API_KEY
});



const collectionExists = await qdrant.collectionExists(COLLECTOIN_NAME);
console.log(collectionExists)
if (!collectionExists.exists) {
    await qdrant.createCollection(COLLECTOIN_NAME, {
      vectors: { size: CONSTANTS.OPEN_API_DIMENSIONS, distance: "Cosine" },
    });
}



export async function storeEmbeddings(filepath='', chunks=[], embeddings=[]) {
    console.log(`--------------- Upserting Points: ${embeddings.length} ------------------`)
    const points = chunks.map((chunk, index) => ({
        id: randomUUID(),
        vector: embeddings[index],
        payload: { text: chunk, filepath, paragraphIndex: index + 1 },
    }));

    await qdrant.upsert("people", { points });
}