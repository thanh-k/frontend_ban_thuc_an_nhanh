import React from "react";

import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";

const StaffDashboardPage = () => {
  return (
    <O_S_BLayout
      title="Màn hình nhân viên"
    >
      <div className="admin-grid-3">
        <div className="admin-card">
          <div className="admin-card-label">Món đang phục vụ</div>
          <div className="admin-card-value">24 món</div>
          <div className="admin-card-sub">3 món đang tạm hết</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Đơn tại quầy</div>
          <div className="admin-card-value">5 đơn mở</div>
          <div className="admin-card-sub">
            Nhấn vào &quot;Đặt món giúp khách&quot; để tạo mới.
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Đặt bàn hôm nay</div>
          <div className="admin-card-value">12 phiếu</div>
          <div className="admin-card-sub">
            Xem chi tiết trong &quot;Phiếu đặt bàn sắp tới&quot;.
          </div>
        </div>
      </div>

      <div className="admin-grid-2" style={{ marginTop: 24 }}>
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Thao tác thường dùng</h2>
          </div>
          <ul className="admin-list">
            <li>Đánh dấu một món &quot;Tạm thời hết&quot; khi bếp báo hết nguyên liệu.</li>
            <li>Đặt món giúp khách tại quầy (menu giống giao diện khách).</li>
            <li>Kiểm tra nhanh các phiếu đặt bàn đã được quản lý duyệt.</li>
          </ul>
        </div>

        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Gợi ý quy trình</h2>
          </div>
          <ol className="admin-list">
            <li>Nhận yêu cầu từ khách tại quầy hoặc qua điện thoại.</li>
            <li>Mở màn hình &quot;Đặt món giúp khách&quot; để chọn món và xác nhận.</li>
            <li>Nếu món hết: đánh dấu &quot;Tạm thời hết&quot; trong mục tương ứng.</li>
            <li>Trước mỗi ca: xem &quot;Phiếu đặt bàn sắp tới&quot; để chuẩn bị bàn ghế.</li>
          </ol>
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default StaffDashboardPage;
