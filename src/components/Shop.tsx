import { useEffect, useState, useRef } from "react";
import { schedule, money, pricing, programmes, divisions } from "../data/programmes";
import Negotiation from "./Negotiation";
type Item = { title: string; price: number };
type Action = { item: Item; offer: boolean };
const key = (user: string) => "cart:" + user;
export default function Shop({ page }: { page: string }) {
  const [user, setUser] = useState("");
  const [cart, setCart] = useState<Item[]>([]);
  const [pending, setPending] = useState<Action>();
  const [status, setStatus] = useState("");
  const [parts, setParts] = useState(1);
  const sheet = useRef<HTMLDialogElement>(null);
  function login(name: string) {
    localStorage.setItem("demoUser", name);
    setUser(name);
    try {
      const saved = name ? JSON.parse(localStorage.getItem(key(name)) || "[]") : [];
      setCart(Array.isArray(saved) ? saved.filter(p => p && typeof p.title === "string" && Number.isFinite(p.price) && p.price >= 0) : []);
    } catch { setCart([]); }
    window.dispatchEvent(new Event("protechy:cart"));
  }
  useEffect(() => {
    const refresh = () => login(localStorage.getItem("demoUser") || "");
    refresh();
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, []);
  useEffect(() => {
    function select(e: MouseEvent) {
      const button = (e.target as Element).closest<HTMLElement>(
        "[data-add],[data-offer]",
      );
      if (!button) return;
      const p = programmes.find(
        (p) => p.id === (button.dataset.add || button.dataset.offer),
      );
      if (!p) return;
      const individual =
        button.closest("article")!.querySelector("select")?.selectedIndex === 1;
      const title =
        (divisions.find(d => d.slug === p.slug)?.name || p.slug) + ": " + p.title + (individual ? " · One-on-one" : " · Group");
      setPending({
        offer: !!button.dataset.offer,
        item: {
          title,
          price: Math.round(
            p.price * (individual ? pricing.privateMultiplier : 1),
          ),
        },
      });
      sheet.current?.showModal();
    }
    document.addEventListener("click", select);
    return () => document.removeEventListener("click", select);
  }, []);
  function save(items: Item[]) {
    localStorage.setItem(key(user), JSON.stringify(items));
    setCart(items);
    window.dispatchEvent(new Event("protechy:cart"));
  }
  function add(item: Item) {
    save([...cart, item]);
    setStatus(item.title + " added to cart.");
    setPending(undefined);
  }
  useEffect(() => {
    if (user && pending && !pending.offer) add(pending.item);
  }, [pending, user]);
  const total = cart.reduce((sum, p) => sum + p.price, 0);
  const payments = schedule(total, parts);
  return (
    <>
      {page !== "division" && (
        <article className="panel">
          <p>
            {user
              ? "Demo account · " + user
              : "Sign in to access your cart on this device."}
          </p>
          {!user ? (
            <button className="pill" onClick={() => sheet.current?.showModal()}>
              Sign in
            </button>
          ) : page === "account" ? (
            <>
              <a className="pill" href="/cart">
                View cart ({cart.length})
              </a>
              <button className="outline" onClick={() => login("")}>
                Sign out
              </button>
            </>
          ) : (
            <>
              {cart.map((p, i) => (
                <div className="row line" key={i}>
                  {p.title} · {money(p.price)}{" "}
                  <button
                    className="outline"
                    onClick={() => save(cart.filter((_, j) => j !== i))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              {cart.length ? (
                <>
                  <h2>Total {money(total)}</h2>
                  {page === "cart" ? (
                    <a className="pill" href="/checkout">
                      Checkout
                    </a>
                  ) : (
                    <>
                      <label>
                        Payment plan{" "}
                        <select
                          value={parts}
                          onChange={(e) => setParts(+e.target.value)}
                        >
                          {pricing.instalments.map((n) => (
                            <option key={n} value={n}>
                              {n === 1 ? "Pay in full" : n + " instalments"}
                            </option>
                          ))}
                        </select>
                      </label>
                      <ol>
                        {payments.map((payment, i) => (
                          <li key={i}>
                            Payment {i + 1} · {money(payment)}
                          </li>
                        ))}
                      </ol>
                      <button
                        className="pill"
                        onClick={() => {
                          save([]);
                          setStatus(
                            "Demo order confirmed. No payment was taken.",
                          );
                        }}
                      >
                        Confirm demo order
                      </button>
                    </>
                  )}
                </>
              ) : (
                <p role="status">{status || "Your cart is empty."}</p>
              )}
              <a href="/programmes">Browse programmes →</a>
            </>
          )}
        </article>
      )}
      <dialog
        aria-label="Enrolment"
        ref={sheet}
        onClose={() => {
          setPending(undefined);
          setStatus("");
        }}
      >
        <div className="panel">
          <button className="outline" onClick={() => sheet.current?.close()}>
            Close ×
          </button>
          {!user ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const name = String(new FormData(e.currentTarget).get("alias"))
                  .trim()
                  .toLowerCase();
                if (name) {
                  login(name);
                  if (!pending) sheet.current?.close();
                }
              }}
            >
              <h2>Sign in</h2>
              <p>
                Use a demo nickname. Profiles are shared on this device. Parents
                should sign in for children.
              </p>
              <input
                name="alias"
                required
                maxLength={30}
                pattern=".*\S.*"
                aria-label="Demo nickname"
                placeholder="Demo nickname"
              />
              <button className="pill">Continue</button>
            </form>
          ) : pending?.offer ? (
            <>
              <h2>{pending.item.title}</h2>
              <Negotiation
                price={pending.item.price}
                accept={(price) => add({ ...pending.item, price })}
              />
            </>
          ) : (
            <>
              <p role="status">{status}</p>
              <a className="pill" href="/cart">
                View cart
              </a>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
