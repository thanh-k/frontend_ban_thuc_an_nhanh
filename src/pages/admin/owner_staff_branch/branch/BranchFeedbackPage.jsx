
import React from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";

const BranchFeedbackPage = () => {
  return (
    <O_S_BLayout
      title="Phản hồi khách hàng"
    >
      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Chi nhánh</th>
              <th>Điểm</th>
              <th>Nội dung</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nguyễn An</td>
              <td>Quận 1</td>
              <td>5★</td>
              <td>Đồ ăn ngon, phục vụ nhanh.</td>
              <td>
                <span className="admin-badge success">Đã phản hồi</span>
              </td>
            </tr>
            <tr>
              <td>Lê Bình</td>
              <td>Quận 1</td>
              <td>3★</td>
              <td>Bàn hơi chật vào cuối tuần.</td>
              <td>
                <span className="admin-badge warning">Chờ phản hồi</span>
              </td>
            </tr>
            <tr>
              <td>Trần Chi</td>
              <td>Thủ Đức</td>
              <td>4★</td>
              <td>Không gian ổn, sẽ quay lại.</td>
              <td>
                <span className="admin-badge neutral">Đã xem</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </O_S_BLayout>
  );
};

export default BranchFeedbackPage;
