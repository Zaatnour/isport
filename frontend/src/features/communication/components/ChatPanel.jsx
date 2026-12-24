import { useCallback, useEffect, useRef, useState } from "react";
import { getMessages, sendMessage } from "../api/communicationApi";
import { getErrorMessage } from "../../../shared/api/apiClient";

const REFRESH_MS = 10000; // rafraîchissement régulier (le chat n'est pas en temps réel)

function formatDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

// Chat propre à un événement : historique des messages + envoi.
function ChatPanel(props) {
  const eventId = props.eventId;
  const [messages, setMessages] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const listRef = useRef(null);
  const lastId = messages?.at(-1)?.id;

  // Affiche le dernier message à l'ouverture et à chaque nouveau message
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lastId]);

  const load = useCallback(() => {
    return getMessages(eventId)
      .then((list) => {
        setMessages(list);
        setLoadError(null);
      })
      .catch((err) => setLoadError(err));
  }, [eventId]);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending) return;

    setSending(true);
    setSendError("");
    try {
      await sendMessage(eventId, content);
      setText("");
      await load();
    } catch (err) {
      setSendError(err && err.status === 403 ? "Vous n'avez pas accès à ce chat." : getErrorMessage(err));
    }
    setSending(false);
  }

  return (
    <section aria-label="Chat de l'événement">
      <h2>Chat de l'événement</h2>

      {loadError && !messages && (
        <div>
          <p>{getErrorMessage(loadError)}</p>
          <button type="button" onClick={load}>Réessayer</button>
        </div>
      )}
      {!messages && !loadError && <p>Chargement des messages...</p>}
      {messages && messages.length === 0 && <p>Aucun message pour le moment.</p>}
      {messages && messages.length > 0 && (
        <ul ref={listRef} className="event-chat__list" aria-live="polite">
          {messages.map((m) => (
            <li key={m.id}>
              <strong>{m.author}</strong> <small>{formatDate(m.createdAt)}</small>
              <p>{m.content}</p>
            </li>
          ))}
        </ul>
      )}

      {props.readOnly ? (
        <p>L'événement est annulé : le chat est en lecture seule.</p>
      ) : (
      <form className="event-chat__form" onSubmit={handleSubmit}>
        <label htmlFor="chat-message" className="sr-only">Votre message</label>
        <input
          id="chat-message"
          type="text"
          placeholder="Votre message"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn--primary btn--small" disabled={sending || !text.trim()}>
          Envoyer
        </button>
        {sendError && <p role="alert">{sendError}</p>}
      </form>
      )}
    </section>
  );
}

export default ChatPanel;
