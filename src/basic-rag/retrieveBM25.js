import { chunkDocument } from "./chunkDocument.js";
import { DOCUMENT_PATHS } from "./config.js";
import { loadDocument } from "./loadDocument.js";
import { tokenizeText } from "./tokenizeText.js";

export async function retrieveBM25(query, topK = 5) {
    //Load Documents
    //Chunks
    //Tokenization

    const chunks = []
    for (const filepath of DOCUMENT_PATHS) {
        const paragraphs = chunkDocument(await loadDocument(filepath));
        for (const [index, text] of paragraphs.entries()) {
            chunks.push({
                tokens: tokenizeText(text),
                payload: {
                    text: text,
                    filepath: filepath,
                    paragraphIndex: index + 1,
                },
            })
        }
    }

    //For Each query term
    const queryTerms = [...new Set(tokenizeText(query))]; //Remove duplicates.
    const N = chunks.length;
    const termWeights = queryTerms.map((term) => {

        const df = chunks.filter(({tokens}) =>  tokens?.includes(term)).length;
        const idf = Math.log(1 + (N - df + 0.5) / df + 0.5);
        return {
            term,
            idf
        }
    })

    const k1 = 1.2;
    const b = 0.75;

    const totalTokens = chunks.reduce(
        (sum, chunk) => chunk.tokens.length + sum,
        0
    )
    const avgdl = totalTokens / chunks.length;

    const scoredChunks = chunks.map(({payload, tokens}) => {
        let score = 0;
        for (const {term, idf} of termWeights) {
            const tf = tokens.filter((token) => token === term).length;
            const d = tokens.length;

            const lengthNorm = 1 - b + b * (d/avgdl);

            score = (idf * (tf * (k1 + 1))) / (tf + k1 * lengthNorm);
            
        }
        return {
            payload,
            score
        }
    });

    return scoredChunks
        .filter(({score}) => score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, topK) //To get top 5 results
}
