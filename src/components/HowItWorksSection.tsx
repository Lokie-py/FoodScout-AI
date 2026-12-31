import { HOW_IT_WORKS_STEPS, type StepItem } from "@/data/landing";
import { ChatAssistantIcon, MapPinIcon, MenuListIcon } from "./Icons";

function StepIcon({ icon }: { icon: StepItem["icon"] }) {
  switch (icon) {
    case "map-pin":
      return <MapPinIcon className="h-5 w-5 text-forest" />;
    case "menu-list":
      return <MenuListIcon className="h-5 w-5 text-forest" />;
    case "assistant":
      return <ChatAssistantIcon className="h-5 w-5 text-forest" />;
  }
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-y border-sage/20 bg-surface py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-sage uppercase">
            How It Works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl"
          >
            Finding Your Next Meal Is Simple
          </h2>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <li
              key={item.step}
              className="flex flex-col rounded-lg border border-sage/25 bg-cream p-6"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-pale-sage">
                  <StepIcon icon={item.icon} />
                </span>
                <span className="font-mono text-xs font-medium tracking-wider text-sage">
                  STEP {item.step}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold text-charcoal">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
