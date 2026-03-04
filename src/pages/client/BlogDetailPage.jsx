
import React from "react";
import { useParams, Link } from "react-router-dom";
import PageHeader from "../../components/client/common/PageHeader";
import { BLOG_POSTS } from "../../data/blogPosts";

const BlogDetailPage = () => {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <section className="page page-blog">
        <div className="container">
          <PageHeader
            title="Bài viết không tồn tại"
            subtitle="Rất tiếc, bài viết bạn tìm không tồn tại hoặc đã bị xoá."
          />
          <Link to="/blog" className="btn-outline">
            ← Quay lại danh sách blog
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page page-blog-detail">
      <div className="container">
        <PageHeader
          title={post.title}
          subtitle={`${post.date} · ${post.category} · ${post.readingTime}`}
        />

        <div className="blog-detail-layout">
          <article className="blog-detail-main">
            <div className="blog-detail-hero"></div>
            {post.content.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </article>
          <aside className="blog-detail-side">
            <div className="blog-side-card">
              <h3>Bài viết khác</h3>
              <ul>
                {BLOG_POSTS.filter((p) => p.slug !== post.slug).map((p) => (
                  <li key={p.slug}>
                    <Link to={`/blog/${p.slug}`}>{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="blog-side-card">
              <h3>Đặt bàn ngay</h3>
              <p>Đặt bàn để trải nghiệm các món ăn trong bài viết này.</p>
              <Link to="/dat-ban" className="btn-primary btn-full">
                Đặt bàn
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default BlogDetailPage;
