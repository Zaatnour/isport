import { getNotifications } from "../api/communicationApi";
import { useApi } from "../../../shared/hooks/useApi";

// Indicateur de notifications : nombre de notifications non lues, ouvre le centre de notifications.
function NotificationBell(props) {
  const notifications = useApi(getNotifications);
  const unread = (notifications.data || []).filter((n) => !n.read).length;

  return (
    <button type="button" className="btn btn--ghost btn--small" onClick={props.onOpen}>
      NOTIFICATIONS{unread > 0 ? ` (${unread})` : ""}
    </button>
  );
}

export default NotificationBell;
