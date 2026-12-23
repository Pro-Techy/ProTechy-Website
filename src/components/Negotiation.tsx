import { useState } from "react";
import { bids, money, pricing as rules } from "../data/programmes";
export default function Negotiation({
  price,
  accept,
}: {
  price: number;
  accept: (price: number) => void;
}) {
  const [percent, setPercent] = useState(rules.maxOffer - rules.step);
  const [reason, setReason] = useState("");
  const [sent, send] = useState(false);
  const offers = bids(price, percent);
  const amount = (value: number) => money(Math.round((price * value) / 100));
  return (
    <>
      <p>List price {money(price)}</p>
      <div className="row">
        {[-1, 1].map((direction) => (
          <button
            key={direction}
            className="outline"
            aria-label={direction < 0 ? "Decrease offer" : "Increase offer"}
            disabled={
              direction < 0
                ? percent <= rules.minOffer
                : percent >= rules.maxOffer
            }
            onClick={() => {
              send(false);
              setPercent(percent + direction * rules.step);
            }}
          >
            {direction < 0 ? "−" : "+"}
          </button>
        ))}
        <strong>
          {amount(percent)} · {percent}%
        </strong>
      </div>
      <select
        aria-label="Reason"
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
          send(false);
        }}
      >
        <option value="">Choose a reason</option>
        <option>Student budget</option>
        <option>Family discount</option>
        <option>Changing careers</option>
      </select>
      <button className="pill" disabled={!reason} onClick={() => send(true)}>
        Get bids
      </button>
      {sent && (
        <div aria-live="polite">
          {!offers.length ? (
            <p>No bids. Try increasing your offer.</p>
          ) : (
            offers.map(({ name, bid }) => {
              return (
                <p key={name} className="line">
                  {name} · {money(bid)}{" "}
                  <button className="outline" onClick={() => accept(bid)}>
                    Accept
                  </button>
                </p>
              );
            })
          )}
        </div>
      )}
    </>
  );
}
