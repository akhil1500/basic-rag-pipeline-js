export function buildContext(chunks=[]) {
    return chunks
        .map((chunk, index) => {
            const {text, filepath} = chunk?.payload;
            return `File: ${filepath} - Paragraph ${index + 1}: '${text}'`
        }).join("\n\n")
}