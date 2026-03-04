
import React from "react";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-cols">
          <div>
            <h4>Fast Food Restaurant</h4>
            <p>
              Nhà hàng fast food phong cách quốc tế 5 sao, phục vụ burger, gà rán, pizza
              và nhiều món khác.
            </p>
          </div>
          <div>
            <h4>Liên hệ</h4>
            <p>Hotline: 0123 456 789</p>
            <p>Email: info@fastfood.vn</p>
            <p>Địa chỉ: 123 Đường Ẩm Thực, Quận Trung Tâm, TP. HCM</p>
          </div>
          <div>
            <h4>Giờ mở cửa</h4>
            <p>Thứ 2 – Chủ nhật: 10:00 – 22:00</p>
            <p>Nhận đặt tiệc sinh nhật, họp mặt, liên hoan công ty.</p>
          </div>
        </div>
        <p className="footer-copy">
          © {new Date().getFullYear()} Fast Food Restaurant. Giao diện demo – có thể tích hợp với backend sau.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
