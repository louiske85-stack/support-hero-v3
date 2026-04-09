import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import OpenAI from 'npm:openai@4.28.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // Authenticate user
        const user = await base44.auth.me();
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { messages, model, temperature, systemPrompt } = await req.json();

        const apiKey = Deno.env.get("OPENAI_API_KEY");
        if (!apiKey) {
            return Response.json({ error: "OPENAI_API_KEY is not set. Please set it in Settings -> Environment Variables." }, { status: 500 });
        }

        const openai = new OpenAI({ apiKey });

        const completion = await openai.chat.completions.create({
            model: model || 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                ...messages
            ],
            temperature: temperature || 0.7,
        });

        return Response.json({
            message: completion.choices[0].message.content
        });

    } catch (error) {
        console.error('Chat Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});