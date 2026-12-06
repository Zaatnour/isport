function ProfileStats(props) {
  return (
    <div>
      <p>Événements créés : {props.created}</p>
      <p>Événements auxquels je participe : {props.joined}</p>
    </div>
  );
}

export default ProfileStats;
