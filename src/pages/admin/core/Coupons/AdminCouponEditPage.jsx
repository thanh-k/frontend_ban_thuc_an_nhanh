import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import CouponForm from "../../../../components/admin/coupons/CouponForm";
import { couponsApi } from "../../../../api/coupons";

const AdminCouponEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [coupon, setCoupon] = React.useState(null);

  React.useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await couponsApi.get(id);
        setCoupon(res.data?.data || null);
      } catch (err) {
        console.error(err);
        alert("Không tải được chi tiết mã giảm giá.");
        navigate("/admin/coupons", { replace: true });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleUpdate = async (payload) => {
    try {
      setSubmitting(true);
      await couponsApi.update(id, payload);
      alert("Cập nhật thành công.");
      navigate("/admin/coupons", { replace: true });
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Cập nhật thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout title="Sửa mã giảm giá">
      {loading ? (
        <div className="admin-card" style={{ padding: 18 }}>
          Đang tải...
        </div>
      ) : (
        <CouponForm
          initial={coupon}
          onSubmit={handleUpdate}
          submitting={submitting}
          submitText="Lưu thay đổi"
        />
      )}
    </AdminLayout>
  );
};

export default AdminCouponEditPage;
