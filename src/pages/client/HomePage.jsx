// src/pages/client/HomePage.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import SectionTitle from "../../components/client/common/SectionTitle";
import ProductCard from "../../components/client/menu/ProductCard";
import { apiClient } from "../../api/client";
import { useCart } from "../../components/client/context/CartContext";

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

// Chuẩn hoá lấy giá combo (ưu tiên discount nếu có)
const getComboPrices = (combo) => {
  const total = Number(combo?.total_price ?? combo?.price ?? 0);
  const discount = Number(combo?.discount_price ?? 0);

  if (discount > 0 && (total <= 0 || discount < total)) {
    return { price: discount, oldPrice: total > 0 ? total : 0 };
  }

  return { price: total > 0 ? total : 0, oldPrice: 0 };
};

// Chuẩn hoá items của combo (BE thường trả {product_name, qty})
const normalizeComboItems = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((it) => {
      const qty = Number(it?.qty ?? it?.quantity ?? 0);
      const name = it?.product_name || it?.name || it?.title || "Món";
      return { qty, name };
    })
    .filter((x) => x.name);
};

const HomePage = () => {
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [featuredCombo, setFeaturedCombo] = React.useState(null);
  const [featuredProducts, setFeaturedProducts] = React.useState([]);

  React.useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // ✅ Combo nổi bật (index thường không có items => gọi show)
        const comboRes = await apiClient.get("/combos", { params: { featured: 1 } });
        const comboList = comboRes.data?.data || comboRes.data || [];
        const combos = Array.isArray(comboList) ? comboList : [];

        if (combos.length) {
          const pick = combos[Math.floor(Math.random() * combos.length)];

          try {
            const detailRes = await apiClient.get(`/combos/${pick.id}`);
            const comboDetail = detailRes.data?.data || detailRes.data || pick;
            setFeaturedCombo(comboDetail);
          } catch (err) {
            console.warn("Fetch combo detail failed, fallback to pick", err);
            setFeaturedCombo(pick);
          }
        } else {
          setFeaturedCombo(null);
        }

        // ✅ Món nổi bật hôm nay (4 món)
        const prodRes = await apiClient.get("/products", {
          params: { featured: 1, limit: 4 },
        });
        const prodList = prodRes.data?.data || prodRes.data || [];
        const products = Array.isArray(prodList) ? prodList : [];
        setFeaturedProducts(products.slice(0, 4));
      } catch (e) {
        console.error("Fetch homepage data failed", e);
        setFeaturedCombo(null);
        setFeaturedProducts([]);
      }
    };

    fetchHomeData();
  }, []);

  const comboTitle = featuredCombo?.name || featuredCombo?.title || "COMBO HOT";
  const comboImg =
    featuredCombo?.thumb ||
    featuredCombo?.image ||
    "https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg";

  const { price: comboPrice, oldPrice: comboOldPrice } = getComboPrices(featuredCombo);

  const comboItems = normalizeComboItems(featuredCombo?.items);

  const handleOrderComboNow = () => {
    if (!featuredCombo) return;

    const comboId = featuredCombo.id;
    const comboName = featuredCombo.name || featuredCombo.title || "Combo";
    const { price } = getComboPrices(featuredCombo);
    const finalPrice = Number(price || 0);

    addItem({
      id: `combo-${comboId}`, // ✅ fix template string
      raw_id: comboId,
      type: "combo",
      name: comboName,
      price: finalPrice,
      unitPrice: finalPrice,
      tag: "Combo",
      size: "M",
      quantity: 1,
      options: {
        iceLevel: "normal",
        extraCheese: false,
        extraSpicy: false,
      },
      meta: featuredCombo,
    });

    navigate("");
  };

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="container hero-inner">
          <div className="hero-content">
            <p className="hero-badge hero-badge-theme">Nhà hàng 5★ phong cách quốc tế</p>

            <h1>
              Thưởng thức <span>Fast Food</span> ngon mỗi ngày
            </h1>
            <p className="hero-subtitle">
              Combo burger, gà rán, pizza, mì Ý và đồ uống được thiết kế cho gia đình,
              nhóm bạn và dân văn phòng bận rộn.
            </p>

            <div className="hero-actions">
              <Link to="/thuc-don" className="btn-primary">
                Xem thực đơn
              </Link>
              <Link to="/dat-ban" className="btn-outline">
                Đặt bàn ngay
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <strong>50+</strong>
                <span>Món ăn đặc sắc</span>
              </div>
              <div>
                <strong>10+</strong>
                <span>Combo siêu tiết kiệm</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>Đặt món online</span>
              </div>
            </div>
          </div>

          {/* Card combo bên phải */}
          <div className="hero-card hero-card-theme">
            <div className="hero-card-tag hero-card-tag-theme">COMBO HOT</div>

            <div className="hero-card-media">
              <img src={comboImg} alt={comboTitle} />
            </div>

            <h3>{comboTitle}</h3>

            {comboItems.length ? (
              <ul>
                {comboItems.slice(0, 6).map((it, idx) => (
                  <li key={idx}>
                    {it.qty ? `${it.qty} ` : ""}
                    {it.name}
                  </li>
                ))}
              </ul>
            ) : (
              <ul>
                <li>2 Burger bò phô mai</li>
                <li>8 Miếng gà rán giòn</li>
                <li>1 Pizza phô mai cỡ lớn</li>
                <li>4 Nước ngọt bất kỳ</li>
              </ul>
            )}

            <div className="hero-card-footer">
              <div>
                <span className="price-current">{formatMoney(comboPrice || 0)}</span>
                {!!comboOldPrice && (
                  <span className="price-old">{formatMoney(comboOldPrice)}</span>
                )}
              </div>

              <button type="button" className="btn-primary btn-full" onClick={handleOrderComboNow}>
                Đặt ngay
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container features-grid">
          <div className="feature-item">
            <div className="feature-media feature-media-space" />
            <div className="feature-body">
              <h3>Không gian sang trọng</h3>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-media feature-media-fresh" />
            <div className="feature-body">
              <h3>Nguyên liệu tươi</h3>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-media feature-media-service" />
            <div className="feature-body">
              <h3>Phục vụ chuyên nghiệp</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Món nổi bật – 4 món (✅ viewOnly => không có nút thêm giỏ) */}
      <section className="home-menu-highlight">
        <div className="container">
          <SectionTitle
            title="Món nổi bật hôm nay"
            subtitle="Những món được khách hàng yêu thích nhất tại nhà hàng."
          />

          <div className="menu-grid">
            {featuredProducts.length ? (
              featuredProducts.map((p) => (
                <ProductCard key={p.id} item={p} layout="horizontal" viewOnly />
              ))
            ) : (
              <>
                <ProductCard title="Burger Bò Phô Mai" desc="..." price="79.000đ" tag="Burger" thumb="burger" viewOnly />
                <ProductCard title="Gà Rán Giòn 3 Miếng" desc="..." price="89.000đ" tag="Gà rán" thumb="chicken" viewOnly />
                <ProductCard title="Pizza Phô Mai Cỡ Nhỏ" desc="..." price="129.000đ" tag="Pizza" thumb="pizza" viewOnly />
                <ProductCard title="Trà Chanh" desc="..." price="25.000đ" tag="Thức uống" thumb="https://images.pexels.com/photos/1148215/pexels-photo-1148215.jpeg" viewOnly />
              </>
            )}
          </div>

          <div className="section-center-cta">
            <Link to="/" className="btn-outline">
              Xem toàn bộ thực đơn
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="home-about">
        <div className="container home-about-inner">
          <div className="home-about-text">
            <h2>
              <span className="home-about-icon">🍔</span> Về Fast Food Restaurant
            </h2>
            <p>
              Nhà hàng fast food theo chuẩn 5 sao, phù hợp cho gia đình, nhóm bạn
              và khách doanh nghiệp.
            </p>
            <ul className="home-about-list">
              <li>⭐ 50+ món ăn và combo được chọn lọc.</li>
              <li>🏠 Không gian ấm cúng, phù hợp họp mặt & sinh nhật.</li>
              <li>🧑‍🍳 Quy trình bếp chuẩn, đảm bảo an toàn thực phẩm.</li>
            </ul>
            <div className="home-about-actions">
              <Link to="/gioi-thieu" className="btn-outline">
                Xem chi tiết giới thiệu
              </Link>
              <Link to="/dat-ban" className="btn-primary">
                Đặt bàn cho tối nay
              </Link>
            </div>
          </div>

          <div className="home-about-card home-open-card">
            <h3 className="home-open-title">
              <span className="home-about-icon">⏰</span> Giờ mở cửa
            </h3>
            <p className="home-open-line">Thứ 2 – Chủ nhật: 10:00 – 22:00</p>

            <h3 className="home-open-title">
              <span className="home-about-icon">🎁</span> Ưu đãi tháng này
            </h3>
            <p className="home-open-line">Giảm 20% cho combo gia đình từ 4 người (dùng tại chỗ).</p>
          </div>
        </div>
      </section>

      {/* ✅ BỎ HẲN BLOG SECTION */}

      {/* CTA */}
      <section className="home-booking-cta">
        <div className="container home-booking-inner">
          <div>
            <h2>Đặt bàn hoặc đặt món mang về</h2>
            <p>
              Gọi ngay cho chúng tôi hoặc đặt bàn trực tuyến chỉ với vài bước.
              Đội ngũ Fast Food Restaurant luôn sẵn sàng phục vụ.
            </p>
          </div>
          <div className="home-booking-actions">
            <a className="btn-primary" href="tel:0123456789">
              Gọi trực tiếp: 0123 456 789
            </a>
            <Link to="/dat-ban" className="btn-outline">
              Đặt bàn trực tuyến
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
