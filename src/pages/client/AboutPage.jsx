import React from "react";
import PageHeader from "../../components/client/common/PageHeader";

const AboutPage = () => {
  return (
    <section className="page page-about">
      <div className="container">
        <PageHeader
          title="Giới thiệu Fast Food Restaurant"
          subtitle="Không gian sang trọng – món ngon chuẩn quốc tế – dịch vụ chuyên nghiệp."
        />

        <div className="about-layout">
          {/* LEFT CONTENT */}
          <div className="about-main">

            <img
              src="/about-side-1.jpg"
              alt="Fast Food Restaurant"
              className="about-main-img"
            />

            <h2>Tầm nhìn & Sứ mệnh</h2>
            <p>
              Trở thành chuỗi nhà hàng fast food 5★, nơi khách hàng thưởng thức đồ ăn nhanh
              nhưng vẫn giữ trọn trải nghiệm ẩm thực tinh tế.
            </p>

            <p>
              Chúng tôi mang đến dịch vụ nhanh – chuẩn xác – thân thiện, cùng thực đơn phong phú
              được cập nhật liên tục mỗi tháng.
            </p>

            <h2>Giá trị cốt lõi</h2>
            <ul className="about-values">
              <li>🍔 Chất lượng món ăn là ưu tiên số 1.</li>
              <li>🏡 Không gian đẹp, thoải mái, phù hợp check-in.</li>
              <li>🤝 Phục vụ chuyên nghiệp & lịch sự.</li>
              <li>✨ Luôn cải tiến thực đơn và trải nghiệm khách hàng.</li>
            </ul>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="about-side">

            <div className="about-side-card side-with-image">
              <img src="/about-side-1.jpg" alt="Không gian nhà hàng" className="about-side-img" />
              <h3>Thông tin nhanh</h3>
              <ul>
                <li>⭐ 50+ món ăn – 10 combo hot</li>
                <li>👥 Sức chứa 120 khách</li>
                <li>🎉 Phòng riêng cho họp nhóm & sinh nhật</li>
                <li>🅿️ Bãi đậu xe ô tô & xe máy rộng</li>
              </ul>
            </div>

            <div className="about-side-card side-with-image">
              <img src="/img/about-side-2.jpg" alt="" />
              <h3>Hợp tác / tổ chức sự kiện</h3>
              <p>
                Fast Food Restaurant nhận tổ chức sinh nhật, họp nhóm và hợp tác truyền thông.
              </p>
              <a href="/lien-he" className="btn-primary btn-full">
                Liên hệ ngay
              </a>
            </div>

          </aside>
        </div>
      </div>
    </section>
  );
};

export default AboutPage;
