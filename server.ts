import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEXT_MODEL = "gemini-4-hydrogen";
const TRANSCRIBE_MODEL = "gemini-3.5-transcribe";

let cachedAi: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      "Gemini API key is not configured. Please check your key in Settings > Secrets."
    ) as Error & { statusCode?: number };
    err.statusCode = 500;
    throw err;
  }

  if (!cachedAi || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  return cachedAi;
}

function parseJSONResponse(text: string | undefined): any {
  const raw = (text ?? "").trim();
  if (!raw) {
    throw new Error("Empty response from AI model.");
  }

  try {
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      return JSON.parse(match[1].trim());
    }

    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(raw.substring(start, end + 1));
    }

    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse JSON from AI response:", raw);
    throw new Error("Could not parse structured data from AI response.");
  }
}

function normalizeAudioMimeType(mimeType?: string): string {
  const cleaned = (mimeType || "audio/webm").split(";")[0].trim().toLowerCase();
  if (!cleaned || cleaned === "application/octet-stream") {
    return "audio/webm";
  }
  return cleaned;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const status = err?.status ?? err?.statusCode;
      const isRetryable = status === 429 || (typeof status === "number" && status >= 500);
      if (!isRetryable || attempt === retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

function formatApiError(err: any): { status: number; message: string } {
  let rawMessage = String(err?.message || "AI request failed.");
  let status = Number(err?.status || err?.statusCode || 500);
  let apiStatus = "";

  // @google/genai often sets err.message to a JSON string containing { error: { code, message, status } }
  try {
    const parsed = JSON.parse(rawMessage);
    if (parsed?.error) {
      if (parsed.error.message) rawMessage = String(parsed.error.message);
      if (parsed.error.code) status = Number(parsed.error.code);
      if (parsed.error.status) apiStatus = String(parsed.error.status);
    }
  } catch {
    // Not JSON, keep rawMessage
  }

  if (
    status === 401 ||
    apiStatus === "UNAUTHENTICATED" ||
    rawMessage.includes("ACCOUNT_STATE_INVALID") ||
    rawMessage.toLowerCase().includes("service account")
  ) {
    return {
      status: 401,
      message: "Gemini API key is inactive or invalid. Please check or update your API key in Settings > Secrets.",
    };
  }
  if (
    status === 400 &&
    (rawMessage.includes("API_KEY_INVALID") || rawMessage.toLowerCase().includes("api key"))
  ) {
    return {
      status: 400,
      message: "Invalid Gemini API key. Please verify your key in Settings > Secrets.",
    };
  }
  if (status === 403 || apiStatus === "PERMISSION_DENIED" || rawMessage.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message: "Gemini API permission denied. Please check your key in Settings > Secrets.",
    };
  }
  if (status === 429 || apiStatus === "RESOURCE_EXHAUSTED" || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "AI rate limit reached. Please wait a moment and try again.",
    };
  }
  if (status === 404 || apiStatus === "NOT_FOUND" || rawMessage.includes("NOT_FOUND")) {
    return {
      status: 404,
      message: "Requested AI model was not found.",
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

function getExpenseSchema(baseCurrency: string, categoryNames?: string[]) {
  const categoryListHint =
    categoryNames && categoryNames.length > 0
      ? ` Must be one of: ${categoryNames.join(", ")}.`
      : " (e.g. Food, Transport, Shopping, Entertainment, Utilities, Other)";

  return {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "Numeric expense amount. Must be greater than 0.",
      },
      currency: {
        type: Type.STRING,
        description: `The ORIGINAL 3-letter currency code (e.g., USD, EUR, GBP, INR). DO NOT use symbols like $. Default to ${baseCurrency} ONLY if no currency can be inferred.`,
      },
      category: {
        type: Type.STRING,
        description: `The best matching category name.${categoryListHint}`,
      },
      description: {
        type: Type.STRING,
        description:
          "A very short, concise description of the expense (3 words or less). DO NOT include currency conversion details.",
      },
    },
    required: ["amount", "currency", "category", "description"],
  };
}

async function convertCurrencyIfNeeded(
  ai: GoogleGenAI,
  expense: any,
  baseCurrency = "INR",
  exchangeRates: Record<string, number> = {}
): Promise<any> {
  if (!expense || !expense.currency || expense.currency.toUpperCase() === baseCurrency.toUpperCase()) {
    return expense;
  }

  const code = expense.currency.toUpperCase();
  const manualRate = exchangeRates[code];
  if (manualRate && manualRate > 0) {
    return {
      ...expense,
      amount: Number(expense.amount) * Number(manualRate),
      originalAmount: Number(expense.amount),
      originalCurrency: code,
    };
  }

  try {
    const conversionResponse = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Convert ${expense.amount} ${code} to ${baseCurrency} using today's exchange rate. Use googleSearch to find the latest live rate. Return JSON with numeric "amount" (converted value in ${baseCurrency}) and string "rateInfo".`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      })
    );

    const conversion = parseJSONResponse(conversionResponse.text);
    if (conversion && Number(conversion.amount) > 0) {
      return {
        ...expense,
        amount: Number(conversion.amount),
        originalAmount: Number(expense.amount),
        originalCurrency: code,
      };
    }
  } catch (e) {
    console.error("Currency conversion failed:", e);
  }

  return expense;
}

