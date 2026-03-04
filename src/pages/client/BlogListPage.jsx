
import React from "react";
import PageHeader from "../../components/client/common/PageHeader";
import BlogCard from "../../components/client/blog/BlogCard";
import { BLOG_POSTS } from "../../data/blogPosts";

const BlogListPage = () => {
  return (
    <section className="page page-blog">
      <div className="container">
        <PageHeader
          title="Blog & Tin tức"
          subtitle="Cập nhật tin mới, mẹo chọn món và combo tiết kiệm tại Fast Food Restaurant."
        />

        <div className="blog-grid">
          {BLOG_POSTS.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogListPage;
