import type { FormEvent } from "react";
import { SendIcon } from "./Icons";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  placeholder?: string;
}

export function ChatInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Ask about meals, budgets, or nearby messes...",
}: ChatInputProps) {
  return (
    <form onSubmit={onSubmit} className="w-full">
      <label htmlFor="assistant-chat-input" className="sr-only">
        Message the FoodScout-AI Assistant
      </label>
      <div className="flex items-center gap-2 rounded-md border border-sage/35 bg-surface px-3.5 py-2 focus-within:border-forest">
        <input
          id="assistant-chat-input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none sm:text-base"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label="Send message"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-forest text-surface transition-colors hover:bg-charcoal disabled:cursor-not-allowed disabled:bg-sage/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <SendIcon className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
