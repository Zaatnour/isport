function ProfileStats({ created, joined }) {
  return (
    <div className="stats">
      <div className="stat">
        <strong>{created}</strong>
        <span>Événements créés</span>
      </div>
      <div className="stat">
        <strong>{joined}</strong>
        <span>Participations (hors annulés)</span>
      </div>
    </div>
  );
}

export default ProfileStats;
