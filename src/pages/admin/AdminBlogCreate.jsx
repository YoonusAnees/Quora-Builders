import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import SEO from '../../components/SEO';
import AdminNav from './AdminNav';
import { apiRequest, fetchBlogsFromApi, getAdminToken, getStoredAdmin } from '../../utils/api';
import { getOptimizedImageUrl, uploadToCloudinary } from '../../utils/cloudinary';

export default function AdminBlogCreate() {
  const navigate = useNavigate();
  const storedAdmin = getStoredAdmin();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Building Construction',
    excerpt: '',
    content: '',
    author: storedAdmin?.name || 'Quora Builders Engineering Team',
    readTime: '5 min read',
    date: new Date().toISOString().slice(0, 10),
  });

  const [coverImage, setCoverImage] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [existingBlogs, setExistingBlogs] = useState([]);

  const refreshBackendBlogs = async () => {
    const items = await fetchBlogsFromApi();
    setExistingBlogs(items);
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/admin/login', { replace: true });
      return undefined;
    }
    let active = true;
    fetchBlogsFromApi().then((items) => {
      if (active) setExistingBlogs(items);
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingCover(true);
    try {
      const res = await uploadToCloudinary(file);
      setCoverImage(res.url);
    } catch (err) {
      setError(err.message || 'Cover upload failed.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingVideo(true);
    try {
      const res = await uploadToCloudinary(file, { allowVideo: true });
      setVideoUrl(res.url);
    } catch (err) {
      setError(err.message || 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const data = await apiRequest('/api/blogs', {
        method: 'POST',
        body: {
          ...formData,
          coverImage: coverImage.trim() || undefined,
          videoUrl: videoUrl.trim() || '',
        },
      });

      setSuccess(`Blog post "${data.blog.title}" published! It is now live on the Blog page.`);
      setFormData({
        title: '',
        category: 'Building Construction',
        excerpt: '',
        content: '',
        author: storedAdmin?.name || 'Quora Builders Engineering Team',
        readTime: '5 min read',
        date: new Date().toISOString().slice(0, 10),
      });
      setCoverImage('');
      setVideoUrl('');
      refreshBackendBlogs();
    } catch (err) {
      setError(err.message || 'Failed to publish blog article.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBlog = async (id) => {
    if (!window.confirm('Delete this blog post from MongoDB?')) return;
    try {
      await apiRequest(`/api/blogs/${id}`, { method: 'DELETE' });
      setExistingBlogs((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete blog post.');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-light lg:pl-64">
      <SEO
        title="Insert Blog | Quora Builders Admin"
        description="Admin blog publisher."
        noIndex={true}
      />

      <AdminNav />

      <section className="py-6 sm:py-10 bg-neutral-light">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 sm:p-8 space-y-5 sm:space-y-6">
            <div>
              <h1 className="text-xl sm:text-3xl font-black text-primary">Insert New Blog Post</h1>
              <p className="text-xs sm:text-sm text-neutral-muted mt-1">
                Publish engineering guides, Kandy construction updates, and site stories directly to your public Blog page.
              </p>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Article Title *</label>
                  <input
                    name="title"
                    required
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Sloped Land Foundation Tips for Kandy Buildings"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Category</label>
                  <input
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="Building Construction"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Author</label>
                  <input
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Read Time</label>
                  <input
                    name="readTime"
                    value={formData.readTime}
                    onChange={handleChange}
                    placeholder="5 min read"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Publish Date</label>
                  <input
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Cover Image */}
              <div className="border border-gray-200 rounded-xl p-4 bg-neutral-light space-y-3">
                <label className="block text-xs font-extrabold uppercase text-primary">
                  Cover Photo (Upload to Cloudinary or paste URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-light text-white text-xs font-bold cursor-pointer shrink-0">
                    {uploadingCover ? <Loader2 className="w-4 h-4 animate-spin text-accent" /> : <ImagePlus className="w-4 h-4 text-accent" />}
                    <span>{uploadingCover ? 'Uploading...' : 'Upload Cover Photo'}</span>
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="sr-only" />
                  </label>
                  <input
                    type="url"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="flex-1 w-full px-3.5 py-2.5 text-sm rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                {coverImage && (
                  <img
                    src={getOptimizedImageUrl(coverImage, 600)}
                    alt="Blog cover preview"
                    className="h-36 w-full sm:w-60 object-cover rounded-lg border border-gray-200"
                  />
                )}
              </div>

              {/* Optional Video */}
              <div className="border border-gray-200 rounded-xl p-4 bg-neutral-light space-y-3">
                <label className="block text-xs font-extrabold uppercase text-primary">
                  Optional Video (Upload MP4 to Cloudinary or paste YouTube/Cloudinary URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-primary text-xs font-black cursor-pointer shrink-0">
                    {uploadingVideo ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                    <span>{uploadingVideo ? 'Uploading Video...' : 'Upload Video'}</span>
                    <input type="file" accept="video/*" onChange={handleVideoUpload} className="sr-only" />
                  </label>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtu.be/... or https://res.cloudinary.com/.../video.mp4"
                    className="flex-1 w-full px-3.5 py-2.5 text-sm rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-primary mb-1">Short Excerpt *</label>
                <textarea
                  name="excerpt"
                  rows={2}
                  required
                  value={formData.excerpt}
                  onChange={handleChange}
                  placeholder="A brief 1-2 sentence summary shown on the Blog card..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-primary mb-1">
                  Article Content * (separate paragraphs with blank lines)
                </label>
                <textarea
                  name="content"
                  rows={8}
                  required
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write your full article paragraphs here..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingCover || uploadingVideo}
                className="w-full sm:w-auto px-8 py-3.5 bg-primary hover:bg-primary-light text-white font-black text-sm rounded-lg shadow-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Publishing Blog...' : 'Publish Blog Article'}
              </button>
            </form>
          </div>

          {existingBlogs.length > 0 && (
            <div className="bg-white rounded-2xl shadow border border-gray-200 p-4 sm:p-8 space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-primary">
                Published Database Blog Posts ({existingBlogs.length})
              </h2>
              <div className="divide-y divide-gray-100">
                {existingBlogs.map((post) => (
                  <div key={post._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div className="min-w-0">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="font-bold text-sm text-primary hover:text-accent line-clamp-2 sm:truncate block"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-neutral-muted truncate">
                        {post.category} • {post.date} • {post.readTime}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBlog(post._id)}
                      className="p-2 text-neutral-muted hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer shrink-0 self-end sm:self-center"
                      title="Delete blog post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
