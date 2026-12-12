// Default silhouette used for the profile icon (same approach as ProfilePhoto)
const DEFAULT_PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<circle cx="50" cy="38" r="20"/>' +
      '<path d="M10 100c0-26 18-40 40-40s40 14 40 40z"/></svg>'
  );

// Top navigation bar: profile icon (left), Events, About Us
function Navbar(props) {
  return (
    <header>
      <nav>
        <button type="button" onClick={() => props.onNavigate("profile")}>
          <img src={DEFAULT_PHOTO} alt="My profile" width="32" height="32" />
        </button>{" "}
        <button type="button" onClick={() => props.onNavigate("home")}>
          Events
        </button>{" "}
        <button type="button" onClick={() => props.onNavigate("about")}>
          About Us
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
