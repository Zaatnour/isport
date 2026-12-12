// Emplacement d'image réutilisable. Sans `src` : placeholder nommé
// (background-image-1, main-image-1, event-image). Pour l'image définitive,
// il suffit de passer `src`.
function ImagePlaceholder({ slot, src, alt = "", className = "" }) {
  if (src) {
    return <img className={`image-slot ${className}`} src={src} alt={alt} />;
  }
  return (
    <div
      className={`image-slot image-slot--placeholder ${className}`}
      role="img"
      aria-label={`Emplacement image : ${slot}`}
    >
      <span>{slot}</span>
    </div>
  );
}

export default ImagePlaceholder;
