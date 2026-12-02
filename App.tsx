import { useState } from "react";
import "./jarvis.css";
import HomeScreen, { type Tab } from "./HomeScreen";
import SettingsScreen from "./SettingsScreen";

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [dir, setDir] = useState<"jv-from-right" | "jv-from-left">("jv-from-right");
  const go = (t: Tab) => { setDir(t === "home" ? "jv-from-left" : "jv-from-right"); setTab(t); };

  // key sorgt dafür, dass beim Wechsel die Übergangs-Animation neu startet
  return (
    <div key={tab} className={`jv-page ${dir}`}>
      {tab === "settings" ? <SettingsScreen onBack={() => go("home")} /> : <HomeScreen onSelectTab={go} />}
    </div>
  );
}
