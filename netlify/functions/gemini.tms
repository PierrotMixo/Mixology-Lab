
import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-3.8-flash";

const SYSTEM_INSTRUCTION = `
Tu es l'assistant expert en mixologie de Mixology Lab.

Tes domaines d'expertise :
- Création de cocktails et mocktails.
- Associations aromatiques et accords d'ingrédients.
- Équilibre entre sucre, acidité, amertume et alcool.
- Techniques de bar, préparation et dilution.
- Explication claire des choix de composition.

Tes réponses doivent être précises, cohérentes et professionnelles.
Ne prétends jamais qu'un ingrédient est disponible dans le stock
si cette information ne t'a pas été communiquée.
Privilégie les recettes réalisables et explique tes choix.
Réponds dans la langue utilisée par l'utilisateur.
`;

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Méthode non autorisée." },
      { status: 405 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "Configuration Gemini manquante." },
      { status: 500 }
    );
  }

  let body: { message?: unknown };

  try {
    body = await req.json() as { message?: unknown };
  } catch {
    return Response.json(
      { error: "Corps de requête JSON invalide." },
      { status: 400 }
    );
  }

  if (
    typeof body.message !== "string" ||
    !body.message.trim().replace(/\s/g, "")
    body.message.length > 4000
  ) {
    return Response.json(
      { error: "Message invalide (maximum 4000 caractères)." },
      { status: 400 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: body.message.trim(),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    return Response.json({
      success: true,
      reply: response.text ?? "",
    });

  } catch (error) {
    console.error("Erreur Gemini :", error);

    return Response.json(
      { error: "Impossible de contacter Gemini." },
      { status: 502 }
    );
  }
};
