import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";

const Header = () => {
  const location = useLocation();

  // LẤY TOTAL QUANTITY TỪ CONTEXT
  const { totalQuantity } = useCart() || { totalQuantity: 0 };

  // Đóng nav mobile khi chuyển trang
  React.useEffect(() => {
    const checkbox = document.getElementById("nav-toggle");
    if (checkbox) checkbox.checked = false;
  }, [location.pathname]);

  return (
    <>
      <div className="top-bar">
        <div className="container top-bar-inner">
          <span>🍔 Fast Food Restaurant – Nhà hàng fast food phong cách 5 sao</span>
          <span>
            Hotline: <a href="tel:0123456789">0123 456 789</a>
          </span>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <Link to="/trang-chu" className="logo">
            <span className="logo-main">FAST</span>
            <span className="logo-sub">FOOD</span>
          </Link>

          <input type="checkbox" id="nav-toggle" className="nav-toggle" />
          <label htmlFor="nav-toggle" className="nav-toggle-label">
            <span></span>
          </label>

          <nav className="nav">
            <Link to="/trang-chu">Trang chủ</Link>
            <Link to="/thuc-don">Thực đơn</Link>
            <Link to="/gioi-thieu">Giới thiệu</Link>
            <Link to="/lien-he">Liên hệ</Link>
            <Link to="/dat-ban" className="btn-primary nav-order-btn">
              Đặt bàn ngay
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
};

export default Header;
