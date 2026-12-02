export function chunkDocument(text='') {
    console.log("**************** Creating Chunks ********************\n")
    const chunks = text
        .trim()
        .split('\r\n')
        .filter(Boolean)
        .map(chunk => chunk.trim());

    return chunks;
}