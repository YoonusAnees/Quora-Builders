import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Film,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import SEO from '../../components/SEO';
import AdminNav from './AdminNav';
import { apiRequest, fetchProjectsFromApi, getAdminToken } from '../../utils/api';
import { getOptimizedImageUrl, uploadToCloudinary } from '../../utils/cloudinary';

export default function AdminProjectCreate() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    location: 'Kandy',
    category: 'Residential',
    status: 'Completed',
    area: '',
    floors: '',
    bedrooms: '',
    bathrooms: '',
    duration: '',
    year: String(new Date().getFullYear()),
    servicesProvided: 'Building Construction, Architectural Design, Structural Engineering',
    description: '',
    challenge: '',
    solution: '',
  });

  const [coverImage, setCoverImage] = useState('');
  const [gallery, setGallery] = useState([]);
  const [manualMediaUrl, setManualMediaUrl] = useState('');
  const [manualMediaType, setManualMediaType] = useState('video');
  const [manualMediaCaption, setManualMediaCaption] = useState('');

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [existingProjects, setExistingProjects] = useState([]);

  const refreshBackendProjects = async () => {
    const items = await fetchProjectsFromApi();
    setExistingProjects(items);
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/admin/login', { replace: true });
      return undefined;
    }
    let active = true;
    fetchProjectsFromApi().then((items) => {
      if (active) setExistingProjects(items);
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
      const uploaded = await uploadToCloudinary(file);
      setCoverImage(uploaded.url);
    } catch (err) {
      setError(err.message || 'Cover image upload failed.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError('');
    setUploadingGallery(true);

    try {
      const uploadedItems = [];
      for (const file of files) {
        const res = await uploadToCloudinary(file, { allowVideo: true });
        uploadedItems.push({
          type: res.resourceType,
          url: res.url,
          caption: file.name.replace(/\.[^.]+$/, ''),
        });
      }
      setGallery((prev) => [...prev, ...uploadedItems]);
      if (!coverImage) {
        const firstImage = uploadedItems.find((item) => item.type === 'image');
        if (firstImage) setCoverImage(firstImage.url);
      }
    } catch (err) {
      setError(err.message || 'Media upload failed.');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleAddManualMedia = () => {
    const url = manualMediaUrl.trim();
    if (!url) return;
    setGallery((prev) => [
      ...prev,
      {
        type: manualMediaType,
        url,
        caption: manualMediaCaption.trim(),
      },
    ]);
    if (!coverImage && manualMediaType === 'image') {
      setCoverImage(url);
    }
    setManualMediaUrl('');
    setManualMediaCaption('');
  };

  const handleRemoveGalleryItem = (indexToRemove) => {
    setGallery((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!coverImage.trim()) {
      setError('Please upload a cover image or paste a Cloudinary cover image URL.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        image: coverImage.trim(),
        gallery,
        servicesProvided: formData.servicesProvided
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const data = await apiRequest('/api/projects', {
        method: 'POST',
        body: payload,
      });

      setSuccess(`Project "${data.project.title}" published! It is now live on the Projects page.`);
      setFormData({
        title: '',
        location: 'Kandy',
        category: 'Residential',
        status: 'Completed',
        area: '',
        floors: '',
        bedrooms: '',
        bathrooms: '',
        duration: '',
        year: String(new Date().getFullYear()),
        servicesProvided: 'Building Construction, Architectural Design, Structural Engineering',
        description: '',
        challenge: '',
        solution: '',
      });
      setCoverImage('');
      setGallery([]);
      refreshBackendProjects();
    } catch (err) {
      setError(err.message || 'Failed to publish project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Delete this project from MongoDB?')) return;
    try {
      await apiRequest(`/api/projects/${id}`, { method: 'DELETE' });
      setExistingProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete project.');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-light lg:pl-64">
      <SEO
        title="Insert Project | Quora Builders Admin"
        description="Admin project uploader."
        noIndex={true}
      />

      <AdminNav />

      <section className="py-6 sm:py-10 bg-neutral-light">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 sm:p-8 space-y-5 sm:space-y-6">
            <div>
              <h1 className="text-xl sm:text-3xl font-black text-primary">Insert New Project</h1>
              <p className="text-xs sm:text-sm text-neutral-muted mt-1">
                Upload project photos and walkthrough videos via Cloudinary and publish directly to your public Projects portfolio.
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

            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Project Title *</label>
                  <input
                    name="title"
                    required
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Modern Hillside Luxury Residence"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Location *</label>
                  <input
                    name="location"
                    required
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Peradeniya, Kandy"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Renovation">Renovation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Project Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  >
                    <option value="Completed">Finished (Completed)</option>
                    <option value="Ongoing">Ongoing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Floor Area</label>
                  <input
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    placeholder="e.g. 3,200 sq ft"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Floors</label>
                  <input
                    name="floors"
                    value={formData.floors}
                    onChange={handleChange}
                    placeholder="e.g. 2 Storeys"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Completion Year</label>
                  <input
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    placeholder="2026"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Duration</label>
                  <input
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 9 Months"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Bedrooms</label>
                  <input
                    name="bedrooms"
                    type="number"
                    value={formData.bedrooms}
                    onChange={handleChange}
                    placeholder="4"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Bathrooms</label>
                  <input
                    name="bathrooms"
                    type="number"
                    step="0.5"
                    value={formData.bathrooms}
                    onChange={handleChange}
                    placeholder="3"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Cover Image Upload (Cloudinary) */}
              <div className="border border-gray-200 rounded-xl p-4 bg-neutral-light space-y-3">
                <label className="block text-xs font-extrabold uppercase text-primary">
                  Cover Photo * (Upload to Cloudinary or paste URL)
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
                    alt="Cover preview"
                    className="h-40 w-full sm:w-64 object-cover rounded-lg border border-gray-200"
                  />
                )}
              </div>

              {/* Gallery Photos & Videos Upload (Cloudinary) */}
              <div className="border border-gray-200 rounded-xl p-4 bg-neutral-light space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase text-primary">
                      Project Gallery Photos & Videos (Optional)
                    </p>
                    <p className="text-[11px] text-neutral-muted">
                      Upload multiple images/MP4 videos to Cloudinary or add YouTube/Vimeo video links.
                    </p>
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-primary text-xs font-black cursor-pointer w-full sm:w-auto shrink-0">
                    {uploadingGallery ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    <span>{uploadingGallery ? 'Uploading Media...' : 'Upload Photos / Videos'}</span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleGalleryUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Add YouTube / Cloudinary URL manually */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <select
                    value={manualMediaType}
                    onChange={(e) => setManualMediaType(e.target.value)}
                    className="sm:col-span-2 px-2.5 py-2.5 text-xs rounded-lg bg-white border border-gray-200"
                  >
                    <option value="video">Video</option>
                    <option value="image">Photo</option>
                  </select>
                  <input
                    type="url"
                    value={manualMediaUrl}
                    onChange={(e) => setManualMediaUrl(e.target.value)}
                    placeholder="Paste YouTube, Vimeo, or Cloudinary URL"
                    className="sm:col-span-5 px-3 py-2.5 text-xs rounded-lg bg-white border border-gray-200"
                  />
                  <input
                    type="text"
                    value={manualMediaCaption}
                    onChange={(e) => setManualMediaCaption(e.target.value)}
                    placeholder="Caption (optional)"
                    className="sm:col-span-3 px-3 py-2.5 text-xs rounded-lg bg-white border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualMedia}
                    className="sm:col-span-2 bg-primary text-white text-xs font-bold rounded-lg px-3 py-2.5 hover:bg-primary-light cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {gallery.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {gallery.map((item, idx) => (
                      <div key={idx} className="relative rounded-lg overflow-hidden border border-gray-200 bg-white">
                        {item.type === 'video' ? (
                          <div className="h-24 bg-[#07111f] text-white flex flex-col items-center justify-center p-2 text-center">
                            <Film className="w-6 h-6 text-accent mb-1" />
                            <span className="text-[10px] truncate w-full">{item.caption || 'Video'}</span>
                          </div>
                        ) : (
                          <img
                            src={getOptimizedImageUrl(item.url, 400)}
                            alt={item.caption || 'Gallery preview'}
                            className="h-24 w-full object-cover"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryItem(idx)}
                          aria-label="Remove media"
                          className="absolute top-1.5 right-1.5 bg-black/70 text-white hover:bg-red-600 p-1 rounded-full cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-primary mb-1">
                  Services Provided (comma-separated)
                </label>
                <input
                  name="servicesProvided"
                  value={formData.servicesProvided}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-primary mb-1">Project Description *</label>
                <textarea
                  name="description"
                  rows={4}
                  required
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the build specifications, architecture, and site context..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Engineering Challenge</label>
                  <textarea
                    name="challenge"
                    rows={3}
                    value={formData.challenge}
                    onChange={handleChange}
                    placeholder="Site soil, slope, or access challenges..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-primary mb-1">Quora Engineering Solution</label>
                  <textarea
                    name="solution"
                    rows={3}
                    value={formData.solution}
                    onChange={handleChange}
                    placeholder="Retaining walls, stepped foundations, drainage..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-neutral-light border border-gray-200 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingCover || uploadingGallery}
                className="w-full sm:w-auto px-8 py-3.5 bg-primary hover:bg-primary-light text-white font-black text-sm rounded-lg shadow-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Publishing Project...' : 'Publish Project to Website'}
              </button>
            </form>
          </div>

          {/* Existing MongoDB Projects List */}
          {existingProjects.length > 0 && (
            <div className="bg-white rounded-2xl shadow border border-gray-200 p-4 sm:p-8 space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-primary">
                Published Database Projects ({existingProjects.length})
              </h2>
              <div className="divide-y divide-gray-100">
                {existingProjects.map((proj) => (
                  <div key={proj._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={getOptimizedImageUrl(proj.image, 200)}
                        alt={proj.title}
                        className="w-14 h-12 rounded object-cover shrink-0 bg-gray-100"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/projects/${proj.slug}`}
                          className="font-bold text-sm text-primary hover:text-accent line-clamp-2 sm:truncate block"
                        >
                          {proj.title}
                        </Link>
                        <p className="text-xs text-neutral-muted truncate">
                          {proj.location} • {proj.category}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(proj._id)}
                      className="p-2 text-neutral-muted hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer shrink-0 self-end sm:self-center"
                      title="Delete project"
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
