# Basic RAG Pipeline in JavaScript

A learning project that answers questions using local text documents, OpenAI embeddings, and a Qdrant vector database. It combines semantic search with a custom BM25 keyword retriever, merges their results through a reciprocal rank fusion (RRF) implementation, and sends the retrieved context to an OpenAI model to generate an answer.

The repository also includes a separate TypeScript demo for searching restaurant menu items with Qdrant inference.

## How it works

```mermaid
flowchart TD
    A[Local text documents] --> B[Split into chunks]
    B --> C[OpenAI embeddings]
    C --> D[Qdrant: people collection]
    Q[Question] --> E[OpenAI query embedding]
    E --> F[Semantic search: top 7]
    D --> F
    A --> G[Tokenization and BM25: top 7]
    Q --> G
    F --> H[RRF merge: top 3]
    G --> H
    H --> I[Build context with file references]
    I --> J[OpenAI response generation]
    Q --> J
    J --> K[Print answer]
```

**Indexing:** `src/basic-rag/index.js` reads each file listed in `config.js`, splits its text into chunks, generates embeddings with `text-embedding-3-small`, and stores the vectors with their source text and file metadata. The `people` collection is created automatically if it does not exist, using 1,536-dimensional vectors and cosine distance.

**Querying:** `src/basic-rag/query.js` embeds a question, then starts semantic search and keyword search together using `Promise.all`. It retrieves seven semantic matches from Qdrant and searches the configured local files with the custom BM25 implementation for seven keyword matches. After both searches finish, the RRF implementation merges these lists and returns up to three chunks. Those chunks become the context for answer generation. The prompt asks the model to answer only from that context, include file and paragraph references, and acknowledge when the context does not contain an answer. These result limits are set in `query.js`.

## Requirements

- Node.js 22 or newer for the installed OpenAI and Qdrant clients. Node.js 24 can also run the optional TypeScript demo directly.
- npm.
- An OpenAI API key with access to the embedding and response models used in the code.
- A reachable Qdrant instance, such as a Qdrant Cloud cluster, and its API key if authentication is enabled.

## Setup

### 1. Install dependencies

```sh
git clone https://github.com/akhil1500/basic-rag-pipeline-js.git
cd basic-rag-pipeline-js
npm ci
```

### 2. Configure credentials

Create a `.env` file in the repository root:

```dotenv
OPENAI_API_KEY=your_openai_api_key
QDRANT_HOST=https://your-cluster-endpoint
QDRANT_API_KEY=your_qdrant_api_key
```

The scripts load this file through `dotenv/config`. `.env` and `node_modules` are excluded from Git.

The response model is currently hardcoded as `gpt-6-luna` in `src/basic-rag/generateResponse.js`. Check that your API account supports that model, or change the `model` value to one available to your account. There is no environment variable for selecting the model.

### 3. Choose the documents

The repository includes text files about Dario Amodei, Elon Musk, Sam Altman, and Sundar Pichai under `src/docs/`.

Edit `DOCUMENT_PATHS` in `src/basic-rag/config.js` to select the files used for both indexing and keyword search. For example, to include all four supplied files once:

```js
export const DOCUMENT_PATHS = [
    "./src/docs/dario.txt",
    "./src/docs/musk.txt",
    "./src/docs/sam.txt",
    "./src/docs/sundar.txt"
];
```

The checked-in configuration currently lists `dario.txt` three times and `musk.txt` once; it does not include `sam.txt` or `sundar.txt`.

## Run the pipeline

Run commands from the repository root so the relative document paths and `.env` file resolve correctly.

### 1. Index the documents

```sh
node src/basic-rag/index.js
```

This calls OpenAI to generate embeddings and writes points to the Qdrant `people` collection. Each point contains a random UUID, a vector, and a payload with `text`, `filepath`, and `paragraphIndex`.

Indexing generates new UUIDs on every run, so running it again adds more points rather than replacing the existing document chunks. Keep the indexed documents aligned with `DOCUMENT_PATHS` when changing the corpus.

### 2. Ask a question

Edit the `query` constant in `src/basic-rag/query.js`. Its current value is:

