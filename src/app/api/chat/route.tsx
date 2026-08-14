import { NextResponse } from "next/server";
import { ChatRequest, ChatResponse } from "@/types/chat";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequest;
    const message = body.message.toLowerCase();

    let payload: ChatResponse = {
      reply:
        "Posso ajustar sua dieta com base no seu objetivo. Tente pedir para trocar alimentos, baratear refeições ou redistribuir proteína ao longo do dia.",
      action: {
        type: "none",
      },
    };

    if (message.includes("frango")) {
      payload = {
        reply:
          "Troquei frango por patinho magro em partes do plano para manter uma boa faixa de proteína e dar mais variedade.",
        action: {
          type: "replace_protein",
          from: "frango",
          to: "patinho magro",
        },
      };
    } else if (message.includes("café da manhã")) {
      payload = {
        reply:
          "Deixei o café da manhã mais prático, com opções mais rápidas de montar no dia a dia.",
        action: {
          type: "make_breakfast_practical",
        },
      };
    } else if (message.includes("barato") || message.includes("econom")) {
      payload = {
        reply:
          "Ajustei o plano para opções mais econômicas, priorizando alimentos acessíveis e com boa densidade nutricional.",
        action: {
          type: "make_plan_cheaper",
        },
      };
    } else if (message.includes("whey")) {
      payload = {
        reply:
          "Removi o whey das sugestões e substituí por fontes mais naturais de proteína ao longo da semana.",
        action: {
          type: "remove_whey",
        },
      };
    }

    return NextResponse.json({
      success: true,
      data: payload,
    });
  } catch (error) {
    console.error("chat route error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Erro ao processar mensagem do chat.",
      },
      { status: 500 }
    );
  }
}