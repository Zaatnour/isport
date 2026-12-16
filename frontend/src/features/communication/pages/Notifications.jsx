import { getNotifications, markNotificationRead } from "../api/communicationApi";
import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";

function typeLabel(type) {
  if (type.includes("CANCEL")) return "Événement annulé";
  if (type.includes("MESSAGE")) return "Nouveau message";
  if (type.includes("UPDATE")) return "Mise à jour";
  return "Notification";
}

function formatDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

// Centre de notifications : nouveaux messages, mises à jour et annulations des événements de l'utilisateur.
function Notifications(props) {
  const notifications = useApi(getNotifications);

  async function handleOpen(n) {
    if (!n.read) {
      try {
        await markNotificationRead(n.id);
      } catch {
        // marquer comme lue est facultatif : on continue
      }
    }
    if (n.eventId) {
      props.onNavigate("event-details", { eventId: n.eventId });
    } else {
      notifications.reload();
    }
  }

  const list = notifications.data || [];

  return (
    <section>
      <h2>Notifications</h2>
      <AsyncContent
        loading={notifications.loading && !notifications.data}
        error={notifications.error}
        onRetry={notifications.reload}
      >
        {list.length === 0 ? (
          <p>Aucune notification.</p>
        ) : (
          <ul>
            {list.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => handleOpen(n)}>
                  <strong>{typeLabel(n.type)}</strong>
                  {!n.read && " (nouvelle)"}
                  {n.title && ` — ${n.title}`}
                  {n.body && <span> : {n.body}</span>}
                  <small> {formatDate(n.createdAt)}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>
    </section>
  );
}

export default Notifications;
