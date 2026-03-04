import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../client/context/CartContext";

const KioskHeader = () => {
  const { totalQuantity } = useCart() || { totalQuantity: 0 };
  const location = useLocation();
  const navigate = useNavigate();

  const isMenu =
    location.pathname === "/kiosk" ||
    location.pathname.startsWith("/kiosk/thuc-don");
  const isCart = location.pathname.startsWith("/kiosk/gio-hang");
  const isSearch = location.pathname.startsWith("/kiosk/tim-kiem");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = (formData.get("q") || "").toString().trim();
    if (q) navigate(`/kiosk/tim-kiem?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="kiosk-header">
      <div className="kiosk-header-inner">
        <Link to="/kiosk" className="kiosk-brand">
          <span className="kiosk-brand-main">FAST</span>
          <span className="kiosk-brand-sub">FOOD</span>
        </Link>

        <div className="kiosk-actions">
          <Link
            to="/kiosk"
            className={`kiosk-link ${
              isMenu && !isCart && !isSearch ? "active" : ""
            }`}
          >
            Thực đơn
          </Link>

          <Link
            to="/kiosk/gio-hang"
            className={`kiosk-link ${isCart ? "active" : ""}`}
          >
            Bàn & Thanh toán{totalQuantity > 0 ? ` (${totalQuantity})` : ""}
          </Link>

          {/* 🔍 SEARCH */}
          <form className="kiosk-search-form" onSubmit={handleSearchSubmit}>
            <input
              name="q"
              type="text"
              placeholder="Tìm món, combo..."
            />
            <button type="submit" className="kiosk-search-btn" aria-label="Tìm kiếm">
              {/* SVG icon kính lúp */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
};

export default KioskHeader;
