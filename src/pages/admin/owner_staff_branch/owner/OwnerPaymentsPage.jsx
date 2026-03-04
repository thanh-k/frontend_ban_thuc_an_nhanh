
import React from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";

const OwnerPaymentsPage = () => {
  return (
    <O_S_BLayout
      title="Cổng thanh toán"
    >
      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Cổng thanh toán</th>
              <th>Trạng thái</th>
              <th>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Momo</td>
              <td>
                <span className="admin-badge success">Đã kích hoạt</span>
              </td>
              <td>Tỷ lệ sử dụng cao, phí giao dịch chuẩn.</td>
            </tr>
            <tr>
              <td>ZaloPay</td>
              <td>
                <span className="admin-badge success">Đã kích hoạt</span>
              </td>
              <td>Khách trẻ dùng nhiều.</td>
            </tr>
            <tr>
              <td>Thẻ tín dụng</td>
              <td>
                <span className="admin-badge warning">Đang cấu hình</span>
              </td>
              <td>Cần hoàn tất hợp đồng với ngân hàng.</td>
            </tr>
            <tr>
              <td>Tiền mặt</td>
              <td>
                <span className="admin-badge neutral">Mặc định</span>
              </td>
              <td>Luôn hỗ trợ.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </O_S_BLayout>
  );
};

export default OwnerPaymentsPage;
