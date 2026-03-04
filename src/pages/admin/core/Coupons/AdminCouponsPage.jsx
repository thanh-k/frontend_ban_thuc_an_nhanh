import React from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { couponsApi } from "../../../../api/coupons";

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("vi-VN");
};

const statusLabel = (c) => {
  if (!c.is_active) return { text: "Đang tắt", cls: "admin-status-pill-muted" };

  const now = Date.now();
  const end = c.end_at ? new Date(c.end_at).getTime() : null;
  if (end && end < now) return { text: "Hết hạn", cls: "admin-status-pill-muted" };

  const start = c.start_at ? new Date(c.start_at).getTime() : null;
  if (start && start > now) return { text: "Chưa bắt đầu", cls: "admin-status-pill-warning" };

  // sắp hết hạn trong 3 ngày
  if (end && end - now <= 3 * 24 * 3600 * 1000)
    return { text: "Sắp hết hạn", cls: "admin-status-pill-warning" };

  return { text: "Đang áp dụng", cls: "admin-status-pill-success" };
};

const valueLabel = (c) =>
  c.discount_type === "percent"
    ? `${Number(c.discount_value || 0)}%`
    : formatMoney(c.discount_value);

const typeLabel = (c) =>
  c.discount_type === "percent" ? "Phần trăm" : "Số tiền";

const AdminCouponsPage = () => {
  const navigate = useNavigate();

  const [q, setQ] = React.useState("");
  const [tab, setTab] = React.useState("ALL"); // ALL|ACTIVE|EXPIRING|EXPIRED|OFF
  const [page, setPage] = React.useState(1);
  const perPage = 10;

  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState([]);
  const [meta, setMeta] = React.useState({ last_page: 1, total: 0 });

  const fetchCoupons = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await couponsApi.list({
        q,
        per_page: perPage,
        page,
      });

      // laravel paginate => data + meta
      const data = res.data?.data || [];
      setRows(Array.isArray(data) ? data : []);
      setMeta({
        last_page: res.data?.last_page || 1,
        total: res.data?.total || 0,
      });
    } catch (err) {
      console.error(err);
      setRows([]);
      setMeta({ last_page: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [q, page]);

  React.useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const filteredRows = React.useMemo(() => {
    if (tab === "ALL") return rows;

    const now = Date.now();
    return rows.filter((c) => {
      const st = statusLabel(c).text;

      if (tab === "OFF") return !c.is_active;
      if (tab === "ACTIVE") return st === "Đang áp dụng";
      if (tab === "EXPIRING") return st === "Sắp hết hạn";
      if (tab === "EXPIRED") return st === "Hết hạn";
      return true;
    });
  }, [rows, tab]);

  const toggleActive = async (c) => {
    const next = !c.is_active;
    const ok = window.confirm(next ? `Bật mã ${c.code}?` : `Tắt mã ${c.code}?`);
    if (!ok) return;

    try {
      await couponsApi.update(c.id, { ...c, is_active: next });
      await fetchCoupons();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Không cập nhật được trạng thái.");
    }
  };

  const deleteCoupon = async (c) => {
    const ok = window.confirm(`Xoá mã ${c.code}?`);
    if (!ok) return;

    try {
      await couponsApi.remove(c.id);
      alert("Đã xoá.");
      await fetchCoupons();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Xoá thất bại.");
    }
  };

  return (
    <AdminLayout title="Quản lý mã giảm giá">
      <div className="admin-toolbar">
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            className="btn-primary"
            onClick={() => navigate("/admin/coupons/create")}
          >
            + Tạo mã giảm giá mới
          </button>

          <input
            className="admin-search"
            placeholder="Tìm theo code / tiêu đề..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            style={{ width: 320 }}
          />
        </div>

        <div className="admin-toolbar-filters">
          <button
            className={"btn-chip " + (tab === "ALL" ? "btn-chip-active" : "")}
            onClick={() => setTab("ALL")}
          >
            Tất cả
          </button>
          <button
            className={"btn-chip " + (tab === "ACTIVE" ? "btn-chip-active" : "")}
            onClick={() => setTab("ACTIVE")}
          >
            Đang áp dụng
          </button>
          <button
            className={"btn-chip " + (tab === "EXPIRING" ? "btn-chip-active" : "")}
            onClick={() => setTab("EXPIRING")}
          >
            Sắp hết hạn
          </button>
          <button
            className={"btn-chip " + (tab === "EXPIRED" ? "btn-chip-active" : "")}
            onClick={() => setTab("EXPIRED")}
          >
            Đã hết hạn
          </button>
          <button
            className={"btn-chip " + (tab === "OFF" ? "btn-chip-active" : "")}
            onClick={() => setTab("OFF")}
          >
            Đang tắt
          </button>
        </div>
      </div>

      <div className="admin-card">
        {loading ? (
          <div style={{ padding: 16 }}>Đang tải...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Mô tả</th>
                <th>Loại</th>
                <th>Giá trị</th>
                <th>Điều kiện</th>
                <th>SL</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: "right" }}>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ padding: 16, opacity: 0.7 }}>
                    Không có dữ liệu.
                  </td>
                </tr>
              ) : (
                filteredRows.map((c) => {
                  const st = statusLabel(c);
                  const cond = [];
                  if (Number(c.min_order_total || 0) > 0)
                    cond.push(`>= ${formatMoney(c.min_order_total)}`);
                  if (c.max_order_total != null)
                    cond.push(`<= ${formatMoney(c.max_order_total)}`);
                  const condText = cond.length ? cond.join(" · ") : "—";

                  const limitText =
                    Number(c.usage_limit || 0) === 0
                      ? "∞"
                      : `${c.used_count || 0}/${c.usage_limit}`;

                  return (
                    <tr key={c.id}>
                      <td>
                        <span className="admin-code-pill">{c.code}</span>
                      </td>
                      <td>{c.title || c.description || "—"}</td>
                      <td>{typeLabel(c)}</td>
                      <td>{valueLabel(c)}</td>
                      <td>{condText}</td>
                      <td>{limitText}</td>
                      <td>{fmtDate(c.start_at)}</td>
                      <td>{fmtDate(c.end_at)}</td>
                      <td>
                        <span className={"admin-status-pill " + st.cls}>
                          {st.text}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          className="btn-ghost"
                          onClick={() => navigate(`/admin/coupons/${c.id}/edit`)}
                        >
                          Sửa
                        </button>
                        <button
                          className={"btn-ghost " + (c.is_active ? "btn-ghost-danger" : "")}
                          onClick={() => toggleActive(c)}
                        >
                          {c.is_active ? "Tắt" : "Bật"}
                        </button>
                        <button
                          className="btn-ghost btn-ghost-danger"
                          onClick={() => deleteCoupon(c)}
                        >
                          Xoá
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        <div style={{ opacity: 0.75 }}>
          Tổng: <b>{meta.total}</b>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="btn-outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Trước
          </button>
          <div style={{ padding: "8px 10px", opacity: 0.8 }}>
            Trang {page}/{meta.last_page || 1}
          </div>
          <button
            className="btn-outline"
            disabled={page >= (meta.last_page || 1)}
            onClick={() => setPage((p) => p + 1)}
          >
            Sau →
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminCouponsPage;
