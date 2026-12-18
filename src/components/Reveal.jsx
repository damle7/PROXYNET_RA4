import { createElement, useEffect, useId } from "react";

export default function Reveal({ children, className = "", as = "div", id, ...props }) {
  const generatedId = useId();
  const elementId = id ?? generatedId;

  useEffect(() => {
    const element = document.getElementById(elementId);
    if (!element) return undefined;

    const reveal = () => element.classList.add("visible");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveal();
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [elementId]);

  return createElement(
    as,
    {
      id: elementId,
      className: `reveal ${className}`.trim(),
      ...props,
    },
    children,
  );
}
