import React from "react";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

const fmtTime = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
};
const fmtDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

function buildInvoiceHtml(order) {
  const items = order?.items || [];
  const branch = order?.branch;
  const rows = items
    .map(
      (it, idx) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eee;">${idx + 1}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;">${it.item_name}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${formatMoney(it.unit_price)}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${it.qty}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${formatMoney(it.line_total)}</td>
      </tr>`
    )
    .join("");

  return `
<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Hoa don ${order?.order_code || ""}</title>
  <style>
    body{font-family: Arial, sans-serif; padding:24px; color:#111;}
    .row{display:flex; justify-content:space-between; gap:16px;}
    .muted{color:#666; font-size:13px;}
    h1{font-size:18px; margin:0 0 8px;}
    h2{font-size:14px; margin:16px 0 8px;}
    table{width:100%; border-collapse:collapse; margin-top:10px;}
    .box{border:1px solid #eee; border-radius:10px; padding:12px;}
    .totals{margin-top:12px; width:320px; margin-left:auto;}
    .totals .line{display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px dashed #eee;}
    .totals .line:last-child{border-bottom:none; font-weight:700;}
    @media print{
      button{display:none;}
      body{padding:0;}
    }
  </style>
</head>
<body>
  <div class="row">
    <div>
      <h1>FAST FOOD - HÓA ĐƠN</h1>
      <div class="muted">Mã đơn: <b>${order?.order_code || "-"}</b></div>
      <div class="muted">Ngày: ${fmtDate(order?.created_at)} • Giờ: ${fmtTime(order?.created_at)}</div>
    </div>
    <div style="text-align:right">
      <div><b>${branch?.name || "Chi nhánh"}</b></div>
      <div class="muted">${branch?.address || ""}</div>
      <div class="muted">${branch?.phone || ""}</div>
    </div>
  </div>

  <div style="height:12px"></div>

  <div class="box">
    <div class="row">
      <div>
        <div><b>Khách hàng</b>: ${order?.customer_name || "-"}</div>
        <div class="muted">SĐT: ${order?.customer_phone || "-"}</div>
      </div>
      <div style="text-align:right">
        <div><b>Phục vụ</b>: ${order?.order_type || "-"}</div>
        <div class="muted">Bàn: ${order?.table_number || "-"}</div>
      </div>
    </div>

    <h2>Chi tiết món</h2>
    <table>
      <thead>
        <tr>
          <th style="text-align:left;padding:8px;border-bottom:1px solid #ddd;">#</th>
          <th style="text-align:left;padding:8px;border-bottom:1px solid #ddd;">Món</th>
          <th style="text-align:right;padding:8px;border-bottom:1px solid #ddd;">Đơn giá</th>
          <th style="text-align:center;padding:8px;border-bottom:1px solid #ddd;">SL</th>
          <th style="text-align:right;padding:8px;border-bottom:1px solid #ddd;">Thành tiền</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="totals">
      <div class="line"><span>Tạm tính</span><span>${formatMoney(order?.subtotal)}</span></div>
      <div class="line"><span>Giảm giá</span><span>${formatMoney(order?.discount_total)}</span></div>
      <div class="line"><span>Phí ship</span><span>${formatMoney(order?.shipping_fee)}</span></div>
      <div class="line"><span>Tổng</span><span>${formatMoney(order?.grand_total)}</span></div>
    </div>
  </div>

  <div style="margin-top:12px" class="muted">
    Thanh toán: ${order?.payment_method || "-"} • Trạng thái: ${order?.payment_status || "-"}
  </div>

  <div style="margin-top:14px;">
    <button onclick="window.print()" style="padding:8px 12px;border:1px solid #ddd;border-radius:8px;cursor:pointer;">In / Lưu PDF</button>
  </div>
</body>
</html>
`;
}

function OrderDetailModal({ open, onClose, order, onPrint }) {
  if (!open) return null;

  const items = order?.items || [];

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <div>
            <div className="admin-modal-title">Chi tiết đơn</div>
            <div className="admin-modal-sub">
              {order?.order_code} • {fmtDate(order?.created_at)} {fmtTime(order?.created_at)}
            </div>
          </div>

          <button className="btn-ghost" type="button" onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className="admin-modal-body">
          <div className="admin-grid-2">
            <div className="admin-kv">
              <div className="k">Khách hàng</div>
              <div className="v">{order?.customer_name || "-"}</div>
            </div>
            <div className="admin-kv">
              <div className="k">SĐT</div>
              <div className="v">{order?.customer_phone || "-"}</div>
            </div>
            <div className="admin-kv">
              <div className="k">Chi nhánh</div>
              <div className="v">{order?.branch?.name || "-"}</div>
            </div>
            <div className="admin-kv">
              <div className="k">Phục vụ</div>
              <div className="v">
                {order?.order_type || "-"} {order?.table_number ? `(Bàn ${order.table_number})` : ""}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 12 }} className="admin-card">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Món</th>
                  <th style={{ textAlign: "right" }}>Đơn giá</th>
                  <th style={{ textAlign: "center" }}>SL</th>
                  <th style={{ textAlign: "right" }}>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.item_name}</td>
                    <td style={{ textAlign: "right" }}>{formatMoney(it.unit_price)}</td>
                    <td style={{ textAlign: "center" }}>{it.qty}</td>
                    <td style={{ textAlign: "right" }}>{formatMoney(it.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="admin-totals">
              <div className="line">
                <span>Tạm tính</span>
                <b>{formatMoney(order?.subtotal)}</b>
              </div>
              <div className="line">
                <span>Giảm giá</span>
                <b>{formatMoney(order?.discount_total)}</b>
              </div>
              <div className="line">
                <span>Ship</span>
                <b>{formatMoney(order?.shipping_fee)}</b>
              </div>
              <div className="line total">
                <span>Tổng</span>
                <b>{formatMoney(order?.grand_total)}</b>
              </div>
            </div>
          </div>
        </div>

        <div className="admin-modal-foot">
          <button className="btn-outline" type="button" onClick={onClose}>
            Đóng
          </button>
          <button className="btn-primary" type="button" onClick={onPrint}>
            In / Lưu PDF
          </button>
        </div>
      </div>
    </div>
  );
}

const AdminOrdersPage = () => {
  const [loading, setLoading] = React.useState(false);
  const [rows, setRows] = React.useState([]);
  const [error, setError] = React.useState("");

  // search + paging
  const [q, setQ] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [perPage] = React.useState(10);
  const [meta, setMeta] = React.useState({ last_page: 1 });

  // detail modal
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [detailLoading, setDetailLoading] = React.useState(false);
  const [selected, setSelected] = React.useState(null);

  const fetchOrders = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get("/orders", {
        params: { page, per_page: perPage, q: q || undefined },
      });

      // laravel paginate => { data, meta/links... } (Laravel thường: data + current_page/last_page...)
      const data = res.data?.data || [];
      setRows(Array.isArray(data) ? data : []);
      setMeta({
        last_page: res.data?.last_page || 1,
      });
    } catch (e) {
      console.error(e);
      setError("Không tải được danh sách đơn hàng.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, perPage, q]);

  React.useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openDetail = async (orderId) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setSelected(null);
    try {
      const res = await apiClient.get(`/orders/${orderId}`);
      const order = res.data?.data || res.data;
      setSelected(order);
    } catch (e) {
      console.error(e);
      setSelected(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handlePrint = () => {
    if (!selected) return;
    const html = buildInvoiceHtml(selected);
    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) {
      alert("Trình duyệt đang chặn popup. Hãy cho phép popup để in hóa đơn.");
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    // user sẽ bấm nút "In / Lưu PDF" trong trang, hoặc bạn auto print:
    // setTimeout(() => w.print(), 300);
  };

  return (
    <AdminLayout title="Quản lý đơn hàng">
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search">
            <span>Tìm mã đơn:</span>
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Nhập để tìm..."
            />
          </div>

          <button className="btn-outline" type="button" onClick={fetchOrders} disabled={loading}>
            {loading ? "Đang tải..." : "Tải lại"}
          </button>
        </div>

        {error && <div className="admin-error">{error}</div>}

        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Thời gian</th>
              <th>Khách hàng</th>
              <th>Chi nhánh</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: "right" }}>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td>{o.order_code}</td>
                <td>{fmtTime(o.created_at)}</td>
                <td>{o.customer_name || "-"}</td>
                <td>{o.branch?.name || `#${o.branch_id}`}</td>
                <td>{formatMoney(o.grand_total)}</td>
                <td>{o.order_status}</td>
                <td style={{ textAlign: "right" }}>
                  <button className="btn-ghost" type="button" onClick={() => openDetail(o.id)}>
                    Chi tiết
                  </button>
                  <button
                    className="btn-ghost"
                    type="button"
                    onClick={async () => {
                      await openDetail(o.id);
                      // sau khi load xong, user bấm in trong modal (an toàn hơn),
                      // nếu muốn auto in ngay: setTimeout(handlePrint, 350);
                    }}
                    style={{ marginLeft: 8 }}
                  >
                    In hóa đơn
                  </button>
                </td>
              </tr>
            ))}

            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 16, textAlign: "center", opacity: 0.7 }}>
                  Không có đơn hàng.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="admin-pager">
          <button
            className="btn-outline"
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Trước
          </button>

          <span style={{ opacity: 0.8 }}>
            Trang <b>{page}</b> / {meta.last_page || 1}
          </span>

          <button
            className="btn-outline"
            type="button"
            disabled={page >= (meta.last_page || 1) || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Sau →
          </button>
        </div>
      </div>

      <OrderDetailModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        order={selected}
        onPrint={handlePrint}
      />

      {/* nếu đang load detail */}
      {detailOpen && detailLoading && (
        <div className="admin-toast">Đang tải chi tiết đơn...</div>
      )}
    </AdminLayout>
  );
};

export default AdminOrdersPage;
