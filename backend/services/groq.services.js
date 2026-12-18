import axios from "axios";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "qwen/qwen3.8-27b";
const FALLBACK_GROQ_MODELS = [
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
];

const getGroqConfig = () => {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === "your_groq_api_key") {
    const err = new Error("GROQ_API_KEY is not configured in backend/.env");
    err.status = 503;
    throw err;
  }

  const primary = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const models = [
    primary,
    ...FALLBACK_GROQ_MODELS.filter((m) => m !== primary),
  ];

  return { apiKey, models };
};

const requestGroq = async ({ apiKey, model, messages, jsonMode, temperature, maxTokens }) => {
  const payload = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
  };

  if (jsonMode) {
    payload.response_format = { type: "json_object" };
  }

  const response = await axios.post(GROQ_API_URL, payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    timeout: 60000,
  });

  const rawContent = response?.data?.choices?.[0]?.message?.content;
  if (!rawContent || typeof rawContent !== "string") {
    throw new Error("Groq returned an empty response");
  }

  return rawContent.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
};

/**
 * Send a chat-completion request to Groq and return the assistant text.
 * Automatically falls back across supported models if a model is unavailable.
 */
export const askGroq = async (
  messages,
  { jsonMode = false, temperature = 0.6, maxTokens = 4096 } = {}
) => {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("Message array is empty.");
  }

  const { apiKey, models } = getGroqConfig();
  let lastError;

  for (const model of models) {
    try {
      return await requestGroq({
        apiKey,
        model,
        messages,
        jsonMode,
        temperature,
        maxTokens,
      });
    } catch (error) {
      lastError = error;
      const status = error.response?.status;
      const code = error.response?.data?.error?.code;
      const retryable = status === 404 || status === 429 || code === "model_not_found";
      if (!retryable) break;
      console.warn(`Groq model "${model}" unavailable (${status || code}), trying next fallback...`);
    }
  }

  const status = lastError?.response?.status;
  const apiMessage = lastError?.response?.data?.error?.message;
  console.error("Groq API Error:", lastError?.response?.data || lastError?.message);
  const wrapped = new Error(
    apiMessage
      ? `Groq API error (${status}): ${apiMessage}`
      : lastError?.message || "Groq request failed"
  );
  if (status && status >= 400 && status < 500) {
    wrapped.status = status === 401 ? 502 : status;
  }
  throw wrapped;
};

const normalizeJsonStrings = (value) => {
  if (typeof value === "string") {
    return value.replace(/\\r\\n/g, "\n").replace(/\\n/g, "\n").replace(/\\t/g, "  ");
  }
  if (Array.isArray(value)) {
    return value.map(normalizeJsonStrings);
  }
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = normalizeJsonStrings(v);
    }
    return out;
  }
  return value;
};

/**
 * Generate and parse a structured JSON response from Groq for a single prompt.
 */
export const generateGroqJson = async (prompt) => {
  const rawText = await askGroq([{ role: "user", content: prompt }], {
    jsonMode: true,
    temperature: 0.4,
    maxTokens: 6144,
  });

  const cleaned = rawText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON found in Groq response");
  }

  try {
    return normalizeJsonStrings(JSON.parse(jsonMatch[0]));
  } catch {
    console.error("JSON parse failed. Raw Groq text:", rawText);
    throw new Error("Invalid JSON from Groq");
  }
};