```js
const query = "Who studied at Bryanston High School?";
```

Then run:

```sh
node src/basic-rag/query.js
```

The script prints progress messages followed by `Response` and the generated answer. The question is configured in the source file; the script does not currently accept command-line arguments or interactive input.

## Project structure

```text
src/
  basic-rag/
    index.js              # Document indexing entry point
    query.js              # Question-answering entry point
    config.js             # Document paths and embedding configuration exports
    constants.js          # Embedding dimension used by the active pipeline
    loadDocument.js       # Read UTF-8 text files
    chunkDocument.js      # Split text on CRLF line endings
    createEmbeddings.js   # Generate OpenAI embeddings
    storeEmbeddings.js    # Create the collection and upsert points
    retrieveChunks.js     # Qdrant vector search
    tokenizeText.js       # Normalize text and filter tokens / stop words
    retrieveBM25.js       # Custom keyword ranking
    rrf.js                # Merge ranked retrieval results
    buildContext.js       # Format retrieved chunks for the prompt
    generateResponse.js   # Generate an answer using the retrieved context
  docs/                   # Sample text documents
  qdrant-demo/
    indexing.ts           # Index sample restaurant menu items
    search.ts             # Search menu items using Qdrant inference
```

`fast-bm25` is installed, but the current keyword retriever uses the implementation in `retrieveBM25.js` instead of that package. The active embedding model is set in `createEmbeddings.js`, and its dimension comes from `constants.js`; the similarly named exports in `config.js` are not used to configure those calls.

## Optional: Qdrant menu search demo

This demo is independent of the RAG pipeline. It creates an `items` collection with 384-dimensional vectors and cosine distance, then indexes sample menu items using the Qdrant inference model `sentence-transformers/all-MiniLM-L6-v2`. It requires a Qdrant deployment configured to support inference for that model; these scripts do not generate the menu embeddings through OpenAI.

With Node.js 24 and the Qdrant environment variables configured, run:

```sh
node src/qdrant-demo/indexing.ts
node src/qdrant-demo/search.ts
```

The search script queries for `tofu dishes` and prints the five returned items with their scores, descriptions, prices, and categories. Change `queryText` in `search.ts` to try another search.

The demo indexing script creates `items` unconditionally, so it can fail if that collection already exists. The main RAG indexing script checks for its `people` collection first.

## Current limitations

This is an exploratory implementation. Some details affect retrieval quality and source references:

- **Chunking:** text is split on Windows CRLF (`\r\n`) line endings. Files containing only LF (`\n`) line endings remain a single chunk. There is no token limit or chunk overlap.
- **Keyword ranking:** the BM25 implementation overwrites the score for each query term rather than accumulating it, and its IDF expression needs correction. Terms absent from the corpus can produce non-finite scores.
- **Rank fusion:** the RRF implementation overwrites a chunk's score when it appears again, instead of adding contributions across result lists.
- **Source references:** vector payloads use zero-based paragraph indexes, while keyword payloads use one-based indexes. This can prevent the same paragraph from being merged correctly. The context builder labels paragraphs by their position in the retrieved results rather than their original document position.
- **Answer grounding:** using only the provided context is a prompt instruction; generated answers and references are not validated by the code.
- **Execution:** the project runs as scripts. It has no web interface, API server, automated test suite, or retry handling. `npm test` is a placeholder that exits with an error.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Missing API key or authentication error | Confirm that `.env` is in the repository root and contains the appropriate credentials. |
| Qdrant connection error | Check `QDRANT_HOST`, the API key, and whether the instance is reachable. |
| `people` collection is missing | Run `node src/basic-rag/index.js` before querying. |
| Model access error | Check the model configured in `generateResponse.js` and your OpenAI account's access. |
| Vector dimension mismatch | Ensure the embedding dimension matches the existing collection. The main pipeline currently uses 1,536 dimensions. |
| Irrelevant or missing results | Check `DOCUMENT_PATHS`, indexed content, line endings, and the ranking limitations above. |
| Menu demo inference error | Check that the Qdrant deployment supports the configured inference model. |
