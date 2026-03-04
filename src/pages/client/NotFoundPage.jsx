
import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/client/common/PageHeader";

const NotFoundPage = () => {
  return (
    <section className="page page-not-found">
      <div className="container">
        <PageHeader
          title="Không tìm thấy trang"
          subtitle="Đường dẫn bạn truy cập không tồn tại."
        />
        <Link to="/" className="btn-outline">
          ← Về trang chủ
        </Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
