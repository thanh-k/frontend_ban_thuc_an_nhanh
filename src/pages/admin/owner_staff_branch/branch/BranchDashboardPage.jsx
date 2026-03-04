import React from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";

const BranchDashboardPage = () => {
  return (
    <O_S_BLayout
      title="Bảng điều khiển chi nhánh"
    >
      <div className="admin-grid-3">
        <div className="admin-card">
          <div className="admin-card-label">Doanh thu hôm nay</div>
          <div className="admin-card-value">4.250.000 đ</div>
          <div className="admin-card-sub">+8% so với hôm qua</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Đánh giá trung bình</div>
          <div className="admin-card-value">4.6 / 5★</div>
          <div className="admin-card-sub">32 đánh giá trong 7 ngày gần nhất</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Đặt bàn hôm nay</div>
          <div className="admin-card-value">14 phiếu</div>
          <div className="admin-card-sub">10 đã xác nhận • 4 đang chờ duyệt</div>
        </div>
      </div>

      <div className="admin-grid-2" style={{ marginTop: 24 }}>
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Trạng thái thực đơn</h2>
            <span className="admin-badge neutral">Demo</span>
          </div>
          <p className="admin-card-sub">
            Tóm tắt số lượng món đang bán, tạm ngừng và tạm thời hết tại chi nhánh.
          </p>
          <ul className="admin-list">
            <li>20 món đang bán</li>
            <li>3 món tạm ngừng bán</li>
            <li>2 món tạm thời hết</li>
          </ul>
        </div>

        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Đặt bàn sắp tới</h2>
          </div>
          <p className="admin-card-sub">
            Các phiếu đặt bàn đã được duyệt gần nhất – để quản lý chủ động chuẩn bị.
          </p>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Bàn</th>
                <th>Khách</th>
                <th>Số người</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Tối nay, 19:00</td>
                <td>Bàn 3</td>
                <td>Nguyễn An</td>
                <td>4</td>
              </tr>
              <tr>
                <td>Tối nay, 20:30</td>
                <td>Bàn 8</td>
                <td>Trần Bình</td>
                <td>2</td>
              </tr>
              <tr>
                <td>Ngày mai, 18:30</td>
                <td>Bàn 5</td>
                <td>Lê Chi</td>
                <td>6</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default BranchDashboardPage;
