import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../api/client";
import "../../../../styles/menu.css";

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

const normalizeOrder = (raw) => {
  if (!raw) return {};

  const itemsRaw = raw.items || raw.order_items || [];
  const items = itemsRaw.map((it) => ({
    name: it.item_name || it.product_name || "Món ăn",
    qty: Number(it.qty ?? it.quantity ?? 1),
    note: it.note || "",
  }));

  // ✅ Fix lỗi 500/Crash: Kiểm tra ngày tháng trước khi format
  let timeDisplay = "--:--";
  if (raw.created_at) {
    try {
      const dateObj = new Date(raw.created_at);
      if (!isNaN(dateObj.getTime())) {
        timeDisplay = dateObj.toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' });
      }
    } catch (e) { console.error("Ngày tháng sai định dạng:", raw.created_at); }
  }

  return {
    id: raw.id,
    orderCode: raw.order_code,
    tableNumber: raw.table_number ? `Bàn ${raw.table_number}` : "Mang về",
    guestName: raw.customer_name || "Khách lẻ",
    startedAt: timeDisplay,
    branch: raw.branch?.name || raw.branch_name || "-",
    items,
    subtotal: Number(raw.grand_total || raw.total_amount || 0),
    paid: String(raw.payment_status).toLowerCase() === "paid",
    delivered: ["done", "delivered", "completed"].includes(String(raw.order_status).toLowerCase()),
  };
};

const StaffTableOrdersPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

 const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await apiClient.get("/table-orders");
      
      // Laravel Paginate trả về object { data: { data: [...] } }
      // Chúng ta cần lấy mảng nằm bên trong cùng
      const responseBody = res.data;
      const itemsArray = Array.isArray(responseBody?.data) 
        ? responseBody.data 
        : (Array.isArray(responseBody) ? responseBody : []);
      
      const normalized = itemsArray.map(normalizeOrder);

      setOrders(normalized);
      if (normalized.length > 0 && !selectedId) {
        setSelectedId(normalized[0].id);
      }
    } catch (e) {
      const status = e.response?.status;
      setError(status === 403 ? "Bạn không có quyền truy cập." : "Lỗi kết nối Server (500)");
      console.error("Lỗi fetch đơn hàng:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 45000); // Tự động cập nhật mỗi 45 giây
    return () => clearInterval(interval);
  }, []);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedId) || null,
    [orders, selectedId]
  );

  const handleToggleDelivered = async (orderId) => {
    try {
      await apiClient.put(`/table-orders/${orderId}/delivered`);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, delivered: true } : o));
    } catch (e) { alert("Lỗi cập nhật trạng thái."); }
  };

  const handleConfirmPaidAtTable = async (orderId) => {
    if (!window.confirm("Xác nhận khách đã thanh toán tại bàn?")) return;
    try {
      await apiClient.put(`/table-orders/${orderId}/paid`);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, paid: true } : o));
    } catch (e) { alert("Lỗi xác nhận thanh toán."); }
  };

  return (
    <O_S_BLayout title="Đơn món tại bàn">
      <div className="admin-card">
        <div className="admin-card-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2>Đơn món đang phục vụ tại bàn</h2>
          <button className="btn-ghost" onClick={fetchOrders}>Tải lại</button>
        </div>

        <div className="staff-table-orders-list">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Giờ vào</th><th>Bàn</th><th>Khách</th><th>Chi nhánh</th><th>Tạm tính</th><th>Thanh toán</th><th>Giao món</th><th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} align="center">Đang tải...</td></tr>
              ) : error ? (
                <tr><td colSpan={8} align="center" style={{ color: 'crimson' }}>{error}</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} align="center">Chưa có đơn hàng nào.</td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className={order.id === selectedId ? "row-selected" : ""} onClick={() => { setSelectedId(order.id); setShowDetail(true); }}>
                    <td>{order.startedAt}</td>
                    <td><strong>{order.tableNumber}</strong></td>
                    <td>{order.guestName}</td>
                    <td>{order.branch}</td>
                    <td>{formatMoney(order.subtotal)}</td>
                    <td><span className={`payment-status-pill ${order.paid ? "paid" : "unpaid"}`}>{order.paid ? "Đã trả" : "Chưa trả"}</span></td>
                    <td>
                      <button className={`delivery-toggle ${order.delivered ? "on" : "off"}`} 
                              onClick={(e) => { e.stopPropagation(); if(!order.delivered) handleToggleDelivered(order.id); }} 
                              disabled={order.delivered}>
                        {order.delivered ? "Xong" : "Chờ"}
                      </button>
                    </td>
                    <td>
                      <button className="btn-outline btn-sm" onClick={(e) => { e.stopPropagation(); navigate("/staff/order-for-customer", { state: { orderId: order.id, tableNumber: order.tableNumber } }); }}>
                        Thêm món
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showDetail && selectedOrder && (
          <div className="staff-order-modal-backdrop" onClick={() => setShowDetail(false)}>
            <div className="staff-order-modal" onClick={e => e.stopPropagation()}>
              <div className="staff-order-modal-header">
                <h3>{selectedOrder.tableNumber} · {selectedOrder.guestName}</h3>
                <button onClick={() => setShowDetail(false)}>✕</button>
              </div>
              <div className="menu-cart-items">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="menu-cart-item">
                    <div className="menu-cart-item-main"><span>{it.name}</span><span>x{it.qty}</span></div>
                  </div>
                ))}
                <div className="menu-cart-divider" />
                <div className="menu-cart-summary"><span>Tổng cộng:</span><strong>{formatMoney(selectedOrder.subtotal)}</strong></div>
              </div>
              <div className="menu-cart-actions">
                {!selectedOrder.paid && (
                  <button className="btn-primary btn-full" onClick={() => handleConfirmPaidAtTable(selectedOrder.id)}>Xác nhận thanh toán</button>
                )}
                <button className="btn-ghost btn-full" onClick={() => setShowDetail(false)}>Đóng</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </O_S_BLayout>
  );
};

export default StaffTableOrdersPage;