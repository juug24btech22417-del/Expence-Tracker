import { CategoryDefinition } from "../types";

async function postAI<T>(endpoint: string, payload: unknown): Promise<T> {
  const response = await fetch(`/api/ai/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      data && typeof data.error === "string"
        ? data.error
        : `AI request failed (${response.status})`;
    throw new Error(errorMessage);
  }

  return data as T;
}

export const chatWithAIAssistant = async (
  message: string,
  expenses: any[],
  budgets: any[],
  categories: any[],
  baseCurrency: string,
  travelMode: boolean,
  exchangeRates: Record<string, number>,
  audio?: { base64Audio: string; mimeType: string }
): Promise<{
  message: string;
  action?: { amount: number; category: string; description: string };
  transcript?: string;
} | null> => {
  return postAI("chat", {
    message,
    expenses,
    budgets,
    categories,
    baseCurrency,
    travelMode,
    exchangeRates,
    audio,
  });
};

export const parseExpenseWithAI = async (
  text: string,
  travelMode: boolean = false,
  baseCurrency: string = "INR",
  exchangeRates: Record<string, number> = {},
  categories: CategoryDefinition[] = []
): Promise<{
  amount: number;
  category: string;
  description: string;
  originalAmount?: number;
  originalCurrency?: string;
} | null> => {
  return postAI("parse-expense", {
    text,
    travelMode,
    baseCurrency,
    exchangeRates,
    categories: categories.map((c) => ({ id: c.id, name: c.name })),
  });
};

export const parseAudioExpenseWithAI = async (
  base64Audio: string,
  mimeType: string,
  travelMode: boolean = false,
  baseCurrency: string = "INR",
  exchangeRates: Record<string, number> = {},
  categories: CategoryDefinition[] = []
): Promise<{
  amount: number;
  category: string;
  description: string;
  originalAmount?: number;
  originalCurrency?: string;
  transcript?: string;
}> => {
  return postAI("parse-audio-expense", {
    base64Audio,
    mimeType,
    travelMode,
    baseCurrency,
    exchangeRates,
    categories: categories.map((c) => ({ id: c.id, name: c.name })),
  });
};

export const scanReceiptWithAI = async (
  base64Image: string,
  travelMode: boolean = false,
  baseCurrency: string = "INR",
  exchangeRates: Record<string, number> = {},
  categories: CategoryDefinition[] = [],
  mimeType: string = "image/jpeg"
): Promise<{
  amount: number;
  category: string;
  description: string;
  originalAmount?: number;
  originalCurrency?: string;
}> => {
  return postAI("scan-receipt", {
    base64Image,
    mimeType,
    travelMode,
    baseCurrency,
    exchangeRates,
    categories: categories.map((c) => ({ id: c.id, name: c.name })),
  });
};

export const splitBillWithAI = async (
  text: string,
  baseCurrency: string = "INR"
): Promise<{
  total: number;
  splits: { person: string; amount: number; items: string[] }[];
}> => {
  return postAI("split-bill", { text, baseCurrency });
};

export const splitBillAudioWithAI = async (
  base64Audio: string,
  mimeType: string,
  baseCurrency: string = "INR"
): Promise<{
  total: number;
  splits: { person: string; amount: number; items: string[] }[];
}> => {
  return postAI("split-bill-audio", { base64Audio, mimeType, baseCurrency });
};

export const splitBillReceiptWithAI = async (
  base64Image: string,
  baseCurrency: string = "INR",
  mimeType: string = "image/jpeg"
): Promise<{
  total: number;
  splits: { person: string; amount: number; items: string[] }[];
}> => {
  return postAI("split-bill-receipt", { base64Image, mimeType, baseCurrency });
};

export const simulateWhatIf = async (
  scenario: string,
  expensesSummary: string,
  baseCurrency: string = "INR"
): Promise<{
  monthlySavings: number;
  yearlySavings: number;
  insights: string;
} | null> => {
  try {
    return await postAI("what-if", { scenario, expensesSummary, baseCurrency });
  } catch (error) {
    console.error("AI What-If Error:", error);
    return null;
  }
};

export const summarizeSpendingWithAI = async (
  expensesSummary: string,
  currencySymbol: string = "₹"
): Promise<{ insights: string[] } | null> => {
  try {
    return await postAI("summarize-spending", { expensesSummary, currencySymbol });
  } catch (error) {
    console.error("AI Spending Summary Error:", error);
    return null;
  }
};

export const parseSMSTransactionWithAI = async (
  smsText: string
): Promise<{
  amount: number;
  category: string;
  description: string;
  currency: string;
} | null> => {
  return postAI("parse-sms", { smsText });
};

export const estimateCarbonFootprintWithAI = async (
  description: string,
  amount: number
): Promise<{ carbonFootprint: number } | null> => {
  try {
    return await postAI("carbon-footprint", { description, amount });
  } catch (error) {
    console.error("AI Carbon Footprint Error:", error);
    return null;
  }
};

export const suggestBudgetsWithAI = async (
  expenses: any[],
  categories: any[],
  baseCurrency: string
): Promise<{
  suggestions: { categoryId: string; suggestedAmount: number; reason: string }[];
}> => {
  return postAI("suggest-budgets", { expenses, categories, baseCurrency });
};
