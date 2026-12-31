"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ChatInput } from "@/components/ChatInput";
import { ChatMessage } from "@/components/ChatMessage";
import {
  ArrowRightIcon,
  ChatAssistantIcon,
  InfoIcon,
  RefreshIcon,
  SparkLeafIcon,
} from "@/components/Icons";
import {
  ASSISTANT_SUGGESTED_PROMPTS,
  getMockAssistantResponse,
} from "@/data/assistant";
import type { ChatMessageData } from "@/types/food";

const INITIAL_MESSAGES: ChatMessageData[] = [
  {
    id: "welcome-1",
    role: "assistant",
    content:
      "Welcome to the FoodScout-AI Assistant preview! Tell me your budget, food preference, or meal goal, or choose one of the suggested prompts.\n\nPlease note: This is a frontend demonstration using mock responses. No real AI service or database search is connected yet.",
    timestamp: "Preview Ready",
    isMock: true,
  },
];

function getTimeLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AssistantClient() {
  const [messages, setMessages] = useState<ChatMessageData[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length]);

  const sendMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const timestamp = getTimeLabel();
    const userId = nextIdRef.current++;
    const replyId = nextIdRef.current++;
    const userMsg: ChatMessageData = {
      id: `user-${userId}`,
      role: "user",
      content: text,
      timestamp,
    };
    const replyMsg: ChatMessageData = {
      id: `assistant-${replyId}`,
      role: "assistant",
      content: getMockAssistantResponse(text),
      timestamp,
      isMock: true,
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInputValue("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(inputValue);
  };

  const handleReset = () => {
    setMessages(INITIAL_MESSAGES);
    setInputValue("");
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-md border border-sage/35 bg-pale-sage px-3 py-1 text-xs font-medium tracking-wide text-forest uppercase">
            <SparkLeafIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Interactive Demo</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            Your Personal Food Assistant
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal/75 sm:text-base">
            Designed to help students discover nearby meals, compare menus and
            prices, and plan daily or weekly food expenses within budget.
          </p>
        </div>

        <Link
          href="/discover"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-forest/35 bg-surface px-4 py-2 text-sm font-medium text-forest transition-colors hover:border-forest hover:bg-pale-sage sm:self-auto"
        >
          <span>Browse Food Listings</span>
          <ArrowRightIcon className="h-4 w-4 shrink-0" />
        </Link>
      </div>

      {/* Demo notice banner */}
      <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-sage/35 bg-pale-sage/75 px-4 py-3 text-sm text-charcoal">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
        <p className="leading-relaxed">
          <span className="font-semibold text-forest">Frontend Mockup:</span>{" "}
          This chat runs locally with clearly labeled mock replies. Real AI
          integration and live menu tool calling are planned for a later phase.
        </p>
      </div>

      {/* Workspace grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Suggested prompts sidebar */}
        <aside className="lg:col-span-4">
          <div className="rounded-lg border border-sage/25 bg-surface p-5">
            <h2 className="text-sm font-semibold text-charcoal">
              Suggested Prompts
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-charcoal/65">
              Select a prompt to preview how a student might ask for meal help.
            </p>

            <div className="mt-4 flex flex-col gap-2">
              {ASSISTANT_SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-md border border-sage/25 bg-cream px-3.5 py-2.5 text-left text-sm leading-snug text-charcoal transition-colors hover:border-forest/45 hover:bg-pale-sage"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="mt-5 border-t border-sage/15 pt-4">
              <h3 className="text-xs font-semibold tracking-wider text-sage uppercase">
                Planned Capabilities
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-charcoal/75">
                <li>&bull; Search nearby establishments by preference</li>
                <li>&bull; Retrieve updated daily menus and prices</li>
                <li>&bull; Compare affordable meal options side by side</li>
                <li>&bull; Plan weekly and monthly student food budgets</li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Main chat panel */}
        <div className="flex flex-col overflow-hidden rounded-lg border border-sage/30 bg-surface lg:col-span-8">
          {/* Chat header */}
          <div className="flex items-center justify-between border-b border-sage/20 bg-cream px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-forest text-surface">
                <ChatAssistantIcon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight text-charcoal">
                  FoodScout-AI Assistant
                </p>
                <p className="text-xs leading-tight text-charcoal/60">
                  Demo Mode &middot; Mock Responses Only
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-sage/30 bg-surface px-3 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-pale-sage"
            >
              <RefreshIcon className="h-3.5 w-3.5" />
              <span>Reset Chat</span>
            </button>
          </div>

          {/* Message history */}
          <div
            aria-live="polite"
            className="flex min-h-[380px] max-h-[520px] flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6"
          >
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            <div ref={endRef} />
          </div>

          {/* Input footer */}
          <div className="border-t border-sage/20 bg-cream p-4 sm:p-5">
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSubmit={handleSubmit}
            />
            <p className="mt-2 text-xs text-charcoal/55">
              Submitting displays a local mock demonstration response. Do not
              enter personal or sensitive information.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
