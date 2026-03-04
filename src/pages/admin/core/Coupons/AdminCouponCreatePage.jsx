import React from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import CouponForm from "../../../../components/admin/coupons/CouponForm";
import { couponsApi } from "../../../../api/coupons";

const AdminCouponCreatePage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = React.useState(false);

  const handleCreate = async (payload) => {
    try {
      setSubmitting(true);
      await couponsApi.create(payload);
      alert("Tạo mã giảm giá thành công.");
      navigate("/admin/coupons", { replace: true });
    } catch (err) {
      console.error(err);
      alert(
        err?.response?.data?.message ||
          "Tạo mã thất bại. Kiểm tra lại dữ liệu."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout title="Tạo mã giảm giá">
      <CouponForm
        initial={null}
        onSubmit={handleCreate}
        submitting={submitting}
        submitText="Tạo mã"
      />
    </AdminLayout>
  );
};

export default AdminCouponCreatePage;