async function transcribeAudio(
  ai: GoogleGenAI,
  base64Audio: string,
  mimeType: string
): Promise<string> {
  const cleanMime = normalizeAudioMimeType(mimeType);
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: TRANSCRIBE_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: cleanMime,
              data: base64Audio,
            },
          },
          {
            text: "Transcribe the spoken audio accurately into plain text. Preserve numbers, currencies, and item names. If there is no intelligible speech, respond with NO_SPEECH.",
          },
        ],
      },
    })
  );

  const transcript = (response.text ?? "").trim();
  if (!transcript || transcript.toUpperCase() === "NO_SPEECH") {
    return "";
  }
  return transcript;
}

const app = express();
app.use(express.json({ limit: "25mb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
});

app.post("/api/ai/parse-audio-expense", async (req: Request, res: Response) => {
  try {
    const {
      base64Audio,
      mimeType,
      travelMode = false,
      baseCurrency = "INR",
      exchangeRates = {},
      categories = [],
    } = req.body ?? {};

    if (!base64Audio || typeof base64Audio !== "string") {
      return res.status(400).json({ error: "No audio recording received." });
    }

    const ai = getAiClient();
    const transcript = await transcribeAudio(ai, base64Audio, mimeType);

    if (!transcript) {
      return res.status(422).json({
        error: "No speech detected in the recording. Please speak clearly and try again.",
      });
    }

    const categoryNames: string[] = Array.isArray(categories)
      ? categories.map((c: any) => (typeof c === "string" ? c : c?.name)).filter(Boolean)
      : [];

    const travelPrompt = travelMode
      ? `TRAVEL MODE ACTIVE: Identify the ORIGINAL 3-letter currency code (e.g., USD, EUR, GBP). If a symbol or word like 'dollars' or '$' is used, infer the currency (e.g., USD). DO NOT default to ${baseCurrency} unless explicitly stated.`
      : `Assume the currency is ${baseCurrency} unless another currency is explicitly mentioned.`;

    const categoryHint =
      categoryNames.length > 0
        ? `Available categories: ${categoryNames.join(", ")}. Pick the closest matching category name.`
        : "";

    const extractionResponse = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Extract expense details from this spoken transcript: "${transcript}".
${travelPrompt}
${categoryHint}
If the transcript does not contain a valid expense amount or purchase, set amount to 0.
Keep the description very short (max 3 words). CRITICAL: Extract the EXACT original amount and currency without converting to ${baseCurrency}.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: getExpenseSchema(baseCurrency, categoryNames),
        },
      })
    );

    let result = parseJSONResponse(extractionResponse.text);
    if (!result || typeof result.amount !== "number" || result.amount <= 0) {
      return res.status(422).json({
        error: `Couldn't find an expense amount in "${transcript}". Try saying something like "Spent 250 on coffee".`,
        transcript,
      });
    }

    if (travelMode) {
      result = await convertCurrencyIfNeeded(ai, result, baseCurrency, exchangeRates);
    }

    return res.json({ ...result, transcript });
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`Audio Expense Parsing Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/parse-expense", async (req: Request, res: Response) => {
  try {
    const {
      text,
      travelMode = false,
      baseCurrency = "INR",
      exchangeRates = {},
      categories = [],
    } = req.body ?? {};

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Expense text is required." });
    }

    const ai = getAiClient();
    const categoryNames: string[] = Array.isArray(categories)
      ? categories.map((c: any) => (typeof c === "string" ? c : c?.name)).filter(Boolean)
      : [];

    const travelPrompt = travelMode
      ? `TRAVEL MODE ACTIVE: Identify the ORIGINAL 3-letter currency code (e.g., USD, EUR, GBP). If a symbol like '$' is used, infer the currency based on context (e.g., USD). DO NOT default to ${baseCurrency} unless explicitly stated.`
      : `Assume the currency is ${baseCurrency}.`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Extract expense details from this text: "${text}". ${travelPrompt}
Keep the description very short (max 3 words). CRITICAL: DO NOT perform any currency conversion yourself. Extract the EXACT original amount and currency from the text.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: getExpenseSchema(baseCurrency, categoryNames),
        },
      })
    );

    let result = parseJSONResponse(response.text);
    if (travelMode) {
      result = await convertCurrencyIfNeeded(ai, result, baseCurrency, exchangeRates);
    }

    return res.json(result);
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`Parse Expense Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/scan-receipt", async (req: Request, res: Response) => {
  try {
    const {
      base64Image,
      mimeType = "image/jpeg",
      travelMode = false,
      baseCurrency = "INR",
      exchangeRates = {},
      categories = [],
    } = req.body ?? {};

    if (!base64Image || typeof base64Image !== "string") {
      return res.status(400).json({ error: "Receipt image is required." });
    }

    const ai = getAiClient();
    const categoryNames: string[] = Array.isArray(categories)
      ? categories.map((c: any) => (typeof c === "string" ? c : c?.name)).filter(Boolean)
      : [];

    const cleanBase64 = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;
    const travelPrompt = travelMode
      ? `TRAVEL MODE ACTIVE: Identify the ORIGINAL 3-letter currency code (e.g., USD, EUR, GBP). If a symbol like '$' is used, infer the currency based on context. DO NOT default to ${baseCurrency} unless explicitly stated.`
      : `Assume the currency is ${baseCurrency}.`;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: `Extract total amount, category name, and a very short description (max 3 words) from this receipt. ${travelPrompt} CRITICAL: DO NOT perform any currency conversion yourself. Extract the EXACT original amount and currency from the receipt.`,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: getExpenseSchema(baseCurrency, categoryNames),
        },
      })
    );

    let result = parseJSONResponse(response.text);
    if (travelMode) {
      result = await convertCurrencyIfNeeded(ai, result, baseCurrency, exchangeRates);
    }

    return res.json(result);
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`Receipt Scan Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/chat", async (req: Request, res: Response) => {
  try {
    const {
      message,
      expenses = [],
      budgets = [],
      categories = [],
      baseCurrency = "INR",
      travelMode = false,
      exchangeRates = {},
      audio,
    } = req.body ?? {};

    const ai = getAiClient();

    let userPrompt = typeof message === "string" ? message : "";
    if (audio?.base64Audio) {
      const transcript = await transcribeAudio(ai, audio.base64Audio, audio.mimeType);
      if (!transcript) {
        return res.status(422).json({
          error: "I couldn't hear anything in that voice message. Please try speaking again.",
        });
      }
      userPrompt = transcript;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const lastMonthExpenses = Array.isArray(expenses)
      ? expenses.filter((e: any) => new Date(e.date) >= thirtyDaysAgo)
      : [];
    const totalSpending = lastMonthExpenses.reduce((acc: number, e: any) => acc + (Number(e.amount) || 0), 0);
    const avgDailySpending = totalSpending / 30;
    const categorySpending: Record<string, number> = lastMonthExpenses.reduce((acc: Record<string, number>, e: any) => {
      const categoryName = categories.find((c: any) => c.id === e.categoryId)?.name || "Other";
      acc[categoryName] = (acc[categoryName] || 0) + (Number(e.amount) || 0);
      return acc;
    }, {});
    const topCategories = Object.entries(categorySpending)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const context = `
      You are a helpful, concise financial AI assistant.
      User's Base Currency: ${baseCurrency}
      Travel Mode: ${travelMode ? "ACTIVE" : "INACTIVE"}
      ${travelMode ? `Exchange Rates: ${JSON.stringify(exchangeRates)}` : ""}
      Current Categories: ${categories.map((c: any) => c.name).join(", ")}
      Current Budgets: ${JSON.stringify(budgets)}
      Recent Expenses (last 20): ${JSON.stringify(
        (expenses || []).slice(0, 20).map((e: any) => ({
          amount: e.amount,
          category: categories.find((c: any) => c.id === e.categoryId)?.name,
          desc: e.description,
          date: e.date,
        }))
      )}
      
      Spending Summary (Last 30 Days):
      - Total Spending: ${totalSpending.toFixed(2)} ${baseCurrency}
      - Average Daily Spending: ${avgDailySpending.toFixed(2)} ${baseCurrency}
      - Top Categories: ${topCategories.map(([cat, amt]) => `${cat}: ${amt.toFixed(2)} ${baseCurrency}`).join(", ")}
      
      If the user is asking a question about their spending, answer it concisely and helpfully using this summary.
      If the user is telling you about a new expense (e.g., "I just spent $50 on food" or "I spent 10 dollars on a taxi"), acknowledge it in the message AND provide the 'action' object to add it.
      If the user mentions a currency different from ${baseCurrency}, convert it to ${baseCurrency} using the provided exchange rates or approximate current rate before setting 'action.amount'.
      Keep your message short, friendly, and under 2 sentences.
    `;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `${context}\n\nUser Message: "${userPrompt}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              message: { type: Type.STRING, description: "Your conversational response to the user." },
              action: {
                type: Type.OBJECT,
                description: "Include this ONLY if the user is explicitly adding a new expense.",
                properties: {
                  amount: {
                    type: Type.NUMBER,
                    description: `Final amount in ${baseCurrency}.`,
                  },
                  category: {
                    type: Type.STRING,
                    description: "Must match one of the Current Categories.",
                  },
                  description: {
                    type: Type.STRING,
                    description: "Short description (max 3 words).",
                  },
                },
                required: ["amount", "category", "description"],
              },
            },
            required: ["message"],
          },
        },
      })
    );

    const parsed = parseJSONResponse(response.text);
    return res.json({ ...parsed, transcript: audio?.base64Audio ? userPrompt : undefined });
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI Assistant Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

