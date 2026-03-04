// src/pages/admin/AdminDashboardPage.jsx
import React from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";

const BEST_SELLERS = [
  {
    id: 1,
    name: "Burger Bò Phô Mai",
    detail: "520 đơn – tháng này",
    branch: "Bán chạy ở Quận 1, Thủ Đức",
    thumbClass: "thumb-burger",
  },
  {
    id: 2,
    name: "Gà Rán Giòn 3 Miếng",
    detail: "430 đơn – tháng này",
    branch: "Mạnh ở Quận 7",
    thumbClass: "thumb-chicken",
  },
  {
    id: 3,
    name: "Khoai Tây Chiên",
    detail: "380 đơn – tháng này",
    branch: "Món phụ bán kèm nhiều nhất",
    thumbClass: "thumb-fries",
  },
];

const AdminDashboardPage = () => {
  return (
    <O_S_BLayout
      title="Bảng điều khiển"
    >
      {/* HÀNG KPI: 3 card trong 1 grid */}
      <div className="admin-grid-3 admin-dashboard-kpis">
        {/* Doanh thu hôm nay */}
        <div className="admin-card">
          <div className="admin-card-label">Doanh thu hôm nay</div>
          <div className="admin-card-value">12.500.000 đ</div>
          <div className="admin-card-sub">+12% so với hôm qua</div>
        </div>

        {/* Số chi nhánh hoạt động */}
        <div className="admin-card">
          <div className="admin-card-label">Số chi nhánh hoạt động</div>
          <div className="admin-card-value">3</div>
          <div className="admin-card-sub">Tất cả đang mở cửa</div>
        </div>

        {/* Đánh giá trung bình */}
        <div className="admin-card">
          <div className="admin-card-label">Đánh giá trung bình</div>
          <div className="admin-card-value">4.6 / 5 ★</div>
          <div className="admin-card-sub">1.245 lượt đánh giá gần đây</div>
        </div>
      </div>


      {/* HÀNG 2: Bảng doanh thu theo chi nhánh */}
      <div className="admin-card" style={{ marginTop: 8 }}>
        <div className="admin-card-title-row">
          <h2>Doanh thu theo chi nhánh (tháng này)</h2>
          <div className="admin-main-tools">
            <button className="btn-ghost btn-xs">Tháng này</button>
          </div>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Chi nhánh</th>
              <th>Doanh thu</th>
              <th>Đánh giá TB</th>
              <th>Số đơn</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Quận 1</td>
              <td>55.000.000 đ</td>
              <td>4.7</td>
              <td>520</td>
            </tr>
            <tr>
              <td>Quận 3</td>
              <td>42.300.000 đ</td>
              <td>4.5</td>
              <td>430</td>
            </tr>
            <tr>
              <td>Thủ Đức</td>
              <td>38.900.000 đ</td>
              <td>4.4</td>
              <td>380</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* HÀNG 3: 2 card – Đặt bàn hôm nay + Món bán chạy (có hình) */}
      <div className="admin-grid-2 admin-dashboard-row" style={{ marginTop: 18 }}>
        {/* Đặt bàn hôm nay */}
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Đặt bàn hôm nay</h2>
          </div>
          <p className="admin-card-sub">
            Tổng số phiếu đặt bàn trong ngày hôm nay.
          </p>
          <div className="dashboard-booking-highlight">
            <div className="dashboard-booking-number">32</div>
            <div className="dashboard-booking-text">phiếu đặt bàn</div>
          </div>
          <p className="admin-card-sub">
            <strong>20</strong> Confirmed · <strong>12</strong> Pending
          </p>
        </div>

        {/* Món bán chạy – thêm hình ảnh minh họa */}
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Món bán chạy</h2>
          </div>
          <p className="admin-card-sub">
            Top các món được gọi nhiều nhất trong tháng này.
          </p>

          <ul className="top-seller-list">
            {BEST_SELLERS.map((item) => (
              <li key={item.id} className="top-seller-item">
                <div className={`top-seller-thumb ${item.thumbClass}`} />
                <div className="top-seller-info">
                  <div className="top-seller-name">{item.name}</div>
                  <div className="top-seller-detail">{item.detail}</div>
                  <div className="top-seller-branch">{item.branch}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default AdminDashboardPage;
