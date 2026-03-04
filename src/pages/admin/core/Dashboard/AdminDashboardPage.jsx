// src/pages/admin/core/Dashboard/AdminDashboardPage.jsx
import React from "react";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const AdminDashboardPage = () => {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await apiClient.get("/admin/dashboard");
        setData(res.data);
      } catch (e) {
        console.error(e);
        setError("Không tải được dữ liệu dashboard.");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // ✅ destructure an toàn NGAY TỪ ĐẦU (để Hook không bị “conditional”)
  const safe = data || {};
  const today = safe.today || { orders: 0, revenue_paid: 0, reservations: 0 };
  const weekly_revenue = safe.weekly_revenue || { labels: [], paid: [], pending: [] };
  const latest_orders = safe.latest_orders || [];
  const latest_reservations = safe.latest_reservations || [];

  // ✅ Hook phải đặt trước return sớm
  const maxWeekly = React.useMemo(() => {
    const paid = Array.isArray(weekly_revenue?.paid) ? weekly_revenue.paid : [];
    const pending = Array.isArray(weekly_revenue?.pending) ? weekly_revenue.pending : [];
    const all = [...paid, ...pending].map((x) => Number(x || 0));
    return Math.max(...all, 1);
  }, [weekly_revenue]);

  if (loading) {
    return (
      <AdminLayout title="Tổng quan hệ thống">
        <div className="admin-card">Đang tải dữ liệu...</div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Tổng quan hệ thống">
        <div className="admin-card" style={{ color: "crimson" }}>
          {error}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Tổng quan hệ thống">
      {/* KPI */}
      <section className="admin-card-grid">
        <KPI title="Đơn hôm nay" value={today.orders} />
        <KPI
          title="Doanh thu hôm nay (đã thu)"
          value={`${Number(today.revenue_paid || 0).toLocaleString()} đ`}
        />
        <KPI title="Đặt bàn hôm nay" value={today.reservations} />
      </section>

      {/* Chart 7 ngày: Paid vs Pending */}
      <section className="admin-card">
        <h3>Doanh thu 7 ngày (PAID vs PENDING)</h3>

        {!weekly_revenue?.labels || weekly_revenue.labels.length === 0 ? (
          <p>Chưa có dữ liệu.</p>
        ) : (
          <>
            <div className="admin-chart-2bars">
              {weekly_revenue.labels.map((lb, idx) => {
                const paid = Number(weekly_revenue?.paid?.[idx] || 0);
                const pending = Number(weekly_revenue?.pending?.[idx] || 0);

                const paidH = (paid / maxWeekly) * 100;
                const pendingH = (pending / maxWeekly) * 100;

                return (
                  <div key={`${lb}-${idx}`} className="admin-chart-col">
                    <div className="admin-chart-bars2">
                      <div
                        className="bar pending"
                        style={{ height: `${pendingH}%` }}
                        title={`Pending: ${pending.toLocaleString()} đ`}
                      />
                      <div
                        className="bar paid"
                        style={{ height: `${paidH}%` }}
                        title={`Paid: ${paid.toLocaleString()} đ`}
                      />
                    </div>

                    <div className="admin-chart-label">{lb}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 8, display: "flex", gap: 12, opacity: 0.85 }}>
              <span>
                <b>Paid</b>: doanh thu đã thu
              </span>
              <span>
                <b>Pending</b>: đơn chưa thu
              </span>
              <span style={{ marginLeft: "auto" }}>
                Max tuần: <b>{Number(maxWeekly).toLocaleString()} đ</b>
              </span>
            </div>
          </>
        )}
      </section>

      {/* Đơn mới */}
      <section className="admin-card">
        <h3>Đơn hàng mới</h3>

        {latest_orders.length === 0 ? (
          <p>Chưa có đơn hàng.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {latest_orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.order_code || o.code || `#${o.id}`}</td>
                  <td>{Number(o.grand_total || o.total_amount || 0).toLocaleString()} đ</td>
                  <td>{o.payment_status || o.order_status || o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Đặt bàn mới */}
      <section className="admin-card">
        <h3>Đặt bàn mới</h3>

        {latest_reservations.length === 0 ? (
          <p>Chưa có đặt bàn.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Khách</th>
                <th>Thời gian</th>
                <th>Chi nhánh</th>
              </tr>
            </thead>
            <tbody>
              {latest_reservations.map((r) => (
                <tr key={r.id}>
                  <td>{r.customer_name}</td>
                  <td>
                    {r.reserve_date} {String(r.reserve_time || "").slice(0, 5)}
                  </td>
                  <td>{r.branch?.name || `CN #${r.branch_id}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </AdminLayout>
  );
};

const KPI = ({ title, value }) => (
  <article className="admin-card kpi-card">
    <h4>{title}</h4>
    <p className="admin-metric">{value}</p>
  </article>
);

export default AdminDashboardPage;
