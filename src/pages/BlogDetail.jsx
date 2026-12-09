import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Phone, User } from 'lucide-react';
import PageWrapper from '../components/PageWrapper';
import SEO from '../components/SEO';
import { COMPANY, GUIDES } from '../config/company';
import { fetchBlogBySlugFromApi, fetchBlogsFromApi } from '../utils/api';
import { getOptimizedImageUrl } from '../utils/cloudinary';

const DEFAULT_BLOG_IMAGE =
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1200';

function renderVideoEmbed(videoUrl, title) {
  if (!videoUrl) return null;
  const ytMatch = videoUrl.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return (
      <div className="aspect-video w-full rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`}
          title={title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div className="w-full rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-black">
      <video
        src={videoUrl}
        controls
        playsInline
        preload="metadata"
        className="w-full max-h-[460px] object-contain"
      />
    </div>
  );
}

export default function BlogDetail() {
  const { blogSlug } = useParams();
  const staticMatch = GUIDES.find((g) => g.slug === blogSlug) || null;

  const [post, setPost] = useState(() => staticMatch);
  const [relatedPosts, setRelatedPosts] = useState(() =>
    GUIDES.filter((g) => g.slug !== blogSlug).slice(0, 2)
  );
  const [loading, setLoading] = useState(!staticMatch);

  useEffect(() => {
    let active = true;

    fetchBlogBySlugFromApi(blogSlug).then((remote) => {
      if (!active) return;
      if (remote) {
        setPost(remote);
      } else if (!staticMatch) {
        setPost(GUIDES[0]);
      }
      setLoading(false);
    });

    fetchBlogsFromApi().then((list) => {
      if (!active || list.length === 0) return;
      const merged = [...list, ...GUIDES];
      const unique = [];
      const seen = new Set([blogSlug]);
      for (const item of merged) {
        if (item?.slug && !seen.has(item.slug)) {
          seen.add(item.slug);
          unique.push(item);
        }
      }
      setRelatedPosts(unique.slice(0, 2));
    });

    return () => {
      active = false;
    };
  }, [blogSlug, staticMatch]);

  const currentPost = post || GUIDES[0];
  const coverImage = currentPost.coverImage || DEFAULT_BLOG_IMAGE;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: currentPost.title,
    description: currentPost.excerpt,
    image: coverImage,
    author: {
      '@type': 'Organization',
      name: currentPost.author || COMPANY.name,
    },
    publisher: {
      '@type': 'Organization',
      name: COMPANY.name,
      url: COMPANY.url,
    },
    datePublished: currentPost.date,
  };

  return (
    <PageWrapper>
      <SEO
        title={currentPost.metaTitle || currentPost.title}
        description={currentPost.metaDesc || currentPost.excerpt}
        canonical={`/blog/${currentPost.slug}`}
        image={coverImage}
        schema={articleSchema}
      />

      <section className="relative bg-primary text-white py-20 md:py-24 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 pointer-events-none"
          style={{ backgroundImage: `url('${getOptimizedImageUrl(coverImage, 1200)}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/95 to-transparent" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-4">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Blog</span>
          </Link>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            {loading ? 'Loading Article...' : currentPost.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-300 pt-2">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-accent" /> {currentPost.author}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-accent" /> {currentPost.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-accent" /> {currentPost.readTime}
            </span>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="rounded-xl overflow-hidden shadow-lg border border-gray-100">
            <img
              src={getOptimizedImageUrl(coverImage, 1200)}
              alt={currentPost.title}
              className="w-full h-[260px] sm:h-[380px] object-cover"
            />
          </div>

          {currentPost.videoUrl && renderVideoEmbed(currentPost.videoUrl, currentPost.title)}

          <div className="space-y-5 text-neutral-muted text-base leading-relaxed">
            {(Array.isArray(currentPost.content) ? currentPost.content : [currentPost.content]).map(
              (paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              )
            )}
          </div>

          <div className="bg-neutral-light border-l-4 border-accent p-6 sm:p-8 rounded-r-lg space-y-4 my-10">
            <h3 className="text-xl sm:text-2xl font-black text-primary">
              Planning a Building Project in Kandy?
            </h3>
            <p className="text-neutral-muted text-sm leading-relaxed">
              Quora Builders offers site inspections, 3D architectural drawings, and fixed-BOQ estimates across Kandy District.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/contact"
                className="bg-primary hover:bg-primary-light text-white font-bold px-6 py-3 rounded text-sm transition-colors"
              >
                Get Free BOQ Quote
              </Link>
              <a
                href={`tel:${COMPANY.phoneRaw}`}
                className="border border-gray-300 hover:border-primary text-primary font-bold px-6 py-3 rounded text-sm transition-colors flex items-center gap-2"
              >
                <Phone className="h-4 w-4 text-accent" />
                <span>Call {COMPANY.phone}</span>
              </a>
            </div>
          </div>

          {relatedPosts.length > 0 && (
            <div className="border-t border-gray-200 pt-10 space-y-6">
              <h3 className="text-2xl font-bold text-primary">More Articles</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedPosts.map((g) => (
                  <div
                    key={g.slug}
                    className="border border-gray-200 rounded-lg p-6 bg-neutral-light hover:bg-white transition-all space-y-2"
                  >
                    <span className="text-accent text-xs font-bold uppercase">{g.readTime}</span>
                    <h4 className="font-bold text-primary text-base">{g.title}</h4>
                    <p className="text-neutral-muted text-xs line-clamp-2">{g.excerpt}</p>
                    <Link
                      to={`/blog/${g.slug}`}
                      className="inline-flex items-center text-primary font-bold text-xs hover:text-accent group pt-2"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-1 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </PageWrapper>
  );
}
