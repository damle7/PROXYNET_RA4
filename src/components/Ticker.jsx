import { Fragment } from "react";

export default function Ticker({ items }) {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[...items, ...items].map((item, index) => (
          <Fragment key={`${item}-${index}`}>
            <span>{item}</span><i>✳</i>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
