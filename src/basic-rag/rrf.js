export function rrf(resultList=[], topK = 3) {
    const c = 60;
    const fusedMap = new Map()

    for(const results of resultList) {
        let rank = 0;
        for (const {payload} of results) {
            // console.log(result.payload)
            rank = rank + 1;
            const key = `${payload?.filepath}#${payload?.paragraphIndex}`;
            if (!fusedMap.has(key)) {
                fusedMap.set(key, {payload, score: 0});
            }
            const score = 1 / (c + rank);
            fusedMap.get(key).score = fusedMap.get(key).score + score;
        }
    }
    return [...fusedMap.values()].sort((a, b) => b.score - a.score).slice(0, topK);
}