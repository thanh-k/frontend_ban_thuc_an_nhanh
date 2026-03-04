
import React from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";

const BranchReportsPage = () => {
  return (
    <O_S_BLayout
      title="Báo cáo chi nhánh"
    >
      <div className="admin-grid-3">
        <div className="admin-card">
          <div className="admin-card-label">Doanh thu tháng này</div>
          <div className="admin-card-value">42.300.000 đ</div>
          <div className="admin-card-sub">
            So với tháng trước:{" "}
            <span className="admin-badge success">+5.2%</span>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Đánh giá trung bình</div>
          <div className="admin-card-value">4.5 / 5 ★</div>
          <div className="admin-card-sub">410 lượt đánh giá</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Số đặt bàn</div>
          <div className="admin-card-value">120</div>
          <div className="admin-card-sub">Trong 30 ngày gần nhất</div>
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default BranchReportsPage;
