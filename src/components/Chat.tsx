import { useState } from "react";
function reply(text: string) {
  if (/design|ux|creative/i.test(text))
    return "Choose a screen you use daily. What would you change to make it easier for a first-time user?";
  if (/code|software|build/i.test(text))
    return "Try the engineering quest. Then build a small score tracker. Which part would you like to practise first?";
  if (/data|analys/i.test(text))
    return "Start with a spreadsheet of weekly expenses. Which question could you answer with a chart?";
  if (/product|lead/i.test(text))
    return "Talk to three people about a recurring problem. Which single feature would help all three?";
  return "Which interests you most right now — design, code, data or product?";
}
export default function Chat() {
  const [messages, setMessages] = useState<string[]>([]);
  return (
    <article className="panel">
      <h2>Ada · Demo mentor</h2>
      <p>
        Ask about a career. Replies are scripted. Leave out personal details.
      </p>
      <div role="log">
        {messages.map((text, i) => (
          <p className="line" key={i}>
            <strong>{i % 2 ? "Ada" : "You"} · </strong>
            {text}
          </p>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.querySelector("input")!;
          if (input.value.trim())
            setMessages([...messages, input.value, reply(input.value)]);
          input.value = "";
        }}
      >
        <input
          required
          aria-label="Message"
          placeholder="Ask Ada…"
          maxLength={300}
        />
        <button className="pill">Send</button>
      </form>
    </article>
  );
}
