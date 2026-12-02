import { useState } from "react";
import PlexusSphere, { type OrbState } from "./PlexusSphere";
import Icon from "./Icon";

export type Tab = "home" | "plan" | "settings";
type InfoCard = { label: string; title: string; sub?: string };
type Props = {
  nextEvent?: { title: string; time: string; note?: string };
  cards?: InfoCard[];            // bis zu 2 kleine Karten
  orbState?: OrbState;           // von außen steuerbar (Zustand der Sprachsteuerung)
  onOrbTap?: () => void;         // Tippen auf die Kugel = Sprechen
  onKeyboard?: () => void;       // kleines Tastatursymbol
  onSelectTab?: (t: Tab) => void;
};

export function TabBar({ active, onSelect }: { active: Tab; onSelect?: (t: Tab) => void }) {
  const items: { id: Tab; label: string; icon: string }[] = [
    { id: "home", label: "Heute", icon: "home" },
    { id: "plan", label: "Plan", icon: "list" },
    { id: "settings", label: "Einstellungen", icon: "gear" },
  ];
  return (
    <nav className="jv-glass jv-tabs" aria-label="Hauptnavigation">
      <span className="jv-pill" style={{ transform: `translateX(${items.findIndex((i) => i.id === active) * 100}%)` }} aria-hidden="true" />
      {items.map((it) => (
        <button key={it.id} className="jv-tab" aria-current={active === it.id ? "page" : undefined}
                onClick={() => onSelect?.(it.id)}>
          <Icon name={it.icon} /><span>{it.label}</span>
        </button>
      ))}
    </nav>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
}

export default function HomeScreen({ nextEvent, cards = [], orbState, onOrbTap, onKeyboard, onSelectTab }: Props) {
  const [local, setLocal] = useState<OrbState>("idle");
  const state = orbState ?? local;
  const date = new Date().toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });
  const tap = () => { onOrbTap ? onOrbTap() : setLocal((s) => (s === "listening" ? "idle" : "listening")); };

  return (
    <main className="jv">
      <header className="jv-head">
        <div>
          <div className="jv-eyebrow">JARVIS</div>
          <h1 className="jv-hello">{greeting()}</h1>
        </div>
        <div className="jv-date">{date}</div>
      </header>

      <button className="jv-orb" onClick={tap} aria-label="Mit JARVIS sprechen">
        <PlexusSphere size={Math.min(340, window.innerWidth - 40)} state={state} points={520} />
      </button>
      <button className="jv-kbd" onClick={onKeyboard} aria-label="Tastatur öffnen"><Icon name="keyboard" size={20} /></button>

      <section className="jv-glass jv-card" aria-label="Nächster Termin">
        <div className="jv-eyebrow">Nächster Termin</div>
        {nextEvent ? (
          <>
            <div className="jv-card-row"><strong>{nextEvent.title}</strong><span>{nextEvent.time}</span></div>
            {nextEvent.note && <div className="jv-sub">{nextEvent.note}</div>}
          </>
        ) : (
          <div className="jv-sub">Keine Termine. Sag JARVIS, was du planen möchtest.</div>
        )}
      </section>

      {cards.length > 0 && (
        <div className="jv-two">
          {cards.slice(0, 2).map((c) => (
            <section key={c.label} className="jv-glass jv-card">
              <div className="jv-eyebrow">{c.label}</div>
              <strong>{c.title}</strong>
              {c.sub && <div className="jv-sub">{c.sub}</div>}
            </section>
          ))}
        </div>
      )}

      <TabBar active="home" onSelect={onSelectTab} />
    </main>
  );
}
