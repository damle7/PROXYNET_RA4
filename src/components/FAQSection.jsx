import { useState } from "react";
import { faqs } from "../data/siteData";
import Reveal from "./Reveal";

export default function FAQSection() {
  const [openId, setOpenId] = useState(null);

  return (
    <section className="section faq-section" id="preguntas">
      <div className="faq-layout">
        <Reveal className="faq-heading">
          <span className="eyebrow">05 — PREGUNTAS FRECUENTES</span>
          <h2>Lo que necesitas<br /><span className="muted">saber.</span></h2>
          <p>¿Tienes dudas? Aquí encontrarás algunas respuestas para comenzar.</p>
        </Reveal>

        <Reveal className="faq-list">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div className={`faq-item ${isOpen ? "open" : ""}`} key={faq.id}>
                <button
                  className="faq-question"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${faq.id}`}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                >
                  <span>{faq.question}</span>
                  <span aria-hidden="true">+</span>
                </button>
                <div className="faq-answer" id={`faq-${faq.id}`} hidden={!isOpen}>
                  <p>{faq.answer}</p>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
