interface QwenResponse {
  text: string;
  tags: string[];
  metadata: Record<string, any>;
}

interface QwenConfig {
  model: string;
  temperature: number;
  maxTokens: number;
}

const DEFAULT_CONFIG: QwenConfig = {
  model: 'qwen-turbo',
  temperature: 0.7,
  maxTokens: 1000,
};

export async function generateWithQwen(
  prompt: string,
  config: Partial<QwenConfig> = {}
): Promise<QwenResponse> {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const apiKey = process.env.QWEN_API_KEY;

  if (!apiKey) {
    throw new Error('QWEN_API_KEY environment variable is not set');
  }

  try {
    const response = await fetch('https://api.qwen.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: finalConfig.model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that generates professional profile content.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: finalConfig.temperature,
        max_tokens: finalConfig.maxTokens,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);

    return {
      text: content.description || '',
      tags: content.tags || [],
      metadata: {
        model: finalConfig.model,
        confidence: content.confidence || 1.0,
        usage: data.usage,
      },
    };
  } catch (error) {
    console.error('Error calling Qwen API:', error);
    throw new Error('Failed to generate content with Qwen AI');
  }
} 