const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: process.env.OPENAI_API_KEY, 
});

const analyzeIdea = async (title, description) => {
  const prompt = `
You are an expert startup consultant. Analyze the given startup idea
and return a structured JSON object with the fields: problem,
customer, market, competitor, tech_stack, risk_level,
profitability_score, justification.

Rules:
- Keep answers concise and realistic.
- 'competitor' should contain exactly 3 competitors with one-line differentiation each.
- 'tech_stack' should be 4–6 practical technologies for MVP.
- 'profitability_score' must be an integer between 0–100.

Return ONLY JSON.

Input:
{
  "title": "${title}",
  "description": "${description}"
}
`;

  const completion = await client.chat.completions.create({
    model: "meta-llama/Llama-3.1-8B-Instruct",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.6,
  });

  const text = completion.choices[0].message.content;

  // Safe JSON extraction
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Invalid AI response format");
  }

  return JSON.parse(text.substring(start, end + 1));
};

module.exports = analyzeIdea;
