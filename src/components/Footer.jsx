import { useRef, useState } from "react";
import { IconEnvelope } from "./Icons";
import MapView from "./MapView";

function Footer({
  onFeedbackSent,
  selectedLocation,
  onLocationChange,
  onUseLocationForPost,
}) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");
  const [isError, setIsError] = useState(false);

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setIsError(true);
      setNotice("Vui lòng nhập nội dung góp ý trước khi gửi.");
      feedbackRef.current.focus();
      return;
    }

    setIsError(false);
    setNotice(`Đã ghi nhận góp ý: "${rawValue}"`);
    feedbackRef.current.value = "";
    if (onFeedbackSent) {
      onFeedbackSent(rawValue);
    }
  }

  return (
    <footer className="footer-wrap">
      <div className="footer-grid">
        <div className="editorial-card feedback-postcard">
          <div className="footer-card-head">
            <h3 className="footer-card-title">Góp ý nhanh</h3>
            <p className="footer-card-subtitle">
              Gửi nhận xét trực tiếp cho lớp Ứng dụng Web.
            </p>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="feedback-form">
            <span className="feedback-icon-badge" aria-hidden="true">
              <IconEnvelope size={18} />
            </span>
            <input
              ref={feedbackRef}
              type="text"
              className="feedback-input"
              placeholder="Góp ý nhanh cho lớp học... (đọc bằng useRef)"
              aria-label="Góp ý nhanh cho lớp học"
            />
            <button type="submit" className="btn-primary">
              Gửi góp ý
            </button>
          </form>

          {notice && (
            <p className={`feedback-notice ${isError ? "is-error" : ""}`}>
              {notice}
            </p>
          )}
        </div>

        <section
          className="editorial-card footer-map-card"
          aria-label="Bản đồ cộng đồng Letters Social Mini"
        >
          <div className="footer-card-head">
            <h3 className="footer-card-title">Bản đồ cộng đồng</h3>
            <p className="footer-card-subtitle">
              Tìm địa điểm hoặc nhấn lên bản đồ để chọn vị trí.
            </p>
          </div>

          <MapView compact onLocationChange={onLocationChange} />

          <div className="footer-map-bar">
            {selectedLocation ? (
              <>
                <p className="map-coords-text">
                  Đã chọn
                  {selectedLocation.name ? ` (${selectedLocation.name})` : ""}:{" "}
                  <strong>{selectedLocation.lat.toFixed(5)}</strong>,{" "}
                  <strong>{selectedLocation.lng.toFixed(5)}</strong>
                </p>
                {onUseLocationForPost && (
                  <button
                    type="button"
                    className="btn-primary footer-map-attach-btn"
                    onClick={onUseLocationForPost}
                  >
                    Sử dụng vị trí này cho bài đăng
                  </button>
                )}
              </>
            ) : (
              <p className="map-coords-hint">Nhấn vào bản đồ để chọn vị trí.</p>
            )}
          </div>
        </section>
      </div>

      <p className="footer-meta">
        © 2026 | Letters Social Mini · Lớp Ứng dụng Web · Editorial Stationery Edition
      </p>
    </footer>
  );
}

export default Footer;
