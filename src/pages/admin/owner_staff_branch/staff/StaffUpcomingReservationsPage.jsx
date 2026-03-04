import React, { useEffect, useState } from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../api/client";

const StaffUpcomingReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        setLoading(true);
        setError("");
        // Đổi endpoint sang /admin/reservations để dùng đúng hàm index trong AdminReservationController
        const res = await apiClient.get("/admin/reservations");
        
        // Laravel paginate trả về mảng data bên trong res.data
        const data = res.data?.data || res.data || [];
        setReservations(data);
      } catch (e) {
        setError(e?.response?.data?.message || "Không thể tải danh sách đặt bàn");
      } finally {
        setLoading(false);
      }
    };
    fetchReservations();
  }, []);

  return (
    <O_S_BLayout title="Phiếu đặt bàn sắp tới">
      {/* Container nền trắng, chữ đen */}
      <div className="admin-card" style={{ backgroundColor: '#fff', color: '#333', padding: '20px' }}>
        <div className="admin-card-header" style={{ marginBottom: '20px' }}>
           <h2 style={{ color: '#000', fontSize: '1.5rem' }}>Lịch hẹn khách hàng</h2>
        </div>

        <table className="admin-table" style={{ backgroundColor: '#fff', width: '100%' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #eee' }}>
              <th style={{ color: '#000', padding: '12px' }}>Thời gian</th>
              <th style={{ color: '#000', padding: '12px' }}>Bàn/Chi nhánh</th>
              <th style={{ color: '#000', padding: '12px' }}>Khách hàng</th>
              <th style={{ color: '#000', padding: '12px' }}>Số người</th>
              <th style={{ color: '#000', padding: '12px' }}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: '20px' }}>Đang tải dữ liệu...</td></tr>
            ) : error ? (
              <tr><td colSpan={5} style={{ textAlign: "center", color: "crimson", padding: '20px' }}>{error}</td></tr>
            ) : reservations.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: '20px' }}>Hiện chưa có lịch đặt bàn nào.</td></tr>
            ) : (
              reservations.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: 'bold' }}>{r.reserve_date}</div>
                    <div style={{ fontSize: '0.85em', color: '#666' }}>{r.reserve_time}</div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div>{r.table?.table_no ? `Bàn ${r.table.table_no}` : "Chưa xếp bàn"}</div>
                    <div style={{ fontSize: '0.85em', color: '#888' }}>{r.branch?.name}</div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: '500' }}>{r.customer_name}</div>
                    <div style={{ fontSize: '0.85em', color: '#666' }}>{r.phone}</div>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    {r.guest_count} người
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span className={`status-pill ${r.status}`} style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '0.8em',
                        textTransform: 'uppercase',
                        backgroundColor: r.status === 'confirmed' ? '#e6fffa' : '#fff7ed',
                        color: r.status === 'confirmed' ? '#047857' : '#c2410c',
                        border: '1px solid currentColor'
                    }}>
                      {r.status === 'pending' ? 'Chờ duyệt' : r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </O_S_BLayout>
  );
};

export default StaffUpcomingReservationsPage;