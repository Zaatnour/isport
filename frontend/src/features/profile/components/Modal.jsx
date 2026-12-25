import { useEffect, useRef } from "react";

function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className="modal" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="modal__head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}>✕</button>
      </div>
      {children}
    </dialog>
  );
}

export default Modal;
