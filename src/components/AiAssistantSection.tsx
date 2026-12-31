import Link from "next/link";
import { EXAMPLE_AI_QUERIES } from "@/data/landing";
import {
  ArrowRightIcon,
  ChatAssistantIcon,
  SendIcon,
  SparkLeafIcon,
} from "./Icons";

export function AiAssistantSection() {
  return (
    <section
      id="ai-assistant"
      aria-labelledby="ai-assistant-heading"
      className="border-y border-sage/25 bg-pale-sage py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Promotional Copy */}
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 rounded-md border border-sage/35 bg-surface px-3 py-1 text-xs font-medium tracking-wide text-forest uppercase">
            <SparkLeafIcon className="h-3.5 w-3.5 shrink-0" />
            <span>AI Food Assistant</span>
          </p>

          <h2
            id="ai-assistant-heading"
            className="mt-4 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl lg:text-4xl"
          >
            Your Personal Food Assistant
          </h2>

          <p className="mt-4 text-base leading-relaxed text-charcoal/80">
            Not sure what to eat? Tell our AI assistant your location, food
            preferences, and budget. It can help you discover meals and make
            smarter food decisions.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-charcoal/85">
            <li className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                aria-hidden="true"
              />
              <span>Search nearby messes, hotels, and canteens by preference</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                aria-hidden="true"
              />
              <span>Compare daily menus and prices side by side</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                aria-hidden="true"
              />
              <span>Plan weekly or monthly student food expenses</span>
            </li>
          </ul>

          <div className="mt-8">
            <Link
              href="/assistant"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-forest px-6 py-3 text-sm font-medium text-surface transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <ChatAssistantIcon className="h-4 w-4 shrink-0" />
              <span>Chat with AI Assistant</span>
              <ArrowRightIcon className="h-4 w-4 shrink-0" />
            </Link>
            <p className="mt-2.5 text-xs text-charcoal/65">
              The interactive assistant is planned for an upcoming phase.
            </p>
          </div>
        </div>

        {/* Right Static Chatbot UI Preview Mockup */}
        <div className="lg:col-span-7">
          <div
            role="region"
            aria-label="FoodScout-AI Assistant interface preview"
            className="overflow-hidden rounded-lg border border-sage/35 bg-surface"
          >
            {/* Preview header */}
            <div className="flex items-center justify-between border-b border-sage/20 bg-cream px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-forest text-surface">
                  <ChatAssistantIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-charcoal leading-tight">
                    FoodScout-AI Assistant
                  </p>
                  <p className="text-xs text-charcoal/60 leading-tight">
                    Meal discovery &amp; budget planning
                  </p>
                </div>
              </div>

              <span className="rounded border border-sage/35 bg-pale-sage px-2.5 py-1 text-[11px] font-medium text-forest">
                UI Preview
              </span>
            </div>

            {/* Mock conversation area */}
            <div className="space-y-5 p-5 sm:p-6">
              {/* Static assistant greeting */}
              <div className="max-w-md rounded-lg border border-sage/20 bg-cream px-4 py-3 text-sm leading-relaxed text-charcoal/85">
                Share your location, dietary preference, and budget to explore
                nearby meals and daily menus.
              </div>

              {/* Example queries */}
              <div>
                <p className="mb-3 text-xs font-semibold tracking-wider text-sage uppercase">
                  Example Questions You Can Ask
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {EXAMPLE_AI_QUERIES.map((query) => (
                    <div
                      key={query}
                      className="rounded-md border border-sage/25 bg-pale-sage/55 px-3.5 py-2.5 text-sm leading-snug text-charcoal"
                    >
                      &ldquo;{query}&rdquo;
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Disabled mock input bar */}
            <div className="border-t border-sage/20 bg-cream px-5 py-4">
              <div className="flex items-center gap-2.5 rounded-md border border-sage/30 bg-surface px-3.5 py-2">
                <input
                  type="text"
                  disabled
                  readOnly
                  aria-label="Assistant preview message input (disabled)"
                  placeholder="Ask about meals, menus, or your budget..."
                  className="w-full cursor-not-allowed bg-transparent text-sm text-charcoal/55 placeholder:text-charcoal/45 focus:outline-none"
                />
                <button
                  type="button"
                  disabled
                  aria-label="Send message (preview only)"
                  className="inline-flex h-8 w-8 shrink-0 cursor-not-allowed items-center justify-center rounded-md bg-sage/40 text-surface"
                >
                  <SendIcon className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-charcoal/60">
                Interface mockup only — chatbot API and responses are not
                connected yet.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
