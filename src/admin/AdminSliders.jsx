import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  Loader2,
  Link as LinkIcon,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function AdminSliders() {
  const { token } = useAuth();
  const { showToast } = useApp();
  const [sliders, setSliders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);

  useEffect(() => {
    fetch('/api/sliders')
      .then(res => res.json())
      .then(data => {
        setSliders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const updateSlide = (idx, field, value) => {
    setSliders(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const handleUploadBgImage = async (idx, file) => {
    if (!file) return;
    try {
      setUploadingIdx(idx);
      const data = new FormData();
      data.append('image', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to upload slider image');
      }

      updateSlide(idx, 'bgImage', json.url);
      showToast(`Slide #${idx + 1} background image uploaded! Click "Save Changes" to publish.`);
    } catch (err) {
      showToast(err.message || 'Error uploading slider image', 'error');
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleAddSlide = () => {
    setSliders(prev => [
      ...prev,
      {
        id: `slide-${Date.now()}`,
        title: 'New IKN Real Estate Offer',
        titleBn: 'আইকেএন প্রোপার্টিজের নতুন আবাসন প্রকল্প',
        subtitle: 'Explore verified apartments, land-share flats, and prime plots with complete legal security.',
        subtitleBn: 'সম্পূর্ণ আইনি নিরাপত্তা ও স্বচ্ছ মূল্যে ফ্ল্যাট ও জমি প্রকল্পসমূহ দেখুন।',
        buttonText: 'Explore Projects',
        buttonLink: '/projects',
        bgImage: '/projects/rose_garden_main.jpg',
        active: true
      }
    ]);
    showToast('New slide added! Customize and click "Save Changes".');
  };

  const handleDeleteSlide = (idx) => {
    if (sliders.length <= 1) {
      showToast('At least one hero slide is recommended.', 'error');
      return;
    }
    if (!window.confirm(`Delete Slide #${idx + 1}?`)) return;
    setSliders(prev => prev.filter((_, i) => i !== idx));
  };

  const handleMoveSlide = (idx, direction) => {
    setSliders(prev => {
      const copy = [...prev];
      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= copy.length) return prev;
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  const handleSaveAll = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/sliders', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(sliders)
      });
      if (res.ok) {
        showToast('Hero sliders updated & saved successfully!');
      } else {
        const json = await res.json();
        showToast(json.error || 'Failed to save sliders', 'error');
      }
    } catch (err) {
      showToast('Error saving sliders', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Homepage Hero Banners & Sliders
          </h1>
          <p className="text-xs text-slate-500">
            Upload banner photos, customize headlines, taglines, and CTA links shown at the top of your homepage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleAddSlide}
            className="px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-primary-700 hover:bg-primary-800 transition shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-gold" />
            <span>Add New Slide</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-900 bg-gold hover:bg-gold-400 transition shadow flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Slides Editor List */}
      <form onSubmit={handleSaveAll} className="space-y-6">
        {sliders.map((s, idx) => (
          <div
            key={s.id || idx}
            className={`bg-white rounded-3xl p-6 border shadow-sm space-y-5 transition ${
              s.active === false ? 'border-slate-200 opacity-75' : 'border-slate-100'
            }`}
          >
            {/* Card Header with Reorder, Visibility & Delete */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-lg bg-primary-50 text-primary-800 font-extrabold text-xs uppercase tracking-wider">
                  Slide #{idx + 1}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  ID: {s.id}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => updateSlide(idx, 'active', s.active === false ? true : false)}
                  className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1 transition border ${
                    s.active === false
                      ? 'bg-slate-100 text-slate-500 border-slate-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                  title={s.active === false ? 'Slide is Hidden (Click to Show)' : 'Slide is Visible (Click to Hide)'}
                >
                  {s.active === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{s.active === false ? 'Hidden' : 'Visible'}</span>
                </button>

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveSlide(idx, -1)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  title="Move Up"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === sliders.length - 1}
                  onClick={() => handleMoveSlide(idx, 1)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  title="Move Down"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSlide(idx)}
                  className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition ml-1"
                  title="Delete Slide"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* VISUAL BANNER IMAGE UPLOAD & LIVE PREVIEW */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-primary-700" />
                    <span>Hero Background Image</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Recommended: Widescreen 16:9 architectural render or site photo (1920x1080 or 1280x720).
                  </p>
                </div>

                <label className="cursor-pointer px-4 py-2 rounded-xl font-bold bg-primary-700 text-white hover:bg-primary-800 transition flex items-center gap-1.5 shadow-sm text-xs self-start sm:self-auto">
                  {uploadingIdx === idx ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-gold" />
                  )}
                  <span>{uploadingIdx === idx ? 'Uploading...' : 'Upload Banner Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingIdx === idx}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadBgImage(idx, file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Live Simulated Banner Preview */}
                <div className="lg:col-span-5">
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-300 shadow-inner">
                    {s.bgImage ? (
                      <>
                        <img
                          src={s.bgImage}
                          alt={`Slide ${idx + 1} preview`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/projects/rose_garden_main.jpg';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-brandDark/90 via-brandDark/60 to-transparent flex flex-col justify-end p-3">
                          <span className="text-[9px] uppercase tracking-wider text-gold font-bold">
                            Live Banner Preview
                          </span>
                          <p className="text-white font-bold text-xs line-clamp-1">
                            {s.title}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                        <ImageIcon className="w-8 h-8 stroke-1 mb-1" />
                        <span>No Background Image</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Image URL Input */}
                <div className="lg:col-span-7 space-y-2 text-xs">
                  <label className="block font-bold text-slate-700">Background Image URL / Path</label>
                  <div className="relative">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={s.bgImage || ''}
                      onChange={e => updateSlide(idx, 'bgImage', e.target.value)}
                      placeholder="/projects/rose_garden_main.jpg or https://..."
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white font-mono text-[11px] focus:outline-none focus:border-primary-600"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Click <strong>"Upload Banner Image"</strong> to choose a photo from your device (saved permanently to Supabase), or paste an image URL above.
                  </p>
                </div>
              </div>
            </div>

            {/* Headlines, Subtitles & CTA Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Headline (English)</label>
                <input
                  type="text"
                  value={s.title || ''}
                  onChange={e => updateSlide(idx, 'title', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Headline (Bengali)</label>
                <input
                  type="text"
                  value={s.titleBn || ''}
                  onChange={e => updateSlide(idx, 'titleBn', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Subtitle (English)</label>
                <textarea
                  rows="2"
                  value={s.subtitle || ''}
                  onChange={e => updateSlide(idx, 'subtitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 resize-none focus:outline-none focus:border-primary-600"
                ></textarea>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Subtitle (Bengali)</label>
                <textarea
                  rows="2"
                  value={s.subtitleBn || ''}
                  onChange={e => updateSlide(idx, 'subtitleBn', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 resize-none focus:outline-none focus:border-primary-600"
                ></textarea>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Primary Button Text</label>
                <input
                  type="text"
                  value={s.buttonText || ''}
                  onChange={e => updateSlide(idx, 'buttonText', e.target.value)}
                  placeholder="Explore Projects"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Button Link</label>
                <input
                  type="text"
                  value={s.buttonLink || ''}
                  onChange={e => updateSlide(idx, 'buttonLink', e.target.value)}
                  placeholder="/projects"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-[11px] focus:outline-none focus:border-primary-600"
                />
              </div>
            </div>
          </div>
        ))}

        {/* Bottom Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider text-slate-900 bg-gold hover:bg-gold-400 transition shadow-lg flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save & Publish All Slides'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
