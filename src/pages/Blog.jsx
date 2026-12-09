import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, User } from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import SEO from '../components/SEO';
import SectionTitle from '../components/SectionTitle';
import { GUIDES } from '../config/company';
import { fetchBlogsFromApi } from '../utils/api';
import { getOptimizedImageUrl } from '../utils/cloudinary';

const DEFAULT_BLOG_IMAGE =
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200';

export default function Blog() {
  const [remoteBlogs, setRemoteBlogs] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    let active = true;
    fetchBlogsFromApi().then((items) => {
      if (active && items.length > 0) {
        setRemoteBlogs(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Merge backend MongoDB blogs first with built-in guides fallback
  const allPosts = useMemo(() => {
    const map = new Map();
    remoteBlogs.forEach((post) => {
      if (post?.slug) {
        map.set(post.slug, {
          ...post,
          category: post.category || 'Building Construction',
          coverImage: post.coverImage || DEFAULT_BLOG_IMAGE,
          isDynamic: true,
        });
      }
    });
    GUIDES.forEach((guide) => {
      if (!map.has(guide.slug)) {
        map.set(guide.slug, {
          ...guide,
          category: 'Construction Guides',
          coverImage: DEFAULT_BLOG_IMAGE,
          isDynamic: false,
        });
      }
    });
    return Array.from(map.values());
  }, [remoteBlogs]);

  const categories = useMemo(() => {
    const unique = new Set(allPosts.map((p) => p.category || 'Building Construction'));
    return ['All', ...Array.from(unique)];
  }, [allPosts]);

  const filteredPosts =
    activeCategory === 'All'
      ? allPosts
      : allPosts.filter((p) => p.category === activeCategory);

  return (
    <PageWrapper>
      <SEO
        title="Construction Blog & Engineering Guides | Kandy, Sri Lanka"
        description="Read Quora Builders' latest building construction blogs, cost breakdowns, hillside engineering guides, and project insights in Kandy, Sri Lanka."
        canonical="/blog"
      />

      {/* Sub-Hero Header */}
      <section className="relative bg-primary text-white py-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none select-none"
          style={{ backgroundImage: `url('${DEFAULT_BLOG_IMAGE}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/95 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center md:text-left space-y-4">
          <div className="flex justify-center md:justify-start items-center space-x-2">
            <span className="w-8 h-1 bg-accent rounded" />
            <span className="text-accent uppercase tracking-widest text-xs font-bold">
              Engineering Journal
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
            Building Construction <span className="text-accent">Blog</span>
          </h1>
          <p className="text-gray-300 max-w-2xl text-sm md:text-base leading-relaxed font-medium">
            Technical guides, Kandy hillside construction updates, cost planning tips, and architectural insights from our engineering team.
          </p>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            subtitle="ARTICLES & INSIGHTS"
            title="Latest Construction Articles"
          />

          <div className="flex flex-wrap justify-center items-center gap-3 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-sm font-bold tracking-wider text-xs uppercase transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-accent text-primary shadow-md'
                    : 'bg-neutral-light border border-gray-200 text-neutral-muted hover:border-accent hover:text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <article
                key={post.slug}
                className="bg-neutral-light border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:border-accent/60 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="h-52 overflow-hidden relative bg-primary">
                    <img
                      src={getOptimizedImageUrl(post.coverImage, 800)}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 bg-primary/90 text-accent border border-accent/40 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                      {post.category}
                    </span>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-muted font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-accent" />
                        {post.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-accent" />
                        {post.readTime}
                      </span>
                    </div>

                    <h2 className="text-lg font-extrabold text-primary leading-snug group-hover:text-accent transition-colors">
                      {post.title}
                    </h2>

                    <p className="text-neutral-muted text-xs sm:text-sm leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-gray-200/70">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-muted truncate max-w-[60%]">
                    <User className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span className="truncate">{post.author}</span>
                  </span>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-primary hover:text-accent text-xs font-extrabold uppercase tracking-wider"
                  >
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
