
import React from "react";
import { Link } from "react-router-dom";

const BlogCard = ({ post, asHome = false }) => {
  const HeadingTag = asHome ? "h3" : "h2";

  return (
    <article className="blog-card">
      <div className="blog-thumb"></div>
      <div className="blog-card-body">
        <span className="blog-meta">
          {post.date} · {post.readingTime}
        </span>
        <HeadingTag>
          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
        </HeadingTag>
        <p>{post.summary}</p>
        <Link to={`/blog/${post.slug}`} className="blog-readmore">
          Đọc tiếp →
        </Link>
      </div>
    </article>
  );
};

export default BlogCard;
