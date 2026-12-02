import { QdrantClient } from '@qdrant/js-client-rest';
import "dotenv/config"

import CONSTANTS from './constants.js';

const COLLECTOIN_NAME = 'people';

const qdrant = new QdrantClient({
    url: process.env.QDRANT_HOST,
    apiKey: process.env.QDRANT_API_KEY
});


export async function retrieveChunks(embedding, topK) {
    const results = await qdrant.query("people", {
        query: embedding,
        with_payload: true,
        limit: topK, // top k results
        // score_threshold: 0.5,
    });
    return results.points;
}