import {OpenAI} from 'openai'
import "dotenv/config";

import CONSTANTS from './constants.js';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,

})


export async function createEmbeddings(chunks=[]) {
    console.log("################# Creating Embeddings #####################")
    const embeddings = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: chunks,
        dimensions: CONSTANTS.OPEN_API_DIMENSIONS,
        encoding_format: 'float'
    });

    return embeddings?.data?.map((item) => item.embedding);
}
