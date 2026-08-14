"use client";

import { useState } from "react";
import { ChatMessage, ChatResponse } from "@/types/chat";
import { ApiResponse } from "@/types/api";

type NutritionChatProps = {
  currentGoal?: string;
  onApplyAction: (response: ChatResponse) => void;
};

const quickPrompts = [
  "Troque o frango por outra proteína",
  "Quero um café da manhã mais prático",
  "Quero deixar a dieta mais barata",
  "Tira o whey e ajusta a proteína",
];

export function NutritionChat({ currentGoal, onApplyAction }: NutritionChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: crypto.randomUUID(),
      role: "assistant",
      content:
        "Oi! Posso ajustar sua dieta. Peça trocas de alimentos, refeições mais baratas, mudanças no café da manhã ou ajustes para o seu objetivo.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function sendMessage(customMessage?: string) {
    const messageToSend = (customMessage ?? input).trim();

    if (!messageToSend) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: messageToSend,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setErrorMessage("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: messageToSend,
          currentGoal,
        }),
      });

      const result: ApiResponse<ChatResponse> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.success ? "Erro ao enviar mensagem." : result.error);
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.data.reply,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      onApplyAction(result.data);
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar sua mensagem."
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendMessage();
  }

  return (
    <section className="flex h-[calc(100vh-120px)] flex-col rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Chat de ajustes
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Peça trocas de alimentos, ajustes de custo, praticidade ou mudanças
            conforme seu objetivo.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="rounded-full border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="mt-6 flex-1 space-y-3 overflow-y-auto rounded-2xl border border-border bg-background p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                message.role === "user"
                  ? "bg-foreground text-background"
                  : "border border-border bg-card text-foreground"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isSending ? (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
              Pensando...
            </div>
          </div>
        ) : null}
      </div>

      {errorMessage ? (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {errorMessage}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex: troca o café da manhã de terça por algo mais barato"
          className="h-12 flex-1 rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground"
        />

        <button
          type="submit"
          disabled={isSending}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Enviar
        </button>
      </form>
    </section>
  );
}