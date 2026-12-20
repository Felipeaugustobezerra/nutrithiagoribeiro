import { Container } from "@/components/shared/container";

import { SectionHeader } from "@/components/shared/section-header";

import { WhatsAppCard } from "./whatsapp-card";

export function ContactSection() {
  return (
    <section
      id="contact"
      tabIndex={-1}
      aria-labelledby="contact-title"
      className="py-20 scroll-mt-32"
    >
      <Container>
        <SectionHeader
          titleId="contact-title"
          eyebrow="Contato"
          title="Comece sua transformação."
          description="
            Fale diretamente com Thiago Ribeiro
            para iniciar seu acompanhamento.
          "
          centered
        />

        <div
          className="
            mx-auto
            mt-20
            max-w-4xl
          "
        >
          <WhatsAppCard />
        </div>
      </Container>
    </section>
  );
}
