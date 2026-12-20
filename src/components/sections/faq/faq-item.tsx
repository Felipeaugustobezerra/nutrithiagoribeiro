import { useId } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

export function FAQItem({ question, answer, isOpen, onToggle }: FAQItemProps) {
  const id = useId();

  return (
    <div className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl">
      <h3>
        <button
          type="button"
          id={`${id}-trigger`}
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between p-6 text-left"
        >
          <span className="text-lg font-semibold">{question}</span>
          <ChevronDown
            aria-hidden="true"
            className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        hidden={!isOpen}
        className="px-6 pb-6"
      >
        <p className="leading-relaxed text-zinc-400">{answer}</p>
      </div>
    </div>
  );
}
