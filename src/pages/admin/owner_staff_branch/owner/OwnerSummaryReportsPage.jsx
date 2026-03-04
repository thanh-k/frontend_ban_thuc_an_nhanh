
import React from "react";

import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";

const OwnerSummaryReportsPage = () => {
  return (
    <O_S_BLayout
      title="Báo cáo tổng hợp"
    >
      <div className="admin-card" style={{ marginBottom: 12 }}>
        <div className="admin-card-label">Tổng doanh thu tháng này</div>
        <div className="admin-card-value">136.200.000 đ</div>
        <div className="admin-card-sub">
          So với tháng trước:{" "}
          <span className="admin-badge success">+8.5%</span>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-label" style={{ marginBottom: 8 }}>
          Doanh thu &amp; đánh giá theo chi nhánh
        </div>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Chi nhánh</th>
              <th style={{ textAlign: "right" }}>Doanh thu</th>
              <th style={{ textAlign: "right" }}>Đánh giá TB</th>
              <th style={{ textAlign: "right" }}>Số lượt đánh giá</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Quận 1</td>
              <td style={{ textAlign: "right" }}>55.000.000 đ</td>
              <td style={{ textAlign: "right" }}>4.7</td>
              <td style={{ textAlign: "right" }}>520</td>
            </tr>
            <tr>
              <td>Quận 3</td>
              <td style={{ textAlign: "right" }}>42.300.000 đ</td>
              <td style={{ textAlign: "right" }}>4.5</td>
              <td style={{ textAlign: "right" }}>410</td>
            </tr>
            <tr>
              <td>Thủ Đức</td>
              <td style={{ textAlign: "right" }}>38.900.000 đ</td>
              <td style={{ textAlign: "right" }}>4.4</td>
              <td style={{ textAlign: "right" }}>315</td>
            </tr>
          </tbody>
        </table>
      </div>
    </O_S_BLayout>
  );
};

export default OwnerSummaryReportsPage;