const splitBillSchema = {
  type: Type.OBJECT,
  properties: {
    total: { type: Type.NUMBER, description: "Total bill amount" },
    splits: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          person: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["person", "amount", "items"],
      },
    },
  },
  required: ["total", "splits"],
};

app.post("/api/ai/split-bill", async (req: Request, res: Response) => {
  try {
    const { text, baseCurrency = "INR" } = req.body ?? {};
    if (!text) {
      return res.status(400).json({ error: "Bill description is required." });
    }
    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Analyze this shared bill scenario and divide the costs fairly among the people mentioned. If items are shared, split their cost equally among the sharers. Assume the currency is ${baseCurrency} unless specified otherwise. Text: "${text}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: splitBillSchema,
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI Split Bill Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/split-bill-audio", async (req: Request, res: Response) => {
  try {
    const { base64Audio, mimeType, baseCurrency = "INR" } = req.body ?? {};
    if (!base64Audio) {
      return res.status(400).json({ error: "Audio recording is required." });
    }
    const ai = getAiClient();
    const transcript = await transcribeAudio(ai, base64Audio, mimeType);
    if (!transcript) {
      return res.status(422).json({
        error: "No speech detected in the recording. Please speak clearly and try again.",
      });
    }

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Analyze this shared bill scenario and divide the costs fairly among the people mentioned. If items are shared, split their cost equally among the sharers. Assume the currency is ${baseCurrency} unless specified otherwise. Spoken description: "${transcript}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: splitBillSchema,
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI Split Bill Audio Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/split-bill-receipt", async (req: Request, res: Response) => {
  try {
    const { base64Image, mimeType = "image/jpeg", baseCurrency = "INR" } = req.body ?? {};
    if (!base64Image) {
      return res.status(400).json({ error: "Receipt image is required." });
    }
    const ai = getAiClient();
    const cleanBase64 = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: `Analyze this receipt and divide the costs fairly. If it's just a receipt with no people mentioned, assume it needs to be split equally among 2 people (Person A and Person B). If people are mentioned in handwriting or notes, use those. Assume the currency is ${baseCurrency} unless specified otherwise.`,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: splitBillSchema,
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI Split Bill Receipt Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/what-if", async (req: Request, res: Response) => {
  try {
    const { scenario, expensesSummary, baseCurrency = "INR" } = req.body ?? {};
    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `User's current monthly spending summary in ${baseCurrency}: ${expensesSummary}.
Scenario: "${scenario}".
Calculate the potential monthly and yearly savings in ${baseCurrency} if the user follows this scenario. Provide an encouraging insight on what this saved money could be used for.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              monthlySavings: { type: Type.NUMBER },
              yearlySavings: { type: Type.NUMBER },
              insights: { type: Type.STRING },
            },
            required: ["monthlySavings", "yearlySavings", "insights"],
          },
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI What-If Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/summarize-spending", async (req: Request, res: Response) => {
  try {
    const { expensesSummary, currencySymbol = "₹" } = req.body ?? {};
    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Analyze this monthly spending summary by category: ${expensesSummary}.
Provide 3-5 insightful observations about the spending habits. Use the currency symbol ${currencySymbol} for any monetary values. Make them encouraging and helpful.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              insights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of 3-5 insightful observations.",
              },
            },
            required: ["insights"],
          },
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI Spending Summary Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/parse-sms", async (req: Request, res: Response) => {
  try {
    const { smsText } = req.body ?? {};
    if (!smsText) {
      return res.status(400).json({ error: "SMS text is required." });
    }
    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Extract expense details from this bank SMS transaction: "${smsText}".
Keep the description very short (max 3 words).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              amount: { type: Type.NUMBER },
              currency: { type: Type.STRING },
              category: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["amount", "currency", "category", "description"],
          },
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI SMS Parsing Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/carbon-footprint", async (req: Request, res: Response) => {
  try {
    const { description, amount } = req.body ?? {};
    const ai = getAiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Estimate the carbon footprint in kg CO2e for this purchase: "${description}" with amount ${amount}. Return JSON with 'carbonFootprint' as a number.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              carbonFootprint: { type: Type.NUMBER },
            },
            required: ["carbonFootprint"],
          },
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI Carbon Footprint Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

app.post("/api/ai/suggest-budgets", async (req: Request, res: Response) => {
  try {
    const { expenses = [], categories = [], baseCurrency = "INR" } = req.body ?? {};
    const ai = getAiClient();
    const expensesSummary = expenses.map((e: any) => ({
      amount: e.amount,
      category: categories.find((c: any) => c.id === e.categoryId)?.name || "Other",
      date: e.date,
    }));

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: `Analyze the following expenses and suggest monthly budget amounts for each category based on spending patterns.
Expenses: ${JSON.stringify(expensesSummary)}.
Categories: ${categories.map((c: any) => c.name).join(", ")}.
Base Currency: ${baseCurrency}.
Return a JSON object with a 'suggestions' array. Each suggestion should have 'categoryId', 'suggestedAmount' (number), and 'reason' (string).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    categoryId: { type: Type.STRING },
                    suggestedAmount: { type: Type.NUMBER },
                    reason: { type: Type.STRING },
                  },
                  required: ["categoryId", "suggestedAmount", "reason"],
                },
              },
            },
            required: ["suggestions"],
          },
        },
      })
    );
    return res.json(parseJSONResponse(response.text));
  } catch (err) {
    const { status, message } = formatApiError(err);
    console.error(`AI Budget Suggestion Error (${status}):`, message);
    return res.status(status).json({ error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const distPath = path.join(__dirname, "dist");
  const isDev =
    process.env.NODE_ENV !== "production" &&
    process.env.npm_lifecycle_event !== "start";

  if (isDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
