"use client";
import { useEffect, useMemo, useState } from "react";

type SessionRow = {
  id: string;
  course: string;
  topic: string;
  status: string;
  duration_sec: number;
  transcript?: string;
  created_at: string;
  notes_json?: {
    baslik?: string;
    ozet?: string;
    ana_noktalar?: string[];
    terimler?: { terim: string; aciklama: string }[];
    yapilacaklar?: string[];
    sorular?: string[];
  };
};

export default function Home() {
  const [rows, setRows] = useState<SessionRow[]>([]);
  const [course, setCourse] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>("");
  const [tab, setTab] = useState<"notes" | "transcript">("notes");

  useEffect(() => {
    const load = async () => {
      const r = await fetch("/api/sessions", { cache: "no-store" });
      const d = await r.json();
      const list: SessionRow[] = d.sessions || [];
      setRows(list);
      if (!course && list[0]) setCourse(list[0].course);
      if (!selectedId && list[0]) setSelectedId(list[0].id);
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [course, selectedId]);

  const courses = useMemo(() => Array.from(new Set(rows.map((r) => r.course))), [rows]);

  const byTopic = useMemo(() => {
    const filtered = rows.filter((r) => !course || r.course === course);
    const map = new Map<string, SessionRow[]>();
    for (const r of filtered) {
      const arr = map.get(r.topic) || [];
      arr.push(r);
      map.set(r.topic, arr);
    }
    return Array.from(map.entries());
  }, [rows, course]);

  const active = rows.find((r) => r.id === selectedId) || null;
  const n = active?.notes_json;

  return (
    <main style={{ display: "grid", gridTemplateColumns: "220px 280px 1fr", minHeight: "100vh", fontFamily: "system-ui" }}>
      <aside style={{ borderRight: "1px solid #ddd", padding: 16 }}>
        <h3>Dersler</h3>
        {courses.map((c) => (
          <button
            key={c}
            onClick={() => setCourse(c)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: 8,
              marginBottom: 6,
              fontWeight: course === c ? 700 : 400,
            }}
          >
            {c}
          </button>
        ))}
      </aside>

      <section style={{ borderRight: "1px solid #ddd", padding: 16 }}>
        <h3>Konular &amp; Kayıtlar</h3>
        {byTopic.map(([topic, items]) => (
          <div key={topic} style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>{topic}</div>
            {items.map((it) => (
              <div
                key={it.id}
                onClick={() => setSelectedId(it.id)}
                style={{
                  padding: 8,
                  border: "1px solid #eee",
                  borderRadius: 6,
                  marginBottom: 6,
                  cursor: "pointer",
                  background: it.id === active?.id ? "#f3f6ff" : "#fff",
                }}
              >
                <div>{it.notes_json?.baslik || new Date(it.created_at).toLocaleString("tr-TR")}</div>
                <small>
                  {it.status} • {(it.duration_sec / 60).toFixed(1)} dk
                </small>
              </div>
            ))}
          </div>
        ))}
      </section>

      <section style={{ padding: 24 }}>
        {!active ? (
          <p>Bir kayıt seç.</p>
        ) : (
          <>
            <h2>{n?.baslik || `${active.course} — ${active.topic}`}</h2>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button onClick={() => setTab("notes")}>Notlar</button>
              <button onClick={() => setTab("transcript")}>Transkript</button>
            </div>
            {tab === "notes" && n ? (
              <>
                {n.ozet && (
                  <p>
                    <b>Özet:</b> {n.ozet}
                  </p>
                )}
                {n.ana_noktalar?.length ? (
                  <>
                    <h4>Ana Noktalar</h4>
                    <ul>
                      {n.ana_noktalar.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {n.terimler?.length ? (
                  <>
                    <h4>Terimler</h4>
                    <ul>
                      {n.terimler.map((t, i) => (
                        <li key={i}>
                          <b>{t.terim}:</b> {t.aciklama}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {n.yapilacaklar?.length ? (
                  <>
                    <h4>Yapılacaklar</h4>
                    <ul>
                      {n.yapilacaklar.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                {n.sorular?.length ? (
                  <>
                    <h4>Tekrar Soruları</h4>
                    <ol>
                      {n.sorular.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ol>
                  </>
                ) : null}
              </>
            ) : (
              <pre style={{ whiteSpace: "pre-wrap" }}>{active.transcript || "Henüz transkript yok."}</pre>
            )}
          </>
        )}
      </section>
    </main>
  );
}