import { useEffect, useMemo, useRef, useState } from "react";
import AsciiPortrait from "./AsciiPortrait";
import Letter from "./Letter";
import "./extras.css";

// ---- EDIT THESE ----
const GIFT = {
  name: "Fida Fathima",
  occasion: "For my best friend 🫶",
  message:
    "Fida, this little corner of the internet is only for you 🫶\n\nFor every chai, every laugh, and every storm we walked through together ☕🌧️\n\nI wrote you a letter. It's waiting below 💌",
  from: "Always, Deepak 🤍",
  year: "2026",
  date: "15 December 2026",
  music: "", // e.g. "/music.mp3" (put the file in /public). Leave empty for no music.
};
// --------------------

const LOOKS = ["colour", "gold", "words"];
const LABEL = { colour: "Colour", gold: "Gold", words: "In words" };
const FLOAT = ["❤️", "🤍", "✨", "🫶", "💛", "☕", "🥹", "💗"];
const WRONG_REACTIONS = [
  { face: "😒", title: "Hmm… really?", message: "You forgot already? Think about what I always asked you for before sleep 🤭" },
  { face: "😤", title: "Come on, you know this!", message: "I asked you for it sooo many times… how could you forget? 😤" },
  { face: "😠", title: "Now I’m getting annoyed!", message: "Before every sleep! I kept asking, and you kept saying no. Remember now? 😠" },
  { face: "😡", title: "Are you testing my patience?", message: "I needed it that much, and still you made me ask again and again! 😡" },
  { face: "🤬", title: "That’s it, I’m mad!", message: "You forgot the thing I begged you for before sleep? I’m not telling you… use your memory! 🤬🤭" },
];
// hearts that burst outward when the gift is opened
const BURST = Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2, d = 140 + (i % 3) * 80;
  return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, r: (i % 2 ? 1 : -1) * (20 + i * 9), e: FLOAT[i % FLOAT.length] };
});

// split by whole characters so emojis never break while typing
const graphemes = (t) =>
  typeof Intl !== "undefined" && Intl.Segmenter ? [...new Intl.Segmenter().segment(t)].map((s) => s.segment) : Array.from(t);

function Typed({ text, go }) {
  const chars = useMemo(() => graphemes(text), [text]);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go) return;
    const id = setInterval(() => setN((v) => (v >= chars.length ? (clearInterval(id), v) : v + 1)), 55);
    return () => clearInterval(id);
  }, [go, chars]);
  return <p className="msg" aria-label={text}>{chars.slice(0, n).join("")}<span className="caret" /></p>;
}

