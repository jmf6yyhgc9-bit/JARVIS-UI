import { useState } from "react";
import Icon from "./Icon";

type Conn = "kalender" | "untis" | "ordio" | "spotify";
type Props = {
  connected?: Partial<Record<Conn, boolean>>;   // echter Verbindungsstatus von außen
  onBack?: () => void;
  onOpen?: (id: string) => void;                // Detailseite öffnen
};

function Switch({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return <button className="jv-switch" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} />;
}

function Row({ icon, label, value, onClick }: { icon: string; label: string; value?: string; onClick?: () => void }) {
  return (
    <button className="jv-row" onClick={onClick}>
      <span className="jv-ico"><Icon name={icon} /></span>
      <span className="jv-grow">{label}</span>
      {value && <span className="jv-muted">{value}</span>}
      <span className="jv-muted"><Icon name="chevron" size={16} /></span>
    </button>
  );
}

function ToggleRow({ icon, label, on, set }: { icon: string; label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <div className="jv-row">
      <span className="jv-ico"><Icon name={icon} /></span>
      <span className="jv-grow">{label}</span>
      <Switch label={label} on={on} set={set} />
    </div>
  );
}

export default function SettingsScreen({ connected = {}, onBack, onOpen }: Props) {
  const [autoMic, setAutoMic] = useState(true);
  const [notify, setNotify] = useState(true);
  const status = (k: Conn) => (connected[k] ? "Verbunden" : "Nicht verbunden");
  const open = (id: string) => () => onOpen?.(id);

  return (
    <main className="jv">
      <button className="jv-back jv-glass" onClick={onBack} aria-label="Zurück">‹ Zurück</button>
      <h1 className="jv-title">Einstellungen</h1>

      <section className="jv-glass jv-profile">
        <span className="jv-dot" aria-hidden="true" />
        <div className="jv-grow">
          <strong>Master</strong>
          <div className="jv-sub">Gedächtnis, Anrede, Persönlichkeit</div>
        </div>
        <span className="jv-muted"><Icon name="chevron" size={16} /></span>
      </section>

      <h2 className="jv-group">Allgemein</h2>
      <section className="jv-glass jv-list">
        <Row icon="mic" label="Sprache & Stimme" value="Deutsch" onClick={open("voice")} />
        <ToggleRow icon="mic" label="Mikrofon automatisch" on={autoMic} set={setAutoMic} />
        <ToggleRow icon="bell" label="Benachrichtigungen" on={notify} set={setNotify} />
      </section>

      <h2 className="jv-group">Verbindungen</h2>
      <section className="jv-glass jv-list">
        <Row icon="cal" label="Kalender" value={status("kalender")} onClick={open("kalender")} />
        <Row icon="book" label="Untis" value={status("untis")} onClick={open("untis")} />
        <Row icon="clock" label="Ordio" value={status("ordio")} onClick={open("ordio")} />
        <Row icon="note" label="Spotify" value={status("spotify")} onClick={open("spotify")} />
      </section>

      <h2 className="jv-group">System</h2>
      <section className="jv-glass jv-list">
        <Row icon="sun" label="Darstellung" value="Dunkel" onClick={open("look")} />
        <Row icon="lock" label="Datenschutz" onClick={open("privacy")} />
      </section>
    </main>
  );
}
