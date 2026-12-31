import type { ChatMessageData } from "@/types/food";
import { ChatAssistantIcon } from "./Icons";

interface ChatMessageProps {
  message: ChatMessageData;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-forest text-surface">
          <ChatAssistantIcon className="h-4 w-4" />
        </span>
      )}

      <div
        className={`max-w-[85%] rounded-lg px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
          isUser
            ? "bg-forest text-surface"
            : "border border-sage/25 bg-cream text-charcoal"
        }`}
      >
        {!isUser && message.isMock && (
          <p className="mb-1.5 inline-flex rounded border border-sage/30 bg-pale-sage px-2 py-0.5 text-[10px] font-semibold tracking-wider text-forest uppercase">
            Mock Demo Response
          </p>
        )}

        <p className="whitespace-pre-line">{message.content}</p>

        <p
          className={`mt-1.5 text-[11px] ${
            isUser ? "text-pale-sage/85" : "text-charcoal/50"
          }`}
        >
          {message.timestamp}
        </p>
      </div>
    </div>
  );
}
