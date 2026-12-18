function PopupModal({ isOpen, title, message, onClose }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-box">
        <div className="modal-icon">&#10003;</div>
        <h3 className="modal-title">{title}</h3>
        <p className="modal-message">{message}</p>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  );
}

export default PopupModal;
