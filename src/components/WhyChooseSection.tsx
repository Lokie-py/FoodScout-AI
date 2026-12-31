import { WHY_CHOOSE_BENEFITS, type BenefitItem } from "@/data/landing";
import { MapPinIcon, MenuListIcon, SparkLeafIcon, WalletIcon } from "./Icons";

function BenefitIcon({ icon }: { icon: BenefitItem["icon"] }) {
  switch (icon) {
    case "location":
      return <MapPinIcon className="h-5 w-5 text-forest" />;
    case "wallet":
      return <WalletIcon className="h-5 w-5 text-forest" />;
    case "book":
      return <MenuListIcon className="h-5 w-5 text-forest" />;
    case "spark":
      return <SparkLeafIcon className="h-5 w-5 text-forest" />;
  }
}

export function WhyChooseSection() {
  return (
    <section
      id="why-foodscout"
      aria-labelledby="why-foodscout-heading"
      className="bg-cream py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-sage uppercase">
            Platform Benefits
          </p>
          <h2
            id="why-foodscout-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl"
          >
            Why Choose FoodScout-AI?
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-lg border border-sage/25 bg-surface p-6"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-pale-sage">
                <BenefitIcon icon={benefit.icon} />
              </span>

              <h3 className="mt-5 text-base font-semibold text-charcoal">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
