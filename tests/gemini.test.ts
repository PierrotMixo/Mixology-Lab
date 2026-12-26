
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const { mockGenerateContent } = vi.hoisted(() => ({
  mockGenerateContent: vi.fn(),
}));

vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
    },
  })),
}));

import handler from "../netlify/functions/gemini.mts";

describe("Gemini API - Tests de la fonction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GEMINI_API_KEY = "test-api-key";
  });

  afterEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  async function sendRequest(
    method: string,
    body?: unknown
  ): Promise<Response> {
    const req = new Request(
      "http://localhost/.netlify/functions/gemini",
      {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body:
          body === undefined
            ? undefined
            : JSON.stringify(body),
      }
    );

    return handler(req);
  }

  it("refuse les requêtes GET", async () => {
    const response = await sendRequest("GET");

    expect(response.status).toBe(405);
  });

  it("refuse un JSON invalide", async () => {
    const req = new Request(
      "http://localhost/.netlify/functions/gemini",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: "{invalid-json",
      }
    );

    const response = await handler(req);

    expect(response.status).toBe(400);
  });

  it("refuse un message vide", async () => {
    const response = await sendRequest("POST", {
      message: "",
    });

    expect(response.status).toBe(400);
  });

  it("refuse un message composé uniquement d'espaces", async () => {
    const response = await sendRequest("POST", {
      message: "   ",
    });

    expect(response.status).toBe(400);
  });

  it("refuse un message composé uniquement d'espaces Unicode", async () => {
    const response = await sendRequest("POST", {
      message: " \t\n\u00A0\u2003 ",
    });

    expect(response.status).toBe(400);
  });

  it("refuse un message qui n'est pas une chaîne de caractères", async () => {
    const response = await sendRequest("POST", {
      message: 12345,
    });

    expect(response.status).toBe(400);
  });

  it("refuse une requête sans propriété message", async () => {
    const response = await sendRequest("POST", {});

    expect(response.status).toBe(400);
  });

  it("refuse un message de plus de 4000 caractères", async () => {
    const response = await sendRequest("POST", {
      message: "A".repeat(4001),
    });

    expect(response.status).toBe(400);
  });

  it("accepte un message de exactement 4000 caractères", async () => {
    mockGenerateContent.mockResolvedValue({
      text: "Réponse de test.",
    });

    const response = await sendRequest("POST", {
      message: "A".repeat(4000),
    });

    expect(response.status).toBe(200);
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it("refuse une configuration API manquante", async () => {
    delete process.env.GEMINI_API_KEY;

    const response = await sendRequest("POST", {
      message: "Bonjour Gemini",
    });

    expect(response.status).toBe(500);
  });

  it("renvoie une réponse Gemini simulée", async () => {
    mockGenerateContent.mockResolvedValue({
      text: "Voici un cocktail équilibré.",
    });

    const response = await sendRequest("POST", {
      message: "Propose-moi un cocktail à la fraise.",
    });

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.reply).toBe(
      "Voici un cocktail équilibré."
    );
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it("nettoie les espaces avant d'envoyer le message à Gemini", async () => {
    mockGenerateContent.mockResolvedValue({
      text: "Un cocktail à la fraise.",
    });

    await sendRequest("POST", {
      message: "   Bonjour Gemini   ",
    });

    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        contents: "Bonjour Gemini",
      })
    );
  });

  it("gère une réponse Gemini sans texte", async () => {
    mockGenerateContent.mockResolvedValue({
      text: undefined,
    });

    const response = await sendRequest("POST", {
      message: "Propose-moi un cocktail.",
    });

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.reply).toBe("");
  });

  it("gère une erreur de communication avec Gemini", async () => {
    mockGenerateContent.mockRejectedValue(
      new Error("Erreur simulée")
    );

    const response = await sendRequest("POST", {
      message: "Teste la connexion",
    });

    expect(response.status).toBe(502);
  });
});
