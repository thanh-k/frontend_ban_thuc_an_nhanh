// src/pages/client/CartPage.jsx
import React from "react";
import { useNavigate, Link } from "react-router-dom";
import PageHeader from "../../components/client/common/PageHeader";
import { useCart } from "../../components/client/context/CartContext";
import { apiClient } from "../../api/client";

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

// ✅ dùng chung key với AuthContext (staff)
const STAFF_TOKEN_KEY = "ff_token";
const hasStaffToken = () => !!localStorage.getItem(STAFF_TOKEN_KEY);

const CartPage = ({ basePath = "" } = {}) => {
  const navigate = useNavigate();

  const {
    items,
    subtotal,
    updateItemQuantity,
    removeItem,
    clearCart,
    serviceInfo,
    setServiceInfo,
    paymentMethod,
    setPaymentMethod,
  } = useCart();

  const displayItems = items;
  const displaySubtotal = subtotal;

  // ===== COUPON STATE =====
  const [couponInput, setCouponInput] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState(null);
  const [couponMsg, setCouponMsg] = React.useState("");
  const [couponLoading, setCouponLoading] = React.useState(false);

  const discountTotal = Number(appliedCoupon?.discount_total || 0);
  const grandTotal = Math.max(0, Number(displaySubtotal || 0) - discountTotal);

  // ===== LOAD BRANCHES =====
  const [branches, setBranches] = React.useState([]);

  // ===== TABLES =====
  const [tables, setTables] = React.useState([]);
  const [tablesLoading, setTablesLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await apiClient.get("/branches");
        const data = res.data?.data || res.data || [];
        setBranches(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Load branches failed", e);
        setBranches([]);
      }
    };
    fetchBranches();
  }, []);

  React.useEffect(() => {
    const branchId = serviceInfo.branch;
    if (!branchId || serviceInfo.type !== "table") {
      setTables([]);
      return;
    }

    const fetchTables = async () => {
      setTablesLoading(true);
      try {
        const today = new Date().toISOString().slice(0, 10);
        const res = await apiClient.get(`/branches/${branchId}/tables-status`, {
          params: { date: today },
        });
        const list = res.data?.tables || res.data?.data?.tables || [];
        setTables(Array.isArray(list) ? list : []);
      } catch (e) {
        console.error("Load tables status failed", e);
        setTables([]);
      } finally {
        setTablesLoading(false);
      }
    };

    fetchTables();
  }, [serviceInfo.branch, serviceInfo.type]);

  // ===== VNPAY QR UI STATE =====
  const [showVnpayQR, setShowVnpayQR] = React.useState(false);
  const [vnpayPayUrl, setVnpayPayUrl] = React.useState("");
  const [expireAtMs, setExpireAtMs] = React.useState(0);
  const [remainSec, setRemainSec] = React.useState(0);

  const formatMMSS = (sec) => {
    const m = Math.floor((sec || 0) / 60);
    const s = (sec || 0) % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  React.useEffect(() => {
    if (!showVnpayQR || !expireAtMs) return;

    const tick = () => {
      const s = Math.max(0, Math.floor((expireAtMs - Date.now()) / 1000));
      setRemainSec(s);
      if (s <= 0) setShowVnpayQR(false);
    };

    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [showVnpayQR, expireAtMs]);

  // ===== SERVICE CHANGE =====
  const handleServiceChange = (field, value) => {
    setServiceInfo((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "type" ? { tableNumber: "" } : {}),
      ...(field === "branch" ? { tableNumber: "" } : {}),
    }));
  };

  const handleQtyChange = (id, newQty) => {
    if (newQty < 1) return;
    updateItemQuantity(id, newQty);
  };

  const handleRemove = (id) => removeItem(id);

  // ===== APPLY COUPON =====
  const handleApplyCoupon = async () => {
    const code = (couponInput || "").trim();
    if (!code) return alert("Vui lòng nhập mã giảm giá.");
    if (!displayItems.length) return alert("Giỏ hàng đang trống.");

    setCouponLoading(true);
    try {
      setCouponMsg("");
      const res = await apiClient.post("/coupons/apply", {
        code,
        order_total: displaySubtotal,
      });

      const d = res.data?.data || {};
      setAppliedCoupon({
        code: d?.code || code.toUpperCase(),
        discount_total: Number(d?.discount_total || 0),
      });
      setCouponMsg(res.data?.message || "Áp dụng thành công");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === "string" ? err.response.data : "") ||
        "Không áp dụng được mã.";
      setAppliedCoupon(null);
      setCouponMsg(msg);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMsg("");
  };

  React.useEffect(() => {
    if (!appliedCoupon?.code) return;

    const run = async () => {
      try {
        const res = await apiClient.post("/coupons/apply", {
          code: appliedCoupon.code,
          order_total: displaySubtotal,
        });
        const d = res.data?.data || {};
        setAppliedCoupon({
          code: d?.code || appliedCoupon.code,
          discount_total: Number(d?.discount_total || 0),
        });
      } catch {
        setAppliedCoupon(null);
        setCouponMsg("Mã giảm giá không còn hợp lệ với giỏ hàng hiện tại.");
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displaySubtotal]);

  // ===== SUBMIT ORDER =====
  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!displayItems.length) return alert("Giỏ hàng đang trống.");
    if (!serviceInfo.branch) return alert("Vui lòng chọn chi nhánh.");

    if (!["pickup", "takeaway", "table"].includes(serviceInfo.type)) {
      return alert("Vui lòng chọn phương thức phục vụ hợp lệ.");
    }

    if (serviceInfo.type === "table" && !String(serviceInfo.tableNumber || "").trim()) {
      return alert("Vui lòng chọn số bàn.");
    }

    try {
      const isVnpay = paymentMethod === "online";

      const payload = {
        branch_id: Number(serviceInfo.branch),
        order_type: serviceInfo.type,
        table_number:
          serviceInfo.type === "table"
            ? String(serviceInfo.tableNumber || "").trim()
            : null,
        guest_count: serviceInfo.type === "pickup" ? Number(serviceInfo.guestCount || 1) : null,
        payment_method: isVnpay ? "vnpay_qr" : "cash",
        coupon_code: appliedCoupon?.code || null,
        items: displayItems.map((it) => ({
          type: it.type || "product",
          raw_id: Number(it.raw_id || it.item_id || it.id) || 0,
          name: it.name || "",
          price:
            typeof it.price === "number"
              ? it.price
              : Number(String(it.price || "").replace(/[^\d]/g, "")) || 0,
          quantity: Number(it.quantity || 1),
          options: it.options || null,
          size: it.size || null,
        })),
      };

      const res = await apiClient.post("/orders", payload);

      const payUrl = res.data?.payment?.pay_url;
      const expireAtIso = res.data?.payment?.expire_at;

      if (isVnpay) {
        if (!payUrl) return alert("Không nhận được pay_url từ server.");

        setVnpayPayUrl(payUrl);
        setExpireAtMs(
          expireAtIso ? new Date(expireAtIso).getTime() : Date.now() + 5 * 60 * 1000
        );
        setShowVnpayQR(true);
        return;
      }

      alert("Đặt món thành công.");
      clearCart();
      handleRemoveCoupon();
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          (typeof err?.response?.data === "string" ? err.response.data : "") ||
          "Lỗi tạo đơn hàng."
      );
    }
  };

  return (
    <>
      <section className="page page-cart">
        <div className="container">

          {/* ✅ BACK BUTTON – ĐÃ SỬA */}
          <div className="cart-back-row">
            <button
              type="button"
              className="cart-back-btn"
              onClick={() => {
                if (hasStaffToken()) {
                  navigate("/staff/order-for-customer");
                } else {
                  window.location.href = "/kiosk";
                }
              }}
            >
              ← Quay lại
            </button>
          </div>

          <PageHeader
            title="Giỏ hàng"
            subtitle="Kiểm tra lại món ăn, phương thức phục vụ và thanh toán trước khi đặt."
          />

          {displayItems.length === 0 && (
            <p className="cart-empty-note">
              Giỏ hàng đang trống. Hãy chọn món ở trang <Link to={`${basePath}/`}>Thực đơn</Link>.
            </p>
          )}

          <form onSubmit={handleSubmitOrder} className="cart-layout">
            <div className="cart-items">
              {displayItems.map((item) => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-main">
                    <h3>{item.name}</h3>
                    <p className="cart-item-sub">
                      {item.size && <>Size: {item.size} · </>}
                      {item.tag}
                      {item.options?.extraCheese && " · Thêm phô mai"}
                      {item.options?.extraSpicy && " · Thêm cay"}
                    </p>
                    <p className="cart-item-price">
                      {typeof item.price === "number" ? formatMoney(item.price) : item.price}
                    </p>
                  </div>

                  <div className="cart-item-controls">
                    <div className="cart-qty">
                      <button type="button" onClick={() => handleQtyChange(item.id, item.quantity - 1)}>
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleQtyChange(item.id, Number(e.target.value) || 1)}
                      />
                      <button type="button" onClick={() => handleQtyChange(item.id, item.quantity + 1)}>
                        +
                      </button>
                    </div>

                    <button type="button" className="btn-outline cart-remove-btn" onClick={() => handleRemove(item.id)}>
                      Xoá
                    </button>
                  </div>
                </div>
              ))}

              {displayItems.length > 0 && (
                <button
                  type="button"
                  className="btn-outline cart-clear-btn"
                  onClick={() => {
                    clearCart();
                    handleRemoveCoupon();
                  }}
                >
                  Xoá toàn bộ giỏ hàng
                </button>
              )}
            </div>

            <div className="cart-summary">
              <h2>Tóm tắt đơn hàng</h2>

              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Tạm tính</span>
                  <strong>{formatMoney(displaySubtotal)}</strong>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Giảm giá</span>
                  <strong>{formatMoney(discountTotal)}</strong>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Tổng thanh toán</span>
                  <strong>{formatMoney(grandTotal)}</strong>
                </div>
              </div>

              {/* COUPON UI */}
              <div className="cart-block" style={{ marginTop: 16 }}>
                <h3>Mã giảm giá</h3>

                {!appliedCoupon ? (
                  <div style={{ display: "flex", gap: 10 }}>
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Nhập mã (VD: AE11)"
                      style={{
                        flex: 1,
                        borderRadius: 999,
                        padding: "10px 14px",
                        border: "1px solid #ffd7b5",
                      }}
                    />
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                    >
                      {couponLoading ? "Đang áp dụng..." : "Áp dụng"}
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span>Đã áp dụng:</span>
                      <span className="admin-code-pill">{appliedCoupon.code}</span>
                      <span style={{ opacity: 0.8 }}> (-{formatMoney(discountTotal)})</span>
                    </div>
                    <button type="button" className="btn-outline" onClick={handleRemoveCoupon}>
                      Gỡ
                    </button>
                  </div>
                )}

                {!!couponMsg && (
                  <div style={{ marginTop: 10, fontSize: 13, opacity: 0.85 }}>
                    {couponMsg}
                  </div>
                )}
              </div>

              <div className="cart-block">
                <h3>Phương thức phục vụ</h3>

                <label className="cart-label">
                  Chi nhánh:
                  <select value={serviceInfo.branch} onChange={(e) => handleServiceChange("branch", e.target.value)}>
                    <option value="">-- Chọn chi nhánh --</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>
                  <label>
                    <input
                      type="radio"
                      name="serviceType"
                      value="table"
                      checked={serviceInfo.type === "table"}
                      onChange={(e) => handleServiceChange("type", e.target.value)}
                    />{" "}
                    Ăn tại bàn
                  </label>


                <div className="cart-radio-group">
                  <label>
                    <input
                      type="radio"
                      name="serviceType"
                      value="pickup"
                      checked={serviceInfo.type === "pickup"}
                      onChange={(e) => handleServiceChange("type", e.target.value)}
                    />{" "}
                    Nhận tại quầy
                  </label>

                  <label>
                    <input
                      type="radio"
                      name="serviceType"
                      value="takeaway"
                      checked={serviceInfo.type === "takeaway"}
                      onChange={(e) => handleServiceChange("type", e.target.value)}
                    />{" "}
                    Gói và mang về
                  </label>
                </div>

                {/* ✅ nhập số người cho pickup */}
                {serviceInfo.type === "pickup" && (
                  <label className="cart-label" style={{ marginTop: 10 }}>
                    Số người đến ăn:
                    <input
                      type="number"
                      min="1"
                      value={serviceInfo.guestCount || 1}
                      onChange={(e) =>
                        handleServiceChange("guestCount", Number(e.target.value) || 1)
                      }
                    />
                  </label>
                )}

                {/* ✅ chọn bàn (kiosk) */}
                {serviceInfo.type === "table" && (
                  <div style={{ marginTop: 10 }}>
                    <label className="cart-label">
                      Số bàn:
                      <input
                        style={{ marginLeft: 8 }}
                        type="text"
                        placeholder="VD: 12"
                        value={serviceInfo.tableNumber || ""}
                        onChange={(e) => handleServiceChange("tableNumber", e.target.value)}
                      />
                    </label>

                    <div style={{ marginTop: 10, fontSize: 13, opacity: 0.85 }}>
                      Chọn nhanh từ danh sách bàn:
                    </div>

                    {tablesLoading ? (
                      <div style={{ marginTop: 8 }}>Đang tải danh sách bàn...</div>
                    ) : (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fill, minmax(70px, 1fr))",
                          gap: 10,
                          marginTop: 10,
                        }}
                      >
                        {tables.map((t) => {
                          const isBlocked = t.status === "occupied" || t.status === "reserved";
                          const isSelected = String(serviceInfo.tableNumber) === String(t.table_no);

                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => !isBlocked && handleServiceChange("tableNumber", t.table_no)}
                              disabled={isBlocked}
                              style={{
                                padding: "10px 8px",
                                borderRadius: 12,
                                border: "1px solid rgba(0,0,0,0.12)",
                                background: isSelected ? "rgba(0,0,0,0.06)" : "white",
                                opacity: isBlocked ? 0.55 : 1,
                                cursor: isBlocked ? "not-allowed" : "pointer",
                              }}
                              title={
                                t.status === "occupied"
                                  ? "Bàn đang có khách"
                                  : t.status === "reserved"
                                  ? "Bàn đã được đặt trong ngày"
                                  : "Bàn trống"
                              }
                            >
                              <div style={{ fontWeight: 700 }}>B{t.table_no}</div>
                              <div style={{ fontSize: 12, opacity: 0.8 }}>{t.seats} chỗ</div>
                              {(t.status === "occupied" || t.status === "reserved") && (
                                <div style={{ fontSize: 11, marginTop: 4 }}>
                                  {t.status === "occupied" ? "Đang ngồi" : "Đã đặt"}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div style={{ marginTop: 10, fontSize: 12, opacity: 0.8 }}>
                      Ghi chú: bàn <strong>Đang ngồi</strong> hoặc <strong>Đã đặt</strong> sẽ bị khoá (không chọn được).
                    </div>
                  </div>
                )}


                <div style={{ marginTop: 8, fontSize: 13, opacity: 0.8 }}>
                  * Hệ thống sẽ tự xếp (hoặc ghép) bàn trống khi bạn đặt món.
                </div>
              </div>

              <div className="cart-block">
                <h3>Thanh toán</h3>
                <div className="cart-radio-group">
                  <label>
                    <input
                      type="radio"
                      name="payment"
                      value="online"
                      checked={paymentMethod === "online"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />{" "}
                    Thanh toán VNPAY (QR)
                  </label>

                  <label>
                    <input
                      type="radio"
                      name="payment"
                      value="cash"
                      checked={paymentMethod === "cash"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />{" "}
                    Tiền mặt (COD/quầy)
                  </label>
                </div>

                {paymentMethod === "online" && showVnpayQR && (
                  <div className="vnpay-qr-box">
                    <h4>Quét QR để thanh toán VNPay</h4>

                    <div style={{ marginBottom: 8, fontWeight: 600 }}>
                      Số tiền: {formatMoney(grandTotal)}
                    </div>

                    <div style={{ marginBottom: 12, opacity: 0.8 }}>
                      Thời gian thanh toán còn lại: <b>{formatMMSS(remainSec)}</b>
                    </div>

                    <img
                      alt="VNPay QR"
                      style={{ width: 260, height: 260, borderRadius: 12 }}
                      src={
                        "https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=" +
                        encodeURIComponent(vnpayPayUrl)
                      }
                    />

                    <div style={{ marginTop: 12, fontSize: 13, opacity: 0.8 }}>
                      Nếu không quét được, bấm mở link:
                    </div>

                    <button
                      type="button"
                      className="btn-primary btn-full"
                      disabled={!remainSec}
                      onClick={() => window.open(vnpayPayUrl, "_blank")}
                      style={{ marginTop: 10 }}
                    >
                      Mở VNPay
                    </button>

                    <button
                      type="button"
                      className="btn-outline btn-full"
                      onClick={() => setShowVnpayQR(false)}
                      style={{ marginTop: 10 }}
                    >
                      Đóng QR
                    </button>
                  </div>
                )}
              </div>

              <button type="submit" className="btn-primary btn-full cart-submit-btn">
                Xác nhận đặt món
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
};

export default CartPage;
