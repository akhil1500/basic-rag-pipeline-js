import {OpenAI} from 'openai'
import "dotenv/config";


const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,

})

export async function generateResponse(userQuery, context) {
    console.log("##### Getting Response #######")
    const response = await openai.responses.create({
        model: "gpt-6-luna",
        input: 
            `User Query: ${userQuery}
            Context: ${context}
            `
        ,
        instructions:
            `You are an helpful AI assistant that answers questions using given User query and context.
            If your answer is not in the context then please politely say that the knowledge base does not have an answer.
            DO NOT EVER ANSWER OUT OF CONTEXT.
            Write the answer in basic plain english.
            Along with the answer, always give information about the file and paragraph where the answer exist, this information is available in the context.
            If the answer lies in multiple files or paragraph, include both of them in Ref.
            `,
    })
    return response.output_text;
}