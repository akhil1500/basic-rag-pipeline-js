import { buildContext } from "./buildContext.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveBM25 } from "./retrieveBM25.js";
import { retrieveChunks } from "./retrieveChunks.js";
import { rrf } from "./rrf.js";

const query = "Who studied at Bryanston High School?";


const [queryEmbedding] = await createEmbeddings([query]);

const vectorChunks = await retrieveChunks(queryEmbedding, 5); //Dense Retrieval/Vector Search/ Semantic Search

// Keyword Search - retrieveBM25.js
const bm25Chunks = await retrieveBM25(query, 3);

// RRF
const relevantChunks = rrf([vectorChunks, bm25Chunks], 5);

const context = buildContext(relevantChunks);

const response = await generateResponse(query, context);

console.log("Response", response);