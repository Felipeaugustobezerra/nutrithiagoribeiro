export function PersonSchema() {
  const schema = {
    "@context": "https://schema.org",

    "@type": "Person",

    "@id": "https://nutrithiagoribeiro.com/#person",

    name: "Thiago Ribeiro",

    jobTitle: "Nutricionista e Coach Bodybuilder",

    description:
      "Consultoria personalizada para atletas e pessoas que buscam evolução física, performance e resultados reais.",

    url: "https://nutrithiagoribeiro.com",

    image: "https://nutrithiagoribeiro.com/image/image2.webp",

    sameAs: ["https://www.instagram.com/thiagom.ribeiro/"],

    knowsAbout: [
      "Nutrição Esportiva",
      "Hipertrofia",
      "Emagrecimento",
      "Bodybuilding",
      "Alta Performance",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
