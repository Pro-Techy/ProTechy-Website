import { useEffect, useRef, useState } from "react";
const mentors = [
  {name:"Amaka", speciality:"Product and careers"},
  {name:"Tunde", speciality:"Software and AI"},
  {name:"Ngozi", speciality:"Kids and parenting"},
  {name:"David", speciality:"Business and finance"},
];
function reply(text: string) {
  if (/design|ux|creative/i.test(text))
    return "Choose a screen you use daily. What would you change to make it easier for a first-time user?";
  if (/code|software|build/i.test(text))
    return "Try the engineering quest. Then build a small score tracker. Which part would you like to practise first?";
  if (/data|analys/i.test(text))
    return "Start with a spreadsheet of sample weekly expenses. Which question could you answer with a chart?";
  if (/product|lead/i.test(text))
    return "Think of a recurring problem. Which single feature would help someone solve it?";
  if (/child|kid|parent/i.test(text))
    return "Explore Finkids or Tech Kids together. Parents should choose suitable, age-matched programmes.";
  return "Which interests you most right now — design, code, data or product?";
}
export default function Chat() {
  const [mentor, choose] = useState<number | null>(null);
  const [messages, setMessages] = useState<string[]>([]);
  const log = useRef<HTMLDivElement>(null);
  useEffect(()=>{if(log.current) log.current.scrollTop=log.current.scrollHeight},[messages]);
  if(mentor===null) return <div className="mentor-picker">
    <p>Pick a demo mentor. Replies are scripted; no message is sent to a real person.</p>
    <div className="mentor-grid">{mentors.map((m,i)=><button key={m.name} className="mentor-card" onClick={()=>{choose(i);setMessages([])}}><strong>{m.name}</strong><small>{m.speciality}</small></button>)}</div>
  </div>;
  const selected=mentors[mentor];
  return <div className="mentor-picker">
    <p><strong>{selected.name} · Demo mentor</strong> · {selected.speciality}</p>
    <p className="muted">Replies are scripted. Leave out personal details.</p>
    <div className="chat-log" role="log" ref={log}>
      <p className="chat-bubble">Hi! Tell me what you enjoy and what worries you about choosing a career.</p>
      {messages.map((text,i)=><p key={i} className={"chat-bubble "+(i%2?"":"chat-me")}>{text}</p>)}
    </div>
    <form className="row" onSubmit={e=>{
      e.preventDefault();
      const input=e.currentTarget.querySelector("input")!;
      const message=input.value.trim();
      if(message) setMessages(prev=>[...prev,message,reply(message)]);
      input.value="";
    }}>
      <input required aria-label="Message" placeholder="Type your message" maxLength={300}/>
      <button className="pill">Send</button>
    </form>
    <button className="outline small" onClick={()=>{choose(null);setMessages([])}}>Switch mentor</button>
  </div>;
}
