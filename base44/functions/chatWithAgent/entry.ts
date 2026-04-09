import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messages, model, temperature, systemPrompt } = await req.json();
    
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    const hasKey = !!(OPENAI_API_KEY && OPENAI_API_KEY.trim());

    if (hasKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model || 'gpt-4o-mini',
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            ...messages,
          ],
          temperature: temperature ?? 0.7,
        }),
      });

      const data = await response.json();

      if (!data?.error) {
        return Response.json({ message: data?.choices?.[0]?.message?.content || '' });
      }
      // if OpenAI returns an error, fall through to Core.InvokeLLM
    }

    // Fallback: Base44 Core.InvokeLLM (no external key needed)
    const convo = [
      systemPrompt ? `System: ${systemPrompt}` : null,
      ...messages.map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`),
    ].filter(Boolean).join('\n');

    const llmRes = await base44.integrations.Core.InvokeLLM({
      prompt: convo,
    });
    const text = typeof llmRes === 'string' ? llmRes : (llmRes?.output || llmRes?.data || '');
    return Response.json({ message: text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});