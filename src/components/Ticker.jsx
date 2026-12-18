import { Fragment, useState } from "react";

export default function Ticker({ items }) {
  const [pausa, cambiarPausa] = useState(false);
  return (
    <div className="ticker">
      <button type="button" className="ticker-toggle" onClick={() => cambiarPausa(!pausa)} aria-label={pausa ? "Reanudar cinta" : "Pausar cinta"}>{pausa ? "▶" : "Ⅱ"}</button>
      <div className={"ticker-track" + (pausa ? " pausada" : "")} aria-hidden="true">
        {[...items, ...items].map((item, index) => (
          <Fragment key={`${item}-${index}`}>
            <span>{item}</span><i>✳</i>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