function HeartName({ name }) {
  let k = 0;
  return (
    <div className="heartname" aria-label={name}>
      <svg className="heart" viewBox="-4 -4 108 98" aria-hidden="true">
        <defs>
          <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3d98f" /><stop offset="1" stopColor="#e8607a" />
          </linearGradient>
        </defs>
        <path pathLength="1" d="M50 84 C10 56 2 36 2 24 C2 11 12 3 24 3 C35 3 45 10 50 20 C55 10 65 3 76 3 C88 3 98 11 98 24 C98 36 90 56 50 84Z" />
      </svg>
      <h1>
        {name.split(" ").map((w, wi) => (
          <span className="w" key={wi}>{[...w].map((c) => <span key={k} style={{ "--i": k++ }}>{c}</span>)}</span>
        ))}
      </h1>
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState("gate"); // gate -> opening -> show
  const open = phase === "show";
  const [typing, setTyping] = useState(false);
  const [look, setLook] = useState("colour");
  const [cols] = useState(() => (innerWidth < 700 ? 120 : 160)); // lighter on phones
  const [sound, setSound] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [showWrongModal, setShowWrongModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const audio = useRef(null);
  const root = useRef(null);

  const start = () => {
    if (phase !== "gate") return;
    setPhase("opening");
    document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {}); // fullscreen (allowed because it follows her tap)
    setTimeout(() => setPhase("show"), 2400); // the golden bloom covers the screen, then we swap scenes
    setTimeout(() => setTyping(true), 10500);
    if (GIFT.music) {
      audio.current = Object.assign(new Audio(GIFT.music), { loop: true, volume: 0.5 });
      audio.current.play().catch(() => {});
    }
  };
  const toggleSound = () => {
    if (!audio.current) return;
    sound ? audio.current.pause() : audio.current.play();
    setSound(!sound);
  };
  const glow = (e) => {
    root.current.style.setProperty("--mx", e.clientX + "px");
    root.current.style.setProperty("--my", e.clientY + "px");
  };
  const wrongReaction = WRONG_REACTIONS[Math.min(Math.max(wrongGuesses - 1, 0), WRONG_REACTIONS.length - 1)];
  const unlock = (e) => {
    e.preventDefault();
    if (password.trim().toLowerCase() === "pc") {
      setPasswordError(false);
      if (wrongGuesses >= 3) setShowSuccessModal(true);
      else setUnlocked(true);
    } else {
      setWrongGuesses((count) => count + 1);
      setPasswordError(true);
      setPassword("");
      setShowWrongModal(true);
    }
  };

  return (
    <div className={`stage ${open ? "show" : ""}`} ref={root} onPointerMove={glow}>
      {!unlocked ? (
        <main className="passgate">
          <div className="pass-orbit orbit-one" aria-hidden="true" />
          <div className="pass-orbit orbit-two" aria-hidden="true" />
          <div className="pass-dust" aria-hidden="true">✦　·　✧　　·　✦　　·　✧</div>
          <section className={`pass-card ${wrongGuesses ? `anger-${Math.min(wrongGuesses, 3)}` : ""}`} aria-labelledby="pass-title">
            <div className="pass-seal" aria-hidden="true"><span>✦</span></div>
            <p className="pass-kicker">A private little surprise</p>
            <h1 id="pass-title">Before the story begins</h1>
            <p className="pass-copy">This page was made for one person.<br />Enter the secret word to step inside.</p>
            <form className="pass-form" onSubmit={unlock}>
              <label htmlFor="gift-password">The password</label>
              <div className={`pass-input-wrap ${passwordError ? "invalid" : ""}`}>
                <span aria-hidden="true">✧</span>
                <input
                  id="gift-password"
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setPasswordError(false); }}
                  placeholder="Enter the little secret"
                  autoComplete="off"
                  aria-invalid={passwordError}
                  aria-describedby={passwordError ? "password-error" : undefined}
                  autoFocus
                />
                <span className="pass-lock" aria-hidden="true">⌑</span>
              </div>
              {passwordError && <p className="pass-error" id="password-error" role="alert">That doesn’t seem right. Try once more, lovely.</p>}
              <button className={`pass-submit ${wrongGuesses ? "getting-mad" : ""}`} type="submit">
                {wrongGuesses === 0 ? "Unlock your gift" : wrongGuesses === 1 ? "Try again…" : wrongGuesses === 2 ? "Come on, you know this!" : "I’m getting impatient!"}
                <span>{wrongGuesses === 0 ? "→" : wrongGuesses === 1 ? "😤" : wrongGuesses === 2 ? "😠" : "😡"}</span>
              </button>
            </form>
            <button className="clue-toggle" type="button" aria-expanded={showClue} onClick={() => setShowClue((v) => !v)}>
              <span>{showClue ? "Hide the clue" : "Need a clue?"}</span><span aria-hidden="true">{showClue ? "−" : "+"}</span>
            </button>
            <div className={`clue-reveal ${showClue ? "visible" : ""}`} aria-hidden={!showClue}>
              <span className="clue-star">✦</span>
              <p>Think back to the beginning of us…<br />what did I need from you before I went to sleep, night after night, even though you kept refusing? I just had to have it 🤭</p>
            </div>
            <p className="pass-footer">made with love, just for you <span>♡</span></p>
          </section>
          <span className="pass-corner top-left" aria-hidden="true">✧</span>
          <span className="pass-corner bottom-right" aria-hidden="true">✧</span>
          {showWrongModal && (
            <div className="wrong-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowWrongModal(false); }}>
              <section className="wrong-modal" role="alertdialog" aria-modal="true" aria-labelledby="wrong-title" aria-describedby="wrong-message">
                <div className="wrong-emoji" aria-hidden="true">{wrongReaction.face}</div>
                <p className="wrong-kicker">Hey, you!</p>
                <h2 id="wrong-title">{wrongReaction.title}</h2>
                <p id="wrong-message">{wrongReaction.message}</p>
                <button type="button" className="wrong-dismiss" onClick={() => setShowWrongModal(false)}>Okay, let me try again <span>↗</span></button>
              </section>
            </div>
          )}
          {showSuccessModal && (
            <div className="wrong-backdrop success-backdrop">
              <section className="wrong-modal success-modal" role="alertdialog" aria-modal="true" aria-labelledby="success-title" aria-describedby="success-message">
                <div className="success-sparkle" aria-hidden="true">✨</div>
                <div className="wrong-emoji" aria-hidden="true">🥹</div>
                <p className="wrong-kicker">At last!</p>
                <h2 id="success-title">You got it! 💛</h2>
                <p id="success-message">After all that time, you finally remembered what I always asked you for before sleep! I knew you’d get there 🤭</p>
                <button type="button" className="wrong-dismiss success-enter" onClick={() => { setShowSuccessModal(false); setUnlocked(true); }}>Okay, let me in <span>→</span></button>
              </section>
            </div>
          )}
        </main>
      ) : <>
      <div className="grain" />
      <div className={`veil ${phase === "opening" ? "in" : phase === "show" ? "out" : ""}`} />
      <div className="bar top" /><div className="bar bottom" />

      {!open ? (
        <>
          <div className="floaters" aria-hidden="true">
            {FLOAT.concat(FLOAT).map((e, i) => (
              <span key={i} className="fl" style={{ left: `${(i * 37 + 8) % 96}%`, "--d": `${10 + (i % 5) * 2.4}s`, "--dl": `-${i * 1.3}s`, "--s": `${18 + (i % 4) * 9}px` }}>{e}</span>
            ))}
          </div>
          <main className={`gate ${phase === "opening" ? "leaving" : ""}`}>
            <em>A gift for my… 🫶🥹</em>
            <HeartName name={GIFT.name} />
            <div className="openwrap">
              <button className="open" onClick={start}>Open your gift <span className="beat">💌</span></button>
              {phase === "opening" && (
                <div className="burst" aria-hidden="true">
                  {BURST.map((b, i) => (
                    <span key={i} style={{ "--x": b.x + "px", "--y": b.y + "px", "--r": b.r + "deg" }}>{b.e}</span>
                  ))}
                </div>
              )}
            </div>
          </main>
        </>
      ) : (
        <>
          <main className="layout">
            <section className="exhibit">
              <div className="frame"><div className="mat">
                <AsciiPortrait cols={cols} look={look} words={GIFT.name + GIFT.message} />
              </div></div>
              <div className="plaque">
                <span>Guess how your photo is drawn</span>
                <span>🤍</span>
                <small>only for you</small>
              </div>
            </section>

            <section className="copy">  
              <p className="occ">{GIFT.occasion}</p>
              <h1 className="name">{GIFT.name}</h1>
              <Typed text={GIFT.message} go={typing} />
              <p className="from">{GIFT.from}</p>
              <div className="ctl" role="group" aria-label="Portrait style">
                {LOOKS.map((l) => (
                  <button key={l} aria-pressed={look === l} onClick={() => setLook(l)}>{LABEL[l]}</button>
                ))}
                {document.fullscreenEnabled && (
                  <button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}>Fullscreen</button>
                )}
                {GIFT.music && <button onClick={toggleSound}>{sound ? "Music on 🎶" : "Music off"}</button>}
              </div>
              <p className="hint">Hover or touch the portrait to see the photograph underneath.</p>
              <p className="cue">Scroll down. A letter is waiting for you 💌</p>
            </section>
          </main>
          <Letter date={GIFT.date} />
        </>
      )}
      </>}
    </div>
  );
}
