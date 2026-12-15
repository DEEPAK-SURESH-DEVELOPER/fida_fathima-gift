import { useRef, useState } from "react";

const TO = "Fida";
const PARAS = [
  "I don't know where to start. There is so much I want to tell you, and none of the words feel big enough. So I made you this instead. 🥹",
  "Sometimes I just sit and think about our old days: the places we went, the food we ate, all those silly little plans. And honestly, I miss every one of them. More than you probably know. 🫶",
  "**Chai Loop** ☕ Two chai and a cutlet, and we had our own little world for a while. Then Makdhum Mandi, Full On Cafe, and all those random plans just to go somewhere, eat something and be together. It all felt so normal then. We never knew it was quietly turning into memories.",
  "**Noel Buildings** 🥺 Those steps, that small wall, that little corner near the veranda. We never needed a special place. Sitting there with you was enough. And our walks... you always walked in front, mask on, umbrella in hand, and I followed behind like a little shadow 😂 And you never once let me come under that umbrella! *Ente penninte aa koda!* 😂❤️",
  "**Our little journeys** 🚌🚇 The bus to Palarivattom, the metro to Aluva, Lulu Mall with Austin, the movie plan with Fiyona and Adhil, the open gym park near our hostels in Thrikkakara. And Fort Kochi... *mazha thudangiyathu*, pinne aa *edivettu!* 🌧️⚡😂 Seriously, what a day.",
  "**But what I miss the most is our daily chaya kudi.** ☕❤️ Now, whenever I pass a tea shop, I remember you. I remember ordering two chai. I remember looking forward to it all day. Sometimes I don't even feel like going anymore, because the person who used to sit with me isn't there. 🥺 I think that's what I miss: not only the chai, but you being there.",
  "And I want you to know something. I remember how much you loved me. The way you cared, the effort you made, the time you gave me. Maybe I couldn't always show it properly. Maybe I didn't show how much those little things meant to me. But please never think I didn't notice. **I noticed. I remember. And I truly love that all you efforts.** 💛",
  "I wish I could go back to just one ordinary day. Not to change anything, only to live it once more. One more walk, one more bus ride, one more cutlet, and one more *randu chaya.* ☕❤️",
  "**Thank you** for your love, your care, your patience, and every memory we made. Some memories don't need photographs. Sometimes two cups of chai are enough to bring back a whole chapter of your life. And in mine, you will always be there. ✨",
  "*With all my love* 🤍\nFrom the one who still misses those two chai and  cutlets days. ❤️\n**Deepak**",
];

const Rich = ({ t }) =>
  t.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((s, i) =>
    s.startsWith("**") ? <b key={i}>{s.slice(2, -2)}</b> : s.startsWith("*") ? <i key={i}>{s.slice(1, -1)}</i> : s
  );

export default function Letter({ date }) {
  const [s, setS] = useState(""); // "" -> "u" (untie) -> "u f" (unfold) -> "u f o" (open)
  const ref = useRef(null);
  const busy = useRef(false);

  const go = () => {
    if (busy.current) return;
    busy.current = true;
    setS("u");
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => setS("u f"), 1500);
    setTimeout(() => setS("u f o"), 2900);
  };

  return (
    <section className="zone">
      <div
        ref={ref} className={`pkt ${s}`} role="button" tabIndex={0}
        aria-label="Untie the letter" onClick={go} onKeyDown={(e) => e.key === "Enter" && go()}
      >
        <div className="flap ft paper"><div>{date}</div></div>
        <div className="mid paper"><div className="greet">My dearest {TO}, 💌</div></div>
        <div className="flap fb paper"><div>☕ ❤️ ☕</div></div>

        <div className="tie" aria-hidden="true">
          <div className="cover">For {TO} 🫶</div>
          <div className="string" />
          <svg className="bow" viewBox="0 0 90 70" fill="none" stroke="#8b6a3b" strokeWidth="4" strokeLinecap="round">
            <path d="M45 35 C20 5 2 12 8 30 C12 42 35 40 45 35Z" fill="#b5915866" />
            <path d="M45 35 C70 5 88 12 82 30 C78 42 55 40 45 35Z" fill="#b5915866" />
            <path d="M45 35 C40 50 30 60 24 68" /><path d="M45 35 C50 50 60 60 66 68" />
            <circle cx="45" cy="35" r="6" fill="#a8834a" />
          </svg>
          <div className="hint2">Touch to untie 💌</div>
        </div>

        <div className="body paper"><div className="in"><div className="txt">
          {PARAS.map((p, i) => (
            <p key={i} style={{ "--i": i, whiteSpace: "pre-line", textAlign: i === PARAS.length - 1 ? "right" : "left" }}>
              <Rich t={p} />
            </p>
          ))}
        </div></div></div>
      </div>
    </section>
  );
}