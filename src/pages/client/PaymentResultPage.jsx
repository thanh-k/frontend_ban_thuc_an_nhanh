import React from "react";
import { Link, useLocation } from "react-router-dom";

const PaymentResultPage = () => {
  const q = new URLSearchParams(useLocation().search);
  const valid = q.get("valid") === "1";
  const code = q.get("code");
  const order = q.get("order");

  const ok = valid && code === "00";

  return (
    <section className="page">
      <div className="container" style={{ maxWidth: 760 }}>
        <h2>{ok ? "✅ Thanh toán thành công" : "❌ Thanh toán thất bại"}</h2>
        <p>Mã đơn: <b>{order || "-"}</b></p>
        <p>Trạng thái: <b>{ok ? "Đã thanh toán" : "Chưa thanh toán"}</b></p>

        {!valid && (
          <p style={{ color: "#b00020" }}>
            Signature invalid → kiểm tra lại VNP_HASHSECRET.
          </p>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <Link className="btn-primary" to="/">Về thực đơn</Link>
          <Link className="btn-outline" to="/gio-hang">Quay lại giỏ</Link>
        </div>
      </div>
    </section>
  );
};

export default PaymentResultPage;
