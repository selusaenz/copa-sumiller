import { useState, useRef, useEffect } from "react";

const TYPE_GRADIENTS = {
  tinto: "linear-gradient(180deg, #7A1F3D 0%, #4A1226 100%)",
  blanco: "linear-gradient(180deg, #E8D9A0 0%, #C9A15A 100%)",
  rosado: "linear-gradient(180deg, #E7A8AE 0%, #C97584 100%)",
  espumoso: "linear-gradient(180deg, #EFE3B8 0%, #C9A15A 100%)",
  generoso: "linear-gradient(180deg, #A9601F 0%, #6E1B3A 100%)",
};

const METRIC_LABELS = [
  ["cuerpo", "CUERPO"],
  ["acidez", "ACIDEZ"],
  ["tanino", "TANINO"],
  ["dulzor", "DULZOR"],
];

function Ticks({ value = 0 }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="w-2 h-3 rounded-sm transition-all duration-500"
          style={{
            backgroundColor: i <= value ? "#6E1B3A" : "#E4DDCC",
            transitionDelay: `${i * 60}ms`,
          }}
        />
      ))}
    </div>
  );
}

function TastingCard({ card }) {
  const tipoKey = (card.tipo || "").toLowerCase().trim();
  const gradient = TYPE_GRADIENTS[tipoKey] || TYPE_GRADIENTS.tinto;
  return (
    <div
      className="flex mt-2 rounded-md overflow-hidden border animate-fadein"
      style={{ borderColor: "#E4DDCC", backgroundColor: "#FFFEFB" }}
    >
      <div style={{ width: "10px", background: gradient }} />
      <div className="flex-1 p-4">
        <div
          className="text-[10px] tracking-widest uppercase mb-1"
          style={{ color: "#8C7A4E", fontFamily: "'JetBrains Mono', monospace" }}
        >
          {tipoKey || "ficha"} {card.region ? `· ${card.region}` : ""}
        </div>
        <div className="text-xl mb-3" style={{ fontFamily: "'Fraunces', serif", color: "#211E1A" }}>
          {card.titulo || "Sin título"}
        </div>

        {(card.cuerpo || card.acidez || card.tanino || card.dulzor) && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
            {METRIC_LABELS.map(([key, label]) =>
              card[key] ? (
                <div key={key} className="flex items-center justify-between">
                  <span
                    className="text-[10px] tracking-widest"
                    style={{ color: "#6E7B6A", fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {label}
                  </span>
                  <Ticks value={card[key]} />
                </div>
              ) : null
            )}
          </div>
        )}

        {card.aromas && card.aromas.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {card.aromas.map((a, i) => (
              <span
                key={i}
                className="text-xs px-2 py-0.5 rounded-full border"
                style={{ borderColor: "#E4DDCC", color: "#4A4436" }}
              >
                {a}
              </span>
            ))}
          </div>
        )}

        {card.marcas && card.marcas.length > 0 && (
          <div className="mb-3">
            <div
              className="text-[10px] tracking-widest uppercase mb-1"
              style={{ color: "#6E7B6A", fontFamily: "'JetBrains Mono', monospace" }}
            >
              botellas para buscar
            </div>
            <ul className="text-sm space-y-0.5" style={{ color: "#211E1A" }}>
              {card.marcas.map((m, i) => (
                <li key={i} style={{ fontFamily: "'Fraunces', serif" }}>
                  {m}
                </li>
              ))}
            </ul>
          </div>
        )}

        {typeof card.match_score === "number" && (
          <div className="flex items-center gap-3 mb-3 pt-1">
            <div className="text-3xl leading-none" style={{ fontFamily: "'Fraunces', serif", color: "#6E1B3A" }}>
              {card.match_score}
              <span className="text-sm align-top">%</span>
            </div>
            {card.match_justificacion && (
              <div className="text-xs" style={{ color: "#4A4436" }}>
                {card.match_justificacion}
              </div>
            )}
          </div>
        )}

        {card.maridajes && card.maridajes.length > 0 && (
          <div>
            <div
              className="text-[10px] tracking-widest uppercase mb-1"
              style={{ color: "#6E7B6A", fontFamily: "'JetBrains Mono', monospace" }}
            >
              maridajes
            </div>
            <ul className="text-sm space-y-0.5" style={{ color: "#211E1A" }}>
              {card.maridajes.map((m, i) => (
                <li key={i}>— {m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

const STARTERS = [
  "Recomiéndame un rioja para una cena de verano",
  "¿Qué vino español le va bien a un risotto de champiñones?",
  "Tengo un jamón ibérico, ¿qué vino lo acompaña mejor?",
  "Sube la foto de una etiqueta para identificarla",
];

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && typeof el.scrollTo === "function") {
      try {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      } catch {
        el.scrollTop = el.scrollHeight;
      }
    } else if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  function loadImageFile(file) {
    if (!file || !file.type?.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const [, base64] = dataUrl.split(",");
      setPendingImage({ dataUrl, base64, mediaType: file.type || "image/jpeg" });
    };
    reader.readAsDataURL(file);
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    loadImageFile(file);
    e.target.value = "";
  }

  function handlePaste(e) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type?.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          loadImageFile(file);
        }
        break;
      }
    }
  }

  async function send(text) {
    const finalText = text ?? input;
    if (!finalText.trim() && !pendingImage) return;

    const userMsg = { role: "user", text: finalText, image: pendingImage?.dataUrl || null };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    const imgForRequest = pendingImage;
    setPendingImage(null);

    const apiMessages = history.slice(0, -1).map((m) => ({
      role: m.role,
      content: m.text || "(imagen enviada)",
    }));

    const content = [];
    if (imgForRequest) {
      content.push({
        type: "image",
        source: { type: "base64", media_type: imgForRequest.mediaType, data: imgForRequest.base64 },
      });
    }
    content.push({ type: "text", text: finalText || "Analiza esta imagen y dime qué es." });

    await callAndAppend(apiMessages, content);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function extractJsonObject(text) {
    const start = text.indexOf("{");
    if (start === -1) return null;
    let depth = 0;
    let inString = false;
    let escape = false;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (inString) {
        if (escape) escape = false;
        else if (ch === "\\") escape = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') inString = true;
      else if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) return text.slice(start, i + 1);
      }
    }
    return null;
  }

  function rescueReply(text) {
    const m = text.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (!m) return null;
    try {
      return JSON.parse(`"${m[1]}"`);
    } catch {
      return m[1];
    }
  }

  // Llama a nuestro backend (/api/chat), que a su vez llama a Anthropic con la clave segura.
  async function callAndAppend(apiMessages, content) {
    setLoading(true);
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await fetch("/api/chaimport { useState, useRef, useEffect } from "react";

const TYPE_GRADIENTS = {
  tinto: "linear-gradient(180deg, #7A1F3D 0%, #4A1226 100%)",
  blanco: "linear-gradient(180deg, #E8D9A0 0%, #C9A15A 100%)",
  rosado: "linear-gradient(180deg, #E7A8AE 0%, #C97584 100%)",
  espumoso: "linear-gradient(180deg, #EFE3B8 0%, #C9A15A 100%)",
  generoso: "linear-gradient(180deg, #A9601F 0%, #6E1B3A 100%)",
};

const METRIC_LABELS = [
  ["cuerpo", "CUERPO"],
  ["acidez", "ACIDEZ"],
  ["tanino", "TANINO"],
  ["dulzor", "DULZOR"],
];

function Ticks({ value = 0 }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="w-2 h-3 rounded-sm transition-all duration-500"
          style={{
            backgroundColor: i <= value ? "#6E1B3A" : "#E4DDCC",
            transitionDelay: `${i * 60}ms`,
          }}
        />
      ))}
    </div>
  );
}

