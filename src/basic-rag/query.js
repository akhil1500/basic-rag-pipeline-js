import { buildContext } from "./buildContext.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveBM25 } from "./retrieveBM25.js";
import { retrieveChunks } from "./retrieveChunks.js";
import { rrf } from "./rrf.js";

const query = "Who studied at Bryanston High School?";


const [queryEmbedding] = await createEmbeddings([query]);

const result = await Promise.all([
    retrieveChunks(queryEmbedding, 7),
    retrieveBM25(query, 7)
])

//Dense Retrieval/Vector Search/ Semantic Search
const vectorChunks = result[0];

// Keyword Search - retrieveBM25.js
const bm25Chunks = result[1];

// RRF
const relevantChunks = rrf([vectorChunks, bm25Chunks], 3);

const context = buildContext(relevantChunks);

const response = await generateResponse(query, context);

console.log("Response", response);