function TastingCard({ card }) {
  const tipoKey = (card.tipo || "").toLowerCase().trim();
  const gradient = TYPE_GRADIENTS[tipoKey] || TYPE_GRADIENTS.tinto;
  return (
    <div
      className="flex mt-2 rounded-md overflow-hidden border animate-fadein"
      style={{ borderColor: "#E4DDCC", backgroundColor: "#FFFEFB" }}
    >
      <div style={{ width: "10px", background: gradient }} />
      <div className="flex-1 p-4">
        <div
          className="text-[10px] tracking-widest uppercase mb-1"
          style={{ color: "#8C7A4E", fontFamily: "'JetBrains Mono', monospace" }}
        >
          {tipoKey || "ficha"} {card.region ? `· ${card.region}` : ""}
        </div>
        <div className="text-xl mb-3" style={{ fontFamily: "'Fraunces', serif", color: "#211E1A" }}>
          {card.titulo || "Sin título"}
        </div>

        {(card.cuerpo || card.acidez || card.tanino || card.dulzor) && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
            {METRIC_LABELS.map(([key, label]) =>
              card[key] ? (
                <div key={key} className="flex items-center justify-between">
                  <span
                    className="text-[10px] tracking-widest"
                    style={{ color: "#6E7B6A", fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {label}
                  </span>
                  <Ticks value={card[key]} />
                </div>
              ) : null
            )}
          </div>
        )}

        {card.aromas && card.aromas.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {card.aromas.map((a, i) => (
              <span
                key={i}
                className="text-xs px-2 py-0.5 rounded-full border"
                style={{ borderColor: "#E4DDCC", color: "#4A4436" }}
              >
                {a}
              </span>
            ))}
          </div>
        )}

        {card.marcas && card.marcas.length > 0 && (
          <div className="mb-3">
            <div
              className="text-[10px] tracking-widest uppercase mb-1"
              style={{ color: "#6E7B6A", fontFamily: "'JetBrains Mono', monospace" }}
            >
              botellas para buscar
            </div>
            <ul className="text-sm space-y-0.5" style={{ color: "#211E1A" }}>
              {card.marcas.map((m, i) => (
                <li key={i} style={{ fontFamily: "'Fraunces', serif" }}>
                  {m}
                </li>
              ))}
            </ul>
          </div>
        )}

        {typeof card.match_score === "number" && (
          <div className="flex items-center gap-3 mb-3 pt-1">
            <div className="text-3xl leading-none" style={{ fontFamily: "'Fraunces', serif", color: "#6E1B3A" }}>
              {card.match_score}
              <span className="text-sm align-top">%</span>
            </div>
            {card.match_justificacion && (
              <div className="text-xs" style={{ color: "#4A4436" }}>
                {card.match_justificacion}
              </div>
            )}
          </div>
        )}

        {card.maridajes && card.maridajes.length > 0 && (
          <div>
            <div
              className="text-[10px] tracking-widest uppercase mb-1"
              style={{ color: "#6E7B6A", fontFamily: "'JetBrains Mono', monospace" }}
            >
              maridajes
            </div>
            <ul className="text-sm space-y-0.5" style={{ color: "#211E1A" }}>
              {card.maridajes.map((m, i) => (
                <li key={i}>— {m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

const STARTERS = [
  "Recomiéndame un rioja para una cena de verano",
  "¿Qué vino español le va bien a un risotto de champiñones?",
  "Tengo un jamón ibérico, ¿qué vino lo acompaña mejor?",
  "Sube la foto de una etiqueta para identificarla",
];

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && typeof el.scrollTo === "function") {
      try {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      } catch {
        el.scrollTop = el.scrollHeight;
      }
    } else if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading]);

  function loadImageFile(file) {
    if (!file || !file.type?.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const [, base64] = dataUrl.split(",");
      setPendingImage({ dataUrl, base64, mediaType: file.type || "image/jpeg" });
    };
    reader.readAsDataURL(file);
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    loadImageFile(file);
    e.target.value = "";
  }

  function handlePaste(e) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type?.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          loadImageFile(file);
        }
        break;
      }
    }
  }

  async function send(text) {
    const finalText = text ?? input;
    if (!finalText.trim() && !pendingImage) return;

    const userMsg = { role: "user", text: finalText, image: pendingImage?.dataUrl || null };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    const imgForRequest = pendingImage;
    setPendingImage(null);

    const apiMessages = history.slice(0, -1).map((m) => ({
      role: m.role,
      content: m.text || "(imagen enviada)",
    }));

    const content = [];
    if (imgForRequest) {
      content.push({
        type: "image",
        source: { type: "base64", media_type: imgForRequest.mediaType, data: imgForRequest.base64 },
      });
    }
    content.push({ type: "text", text: finalText || "Analiza esta imagen y dime qué es." });

    await callAndAppend(apiMessages, content);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function extractJsonObject(text) {
    const start = text.indexOf("{");
    if (start === -1) return null;
    let depth = 0;
    let inString = false;
    let escape = false;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (inString) {
        if (escape) escape = false;
        else if (ch === "\\") escape = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') inString = true;
      else if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) return text.slice(start, i + 1);
      }
    }
    return null;
  }

  function rescueReply(text) {
    const m = text.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (!m) return null;
    try {
      return JSON.parse(`"${m[1]}"`);
    } catch {
      return m[1];
    }
  }

  // Llama a nuestro backend (/api/chat), que a su vez llama a Anthropic con la clave segura.
  async function callAndAppend(apiMessages, content) {
    setLoading(true);
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ apiMessages, content }),
        });

        if (!response.ok) {
          const retriable = response.status >= 500 || response.status === 429;
          if (retriable && attempt < maxAttempts) {
            await sleep(attempt * 700);
            continue;
          }
          break;
        }

        const data = await response.json();
        const rawText = (data.content || [])
          .filter((b) => b.type === "text")
          .map((b) => b.text)
          .join("");
        const cleaned = rawText.replace(/```json|```/g, "").replace(/`/g, "").trim();
        const jsonStr = extractJsonObject(cleaned);

        let parsed = null;
        if (jsonStr) {
          try {
            parsed = JSON.parse(jsonStr);
          } catch {
            parsed = null;
          }
        }
        if (!parsed) {
          const looksLikeJson = cleaned.includes("{");
          const rescued = looksLikeJson ? rescueReply(cleaned) : null;
          parsed = {
            reply: rescued || (looksLikeJson ? "No pude interpretar bien esa respuesta, ¿la reintentamos?" : cleaned),
            card: null,
          };
        }
        if (!parsed.reply) parsed.reply = "";

        setMessages((prev) => [...prev, { role: "assistant", text: parsed.reply, card: parsed.card || null }]);
        setLoading(false);
        return;
      } catch {
        if (attempt < maxAttempts) await sleep(attempt * 700);
      }
    }

    setLoading(false);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: "Se me cayó la copa en el camino — el servidor no respondió tras varios intentos.",
        card: null,
        isError: true,
        retry: { apiMessages, content },
      },
    ]);
  }

  function retryMessage(idx) {
    const failed = messages[idx];
    if (!failed?.retry) return;
    setMessages((prev) => prev.filter((_, i) => i !== idx));
    callAndAppend(failed.retry.apiMessages, failed.retry.content);
  }

  return (
    <div className="flex flex-col h-screen" style={{ backgroundColor: "#EFEAE1", fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        @keyframes fadein { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadein { animation: fadein 0.35s ease-out; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: #C9BFA8; border-radius: 3px; }
      `}</style>

      <header className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: "#DDD5C0", backgroundColor: "#F7F4EE" }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path d="M7 2h10l-1 8a4 4 0 0 1-8 0L7 2Z" stroke="#6E1B3A" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M12 14v6M9 21h6" stroke="#6E1B3A" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <div>
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: "1.2rem", color: "#211E1A" }}>COPA</div>
          <div style={{ fontSize: "0.7rem", color: "#8C7A4E", letterSpacing: "0.05em" }}>SUMILLER DE VINOS ESPAÑOLES</div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5">
        <div className="max-w-xl mx-auto flex flex-col gap-4">
          {messages.length === 0 && (
            <div className="mt-6">
              <p className="text-sm mb-3" style={{ color: "#6E7B6A" }}>
                Pregúntame por un vino, pídeme un maridaje, cuéntame tus gustos o sube una foto.
              </p>
              <div className="flex flex-col gap-2">
                {STARTERS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => send(s)}
                    className="text-left text-sm px-3 py-2 rounded-md border transition-colors"
                    style={{ borderColor: "#DDD5C0", backgroundColor: "#F7F4EE", color: "#211E1A" }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col animate-fadein ${m.role === "user" ? "items-end" : "items-start"}`}>
              {m.image && (
                <img src={m.image} alt="adjunta" className="rounded-md mb-1 max-h-40 object-cover border" style={{ borderColor: "#DDD5C0" }} />
              )}
              {m.text && (
                <div
                  className="px-3 py-2 rounded-md text-sm max-w-[85%]"
                  style={
                    m.role === "user"
                      ? { backgroundColor: "#6E1B3A", color: "#FBF6EC" }
                      : m.isError
                      ? { backgroundColor: "#FBEAEA", color: "#7A2222", border: "1px solid #E7C6C6" }
                      : { backgroundColor: "#F7F4EE", color: "#211E1A", border: "1px solid #DDD5C0" }
                  }
                >
                  {m.text}
                  {m.isError && (
                    <button onClick={() => retryMessage(i)} className="block mt-1 text-xs underline" style={{ color: "#6E1B3A" }}>
                      Reintentar
                    </button>
                  )}
                </div>
              )}
              {m.card && (
                <div className="w-full max-w-[85%]">
                  <TastingCard card={m.card} />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm" style={{ color: "#8C7A4E" }}>
              <span className="animate-pulse">decantando la respuesta…</span>
            </div>
          )}
        </div>
      </div>

      <div className="border-t px-4 py-3" style={{ borderColor: "#DDD5C0", backgroundColor: "#F7F4EE" }}>
        <div className="max-w-xl mx-auto">
          {pendingImage && (
            <div className="flex items-center gap-2 mb-2">
              <img src={pendingImage.dataUrl} alt="preview" className="w-10 h-10 rounded object-cover border" style={{ borderColor: "#DDD5C0" }} />
              <span className="text-xs" style={{ color: "#6E7B6A" }}>imagen lista para enviar</span>
              <button onClick={() => setPendingImage(null)} className="text-xs underline" style={{ color: "#6E1B3A" }}>
                quitar
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 w-9 h-9 rounded-full border flex items-center justify-center"
              style={{ borderColor: "#DDD5C0", color: "#6E1B3A" }}
              aria-label="Adjuntar foto"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M21 15V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2Z" stroke="currentColor" strokeWidth="1.5" />
                <path d="m3 16 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Escribe tu consulta… (o pega una foto con Ctrl+V)"
              onPaste={handlePaste}
              className="flex-1 px-3 py-2 rounded-full border text-sm outline-none"
              style={{ borderColor: "#DDD5C0", backgroundColor: "#FFFEFB", color: "#211E1A" }}
            />
            <button
              onClick={() => send()}
              disabled={loading || (!input.trim() && !pendingImage)}
              className="shrink-0 px-4 py-2 rounded-full text-sm disabled:opacity-40"
              style={{ backgroundColor: "#6E1B3A", color: "#FBF6EC" }}
            >
              Enviar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
