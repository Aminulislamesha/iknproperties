import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  MapPin,
  X,
  Save,
  Upload,
  Image as ImageIcon,
  Star,
  ChevronLeft,
  ChevronRight,
  Link as LinkIcon,
  Layers,
  FileText,
  Loader2,
  Building2,
  DollarSign,
  CheckCircle2,
  ExternalLink,
  Eye,
  Compass
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { isLandProject } from '../components/ProjectCard';
import { FLAT_CONDITIONS } from '../utils/projectFilters';

export default function AdminProjects() {
  const { token } = useAuth();
  const { showToast, formatBDT } = useApp();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState('media'); // 'info', 'media', 'description'

  // Image Uploading States
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingFloorPlanIdx, setUploadingFloorPlanIdx] = useState(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  // Refs for file pickers
  const thumbnailInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const [formData, setFormData] = useState({
    projectType: 'apartment',
    title: '',
    titleBn: '',
    category: 'Land Share Flats',
    status: 'Ongoing',
    location: '',
    locationBn: '',
    googleMapUrl: '',
    unitFloor: '',
    flatCondition: 'Intake',
    apartmentSize: '1,250 SFT',
    landArea: '5 Katha',
    plotNumber: '',
    roadWidth: '25 Feet Wide Road',
    facing: 'South-East Facing',
    landCategory: 'Residential Plot',
    totalUnits: 63,
    floors: 'G+9',
    landSharePrice: 1800000,
    perUnitPrice: 0,
    priceUnit: 'Katha',
    estimatedConstructionCost: 2500000,
    estimatedTotalCost: 4300000,
    constructionPeriod: '30 Months',
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    lifts: 2,
    pilingStatus: '136 Piles Cast, 13 Remaining',
    progressPercentage: 45,
    rajukApproval: 'Approved for G+9 Multi-Storey Residential Building',
    legalStatus: 'Land Registration & Mutation 100% Completed',
    soilTest: 'Completed & Certified',
    description: '',
    descriptionBn: '',
    thumbnail: '/projects/rose_garden_main.jpg',
    images: [],
    floorPlans: [],
    amenities: '2 Modern Lifts, 24/7 Security CCTV, Generator Backup, Substation, Intercom, Underground Reservoir'
  });

  const loadProjects = () => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openAddModal = (type = 'apartment') => {
    setEditingId(null);
    const isLand = type === 'land';
    const isReady = type === 'ready';
    setFormData(
      isLand
        ? {
            projectType: 'land',
            title: '',
            titleBn: '',
            category: 'Land Projects',
            status: 'Available',
            location: 'Purbachal / Ashulia / Dhaka',
            locationBn: 'পূর্বাচল / আশুলিয়া / ঢাকা',
            googleMapUrl: '',
            unitFloor: '',
            flatCondition: 'Intake',
            apartmentSize: '5 Katha',
            landArea: '5 Katha',
            plotNumber: 'Plot 12, Block B',
            roadWidth: '25 Feet Wide Road',
            facing: 'South-East Facing',
            landCategory: 'Residential Plot',
            totalUnits: 1,
            floors: 'Plot',
            landSharePrice: 0,
            perUnitPrice: 1700000,
            priceUnit: 'Katha',
            estimatedConstructionCost: 0,
            estimatedTotalCost: 8500000,
            constructionPeriod: 'Immediate Registry',
            bedrooms: 0,
            bathrooms: 0,
            balconies: 0,
            lifts: 0,
            pilingStatus: 'Demarcated & Boundary Ready',
            progressPercentage: 100,
            rajukApproval: 'RAJUK / Pourashava Approved Zoning',
            legalStatus: 'CS/SA/RS/BS & Mutation 100% Verified',
            soilTest: 'High & Flood-Free Land',
            description: '',
            descriptionBn: '',
            thumbnail: '',
            images: [],
            floorPlans: [
              {
                name: 'Plot Layout & Mouza Map',
                specs: '5 Katha | 25ft Front Road | Sub-Kabla Ready',
                image: ''
              }
            ],
            amenities:
              '25ft Paved Road, Electricity & Gas Ready, Boundary Wall, 100% Flood-Free High Land, Immediate Sub-Kabla Registry'
          }
        : {
            projectType: 'apartment',
            title: '',
            titleBn: '',
            category: isReady ? 'Ready Flats' : 'Land Share Flats',
            status: isReady ? 'Ready' : 'Ongoing',
            location: 'Eastern Road, North Badda, Dhaka',
            locationBn: 'ইস্টার্ন রোড, উত্তর বাড্ডা, ঢাকা',
            googleMapUrl: '',
            unitFloor: isReady ? '4th Floor' : '',
            flatCondition: 'Intake',
            apartmentSize: '1,250 SFT',
            landArea: '5 Katha',
            plotNumber: '',
            roadWidth: '25 Feet Wide Road',
            facing: 'South Facing',
            landCategory: 'Residential Plot',
            totalUnits: isReady ? 1 : 63,
            floors: 'G+9',
            landSharePrice: isReady ? 0 : 1800000,
            estimatedConstructionCost: isReady ? 0 : 2500000,
            estimatedTotalCost: isReady ? 6500000 : 4300000,
            constructionPeriod: isReady ? 'Immediate Handover' : '30 Months',
            bedrooms: 3,
            bathrooms: 3,
            balconies: 2,
            lifts: 2,
            pilingStatus: isReady ? 'Ready for Handover' : 'Piling in Progress',
            progressPercentage: isReady ? 100 : 40,
            rajukApproval: 'Approved for G+9 Residential Building',
            legalStatus: 'Land Registration Completed',
            soilTest: 'Completed',
            description: '',
            descriptionBn: '',
            thumbnail: '',
            images: [],
            floorPlans: [
              {
                name: 'Typical Floor Plan (1,250 SFT)',
                specs: '3 Bed, 3 Bath, 2 Balcony, Drawing, Dining, Kitchen',
                image: ''
              }
            ],
            amenities: '2 Modern Lifts, 24/7 Security CCTV, Generator Backup, Substation'
          }
    );
    setActiveTab('info');
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    const projectImages = Array.isArray(p.images) && p.images.length > 0
      ? [...p.images]
      : (p.thumbnail ? [p.thumbnail] : []);
    const detectedType = isLandProject(p) ? 'land' : 'apartment';

    setFormData({
      ...p,
      projectType: detectedType,
      googleMapUrl: p.googleMapUrl || '',
      unitFloor: p.unitFloor || '',
      flatCondition: p.flatCondition || 'Intake',
      perUnitPrice: p.perUnitPrice || 0,
      priceUnit: p.priceUnit || 'Katha',
      landArea: p.landArea || p.apartmentSize || '5 Katha',
      roadWidth: p.roadWidth || '25 Feet Wide Road',
      facing: p.facing || 'South-East Facing',
      landCategory: p.landCategory || 'Residential Plot',
      plotNumber: p.plotNumber || '',
      images: projectImages,
      floorPlans: Array.isArray(p.floorPlans) ? JSON.parse(JSON.stringify(p.floorPlans)) : [],
      amenities: Array.isArray(p.amenities) ? p.amenities.join(', ') : p.amenities || ''
    });
    setActiveTab('info');
    setModalOpen(true);
  };

  const handleProjectTypeChange = (nextType) => {
    setFormData(prev => {
      if (nextType === prev.projectType) return prev;
      if (nextType === 'land') {
        return {
          ...prev,
          projectType: 'land',
          category: ['Land Projects', 'Residential Plot', 'Commercial Land', 'Industrial / Agro Land'].includes(prev.category)
            ? prev.category
            : 'Land Projects',
          status: ['Available', 'Ongoing', 'Upcoming', 'Ready', 'Sold Out'].includes(prev.status)
            ? prev.status
            : 'Available',
          landArea: prev.landArea || prev.apartmentSize || '5 Katha',
          roadWidth: prev.roadWidth || '25 Feet Wide Road',
          facing: prev.facing || 'South-East Facing',
          landCategory: prev.landCategory || 'Residential Plot',
          constructionPeriod: prev.constructionPeriod === '30 Months' ? 'Immediate Registry' : (prev.constructionPeriod || 'Immediate Registry')
        };
      }
      return {
        ...prev,
        projectType: 'apartment',
        category: ['Land Share Flats', 'Ready Flats', 'Upcoming Projects'].includes(prev.category)
          ? prev.category
          : 'Land Share Flats',
        status: ['Ongoing', 'Upcoming', 'Ready'].includes(prev.status) ? prev.status : 'Ongoing'
      };
    });
  };

  // Upload helper
  const uploadSingleFile = async (file) => {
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
      throw new Error(json.error || 'Failed to upload image');
    }
    return json.url;
  };

  // Thumbnail upload handler
  const handleThumbnailUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingThumbnail(true);
      const url = await uploadSingleFile(file);
      setFormData(prev => {
        const nextImages = prev.images && prev.images.length > 0 ? prev.images : [url];
        return {
          ...prev,
          thumbnail: url,
          images: nextImages.includes(url) ? nextImages : [url, ...nextImages]
        };
      });
      showToast('Thumbnail image uploaded successfully!');
    } catch (err) {
      showToast(err.message || 'Error uploading thumbnail', 'error');
    } finally {
      setUploadingThumbnail(false);
      e.target.value = '';
    }
  };

  // Gallery multi-upload handler
  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      setUploadingGallery(true);
      const data = new FormData();
      files.forEach(f => data.append('images', f));

      const res = await fetch('/api/upload/multiple', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to upload images');
      }

      setFormData(prev => {
        const existing = prev.images || [];
        const merged = [...existing, ...(json.urls || [])];
        return {
          ...prev,
          images: merged,
          thumbnail: prev.thumbnail || (json.urls && json.urls[0]) || ''
        };
      });
      showToast(`${json.urls.length} images added to project gallery!`);
    } catch (err) {
      showToast(err.message || 'Error uploading gallery photos', 'error');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  // Add gallery image by URL
  const handleAddGalleryUrl = (e) => {
    e?.preventDefault();
    if (!newGalleryUrl.trim()) return;
    const url = newGalleryUrl.trim();
    setFormData(prev => {
      const existing = prev.images || [];
      return {
        ...prev,
        images: [...existing, url],
        thumbnail: prev.thumbnail || url
      };
    });
    setNewGalleryUrl('');
    showToast('Image URL added to gallery');
  };

  // Remove gallery image
  const handleRemoveGalleryImage = (idx) => {
    setFormData(prev => {
      const updated = [...(prev.images || [])];
      const removed = updated.splice(idx, 1)[0];
      let newThumb = prev.thumbnail;
      if (newThumb === removed) {
        newThumb = updated.length > 0 ? updated[0] : '';
      }
      return {
        ...prev,
        images: updated,
        thumbnail: newThumb
      };
    });
  };

  // Set selected image as thumbnail cover
  const handleSetAsThumbnail = (url) => {
    setFormData(prev => ({
      ...prev,
      thumbnail: url
    }));
    showToast('Cover thumbnail updated!');
  };

  // Reorder gallery images
  const handleMoveGalleryImage = (idx, direction) => {
    setFormData(prev => {
      const updated = [...(prev.images || [])];
      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= updated.length) return prev;
      const temp = updated[idx];
      updated[idx] = updated[targetIdx];
      updated[targetIdx] = temp;
      return { ...prev, images: updated };
    });
  };

  // Floor Plan handlers
  const handleAddFloorPlan = () => {
    setFormData(prev => ({
      ...prev,
      floorPlans: [
        ...(prev.floorPlans || []),
        {
          name: 'Typical Unit Plan',
          specs: '1,250 SFT | 3 Bed, 3 Bath, 2 Balcony',
          image: ''
        }
      ]
    }));
  };

  const handleUpdateFloorPlan = (idx, field, value) => {
    setFormData(prev => {
      const list = [...(prev.floorPlans || [])];
      list[idx] = { ...list[idx], [field]: value };
      return { ...prev, floorPlans: list };
    });
  };

  const handleRemoveFloorPlan = (idx) => {
    setFormData(prev => {
      const list = [...(prev.floorPlans || [])];
      list.splice(idx, 1);
      return { ...prev, floorPlans: list };
    });
  };

  const handleFloorPlanUpload = async (idx, file) => {
    if (!file) return;
    try {
      setUploadingFloorPlanIdx(idx);
      const url = await uploadSingleFile(file);
      handleUpdateFloorPlan(idx, 'image', url);
      showToast('Floor plan uploaded successfully!');
    } catch (err) {
      showToast(err.message || 'Error uploading floor plan', 'error');
    } finally {
      setUploadingFloorPlanIdx(null);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const isLand = formData.projectType === 'land';
    const payload = {
      ...formData,
      projectType: isLand ? 'land' : 'apartment',
      apartmentSize: isLand ? (formData.landArea || formData.apartmentSize) : formData.apartmentSize,
      images: Array.isArray(formData.images) ? formData.images.filter(Boolean) : [],
      floorPlans: Array.isArray(formData.floorPlans)
        ? formData.floorPlans.filter(fp => fp && (fp.name || fp.image))
        : [],
      amenities: formData.amenities ? formData.amenities.split(',').map(s => s.trim()) : [],
      landSharePrice: Number(formData.landSharePrice) || 0,
      perUnitPrice: isLand ? (Number(formData.perUnitPrice) || 0) : 0,
      priceUnit: isLand ? (formData.priceUnit || 'Katha') : '',
      estimatedConstructionCost: Number(formData.estimatedConstructionCost) || 0,
      estimatedTotalCost: Number(formData.estimatedTotalCost) || 0,
      bedrooms: isLand ? 0 : (Number(formData.bedrooms) || 0),
      bathrooms: isLand ? 0 : (Number(formData.bathrooms) || 0),
      balconies: isLand ? 0 : (Number(formData.balconies) || 0),
      lifts: isLand ? 0 : (Number(formData.lifts) || 0),
      totalUnits: Number(formData.totalUnits) || 1,
      progressPercentage: Number(formData.progressPercentage) || 0
    };

    try {
      const url = editingId ? `/api/projects/${editingId}` : '/api/projects';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        showToast(editingId ? 'Project updated successfully' : 'New project added successfully');
        setModalOpen(false);
        loadProjects();
      } else {
        showToast(data.error || 'Failed to save project', 'error');
      }
    } catch (err) {
      showToast('Error saving project', 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Project deleted');
        loadProjects();
      }
    } catch (err) {
      showToast('Error deleting project', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Manage Properties & Projects
          </h1>
          <p className="text-xs text-slate-500">
            Add, update pricing, construction progress, images, and architectural drawings for IKN developments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => openAddModal('apartment')}
            className="px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-primary-700 hover:bg-primary-800 transition shadow flex items-center gap-2"
          >
            <Plus className="w-4 h-4 text-gold" />
            <span>Add Land Share / Tower</span>
          </button>
          <button
            onClick={() => openAddModal('ready')}
            className="px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-primary-900 bg-emerald-100 hover:bg-emerald-200 border border-emerald-200 transition shadow-sm flex items-center gap-2"
          >
            <Building2 className="w-4 h-4 text-primary-700" />
            <span>Add Ready Flat</span>
          </button>
          <button
            onClick={() => openAddModal('land')}
            className="px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-900 bg-gold hover:bg-gold-400 transition shadow flex items-center gap-2"
          >
            <Compass className="w-4 h-4 text-primary-900" />
            <span>Add Land / Plot Project</span>
          </button>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : projects.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">No projects listed.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100">
                <tr>
                  <th className="p-4">Project</th>
                  <th className="p-4">Type & Status</th>
                  <th className="p-4">Area / Units</th>
                  <th className="p-4">Pricing</th>
                  <th className="p-4">Gallery Images</th>
                  <th className="p-4">Progress</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((p) => {
                  const isLand = isLandProject(p);
                  return (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.thumbnail}
                          alt={p.title}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-sm"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=200&q=80';
                          }}
                        />
                        <div>
                          <span className="font-bold text-slate-900 block text-sm">{p.title}</span>
                          <span className="text-[11px] text-slate-400 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-primary-600" />
                            {p.location}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isLand ? 'bg-amber-100 text-amber-800' : 'bg-primary-50 text-primary-800'
                        }`}>
                          {isLand ? 'Land / Plot' : 'Apartment'}
                        </span>
                      </div>
                      <span className="font-semibold text-slate-700 block">{p.category}</span>
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 mt-1">
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-slate-800">
                        {isLand ? (p.landArea || p.apartmentSize) : p.apartmentSize}
                      </span>
                      <span className="text-slate-400 block text-[11px]">
                        {isLand
                          ? `${p.totalUnits || 1} Plot(s) • ${p.roadWidth || 'Freehold'}`
                          : p.category === 'Ready Flats'
                            ? `${p.unitFloor || p.floors}${p.flatCondition ? ` • ${p.flatCondition}` : ''}`
                            : `${p.totalUnits} Units • ${p.floors}`}
                      </span>
                    </td>
                    <td className="p-4">
                      {isLand ? (
                        <>
                          <span className="font-extrabold text-primary-700 block">
                            {formatBDT(p.estimatedTotalCost)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {Number(p.perUnitPrice) > 0
                              ? `${formatBDT(p.perUnitPrice)} / ${p.priceUnit || 'Katha'}`
                              : Number(p.landSharePrice) > 0
                                ? `Booking: ${formatBDT(p.landSharePrice)}`
                                : (p.landCategory || 'Total Land Price')}
                          </span>
                        </>
                      ) : p.category === 'Ready Flats' ? (
                        <>
                          <span className="font-extrabold text-primary-700 block">
                            {formatBDT(p.estimatedTotalCost || p.landSharePrice)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {p.flatCondition || 'Ready Flat'}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-extrabold text-primary-700 block">
                            {formatBDT(p.landSharePrice)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Total ~ {formatBDT(p.estimatedTotalCost)}
                          </span>
                        </>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-primary-600" />
                        <span className="font-bold text-slate-700">
                          {p.images?.length || (p.thumbnail ? 1 : 0)} photos
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {p.floorPlans?.length || 0} {isLand ? 'plot maps' : 'floor plans'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="w-24">
                        <div className="flex justify-between text-[10px] font-bold text-slate-600 mb-1">
                          <span>Progress</span>
                          <span>{p.progressPercentage || 0}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-600 rounded-full"
                            style={{ width: `${p.progressPercentage || 0}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`/projects/${p.slug || p.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg text-slate-500 hover:text-primary-700 hover:bg-slate-100 transition"
                          title="View Live Page"
                        >
                          <Eye className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-2 rounded-lg text-slate-600 hover:text-primary-700 hover:bg-slate-100 transition"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.title)}
                          className="p-2 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden my-4 sm:my-8 max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 bg-emerald-luxury text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-gold" />
                  <span>{editingId ? 'Edit Project Details' : 'Add New Real Estate Project'}</span>
                </h3>
                <p className="text-[11px] text-white/70">
                  {formData.title ? formData.title : 'Configure project specs, pricing, cover thumbnail, and galleries'}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('info')}
                className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition ${
                  activeTab === 'info'
                    ? 'border-primary-700 text-primary-800 bg-white rounded-t-xl shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>1. Project Info & Pricing</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('media')}
                className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition ${
                  activeTab === 'media'
                    ? 'border-primary-700 text-primary-800 bg-white rounded-t-xl shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ImageIcon className="w-4 h-4 text-gold-600" />
                <span>2. Images & Media</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary-100 text-primary-800">
                  {formData.images?.length || 0} photos
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('description')}
                className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition ${
                  activeTab === 'description'
                    ? 'border-primary-700 text-primary-800 bg-white rounded-t-xl shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>3. Description & Amenities</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* TAB 1: BASIC INFO & PRICING */}
              {activeTab === 'info' && (
                <div className="space-y-4">
                  {/* Property Type Switcher */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="block font-extrabold text-slate-800 text-[11px] uppercase tracking-wider">
                      Property / Project Type *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleProjectTypeChange('apartment')}
                        className={`p-3 rounded-xl border text-left transition flex items-center gap-3 ${
                          formData.projectType !== 'land'
                            ? 'border-primary-700 bg-white ring-2 ring-primary-600/20 shadow-sm'
                            : 'border-slate-200 bg-slate-100/60 hover:bg-white text-slate-500'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          formData.projectType !== 'land' ? 'bg-primary-700 text-gold' : 'bg-slate-200 text-slate-500'
                        }`}>
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block text-xs">
                            Residential / Apartment Project
                          </span>
                          <span className="text-[10px] text-slate-500">
                            G+9 Towers, Land Share Flats, Ready Apartments
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleProjectTypeChange('land')}
                        className={`p-3 rounded-xl border text-left transition flex items-center gap-3 ${
                          formData.projectType === 'land'
                            ? 'border-amber-600 bg-white ring-2 ring-amber-500/25 shadow-sm'
                            : 'border-slate-200 bg-slate-100/60 hover:bg-white text-slate-500'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          formData.projectType === 'land' ? 'bg-gold text-slate-900' : 'bg-slate-200 text-slate-500'
                        }`}>
                          <Compass className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block text-xs">
                            Land / Plot Project for Sale
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Residential Plots, Commercial Land, Investment Land
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {formData.projectType === 'land' ? 'Land Project Title *' : 'Project Title *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                        placeholder={formData.projectType === 'land' ? 'Purbachal Green Valley Plot' : 'Rose Garden'}
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Title (Bengali)</label>
                      <input
                        type="text"
                        value={formData.titleBn}
                        onChange={e => setFormData({ ...formData, titleBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                        placeholder={formData.projectType === 'land' ? 'পূর্বাচল গ্রীন ভ্যালি প্লট' : 'রোজ গার্ডেন'}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category</label>
                      <select
                        value={formData.category}
                        onChange={e => {
                          const cat = e.target.value;
                          let nextStatus = formData.status;
                          if (cat === 'Ready Flats') nextStatus = 'Ready';
                          else if (cat === 'Upcoming Projects') nextStatus = 'Upcoming';
                          else if (cat === 'Land Share Flats' && (nextStatus === 'Ready' || nextStatus === 'Upcoming')) {
                            nextStatus = 'Ongoing';
                          }
                          setFormData({ ...formData, category: cat, status: nextStatus });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                      >
                        {formData.projectType === 'land' ? (
                          <>
                            <option value="Land Projects">Land Projects</option>
                            <option value="Residential Plot">Residential Plot</option>
                            <option value="Commercial Land">Commercial Land</option>
                            <option value="Industrial / Agro Land">Industrial / Agro Land</option>
                          </>
                        ) : (
                          <>
                            <option value="Land Share Flats">Land Share Flats</option>
                            <option value="Ready Flats">Ready Flats</option>
                            <option value="Upcoming Projects">Upcoming Projects</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Status</label>
                      <select
                        value={formData.status}
                        onChange={e => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                      >
                        {formData.projectType === 'land' ? (
                          <>
                            <option value="Available">Available</option>
                            <option value="Ongoing">Ongoing</option>
                            <option value="Upcoming">Upcoming</option>
                            <option value="Ready">Ready</option>
                            <option value="Sold Out">Sold Out</option>
                          </>
                        ) : (
                          <>
                            <option value="Ongoing">Ongoing</option>
                            <option value="Upcoming">Upcoming</option>
                            <option value="Ready">Ready</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {formData.projectType === 'land' ? 'Site Readiness (%)' : 'Progress (%)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.progressPercentage}
                        onChange={e => setFormData({ ...formData, progressPercentage: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Location (English)</label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                        placeholder={formData.projectType === 'land' ? 'Sector 18, Purbachal New Town, Dhaka' : 'Eastern Road, North Badda, Dhaka-1212'}
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Location (Bengali)</label>
                      <input
                        type="text"
                        value={formData.locationBn}
                        onChange={e => setFormData({ ...formData, locationBn: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                        placeholder="লোকেশন (বাংলায়)..."
                      />
                    </div>
                  </div>

                  {/* GOOGLE MAPS LOCATION (ALL PROJECT CATEGORIES) */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-primary-700" />
                      <span>Google Location Link (Google Maps URL)</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={formData.googleMapUrl || ''}
                        onChange={e => setFormData({ ...formData, googleMapUrl: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 font-mono text-[11px] focus:outline-none focus:border-primary-600"
                        placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/place/..."
                      />
                      {formData.googleMapUrl && (
                        <a
                          href={formData.googleMapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 rounded-xl bg-emerald-50 text-primary-800 border border-emerald-200 font-bold hover:bg-emerald-100 transition flex items-center gap-1 shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Test Map</span>
                        </a>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Open Google Maps, click Share → Copy link, and paste it here so buyers can open exact GPS directions.
                    </p>
                  </div>

                  {formData.projectType === 'land' ? (
                    <>
                      {/* LAND-SPECIFIC DIMENSIONS */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Land Area / Size *</label>
                          <input
                            type="text"
                            value={formData.landArea}
                            onChange={e => setFormData({ ...formData, landArea: e.target.value, apartmentSize: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="5 Katha / 10 Decimal"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Plot / Block / Dag Info</label>
                          <input
                            type="text"
                            value={formData.plotNumber}
                            onChange={e => setFormData({ ...formData, plotNumber: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="Plot 12, Block B"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Available Plots / Shares</label>
                          <input
                            type="number"
                            min="1"
                            value={formData.totalUnits}
                            onChange={e => setFormData({ ...formData, totalUnits: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Front Road Width</label>
                          <input
                            type="text"
                            value={formData.roadWidth}
                            onChange={e => setFormData({ ...formData, roadWidth: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="25 Feet Wide Road"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Facing / Corner</label>
                          <input
                            type="text"
                            value={formData.facing}
                            onChange={e => setFormData({ ...formData, facing: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="South-East Facing"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Land Zoning / Type</label>
                          <input
                            type="text"
                            value={formData.landCategory}
                            onChange={e => setFormData({ ...formData, landCategory: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="Residential / Commercial"
                          />
                        </div>
                      </div>

                      {/* LAND PRICING */}
                      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                        <h4 className="font-bold text-slate-800 flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-amber-700" />
                          <span>Land Valuation & Payment Options (BDT)</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">Total Land Price (BDT) *</label>
                            <input
                              type="number"
                              value={formData.estimatedTotalCost}
                              onChange={e => setFormData({ ...formData, estimatedTotalCost: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                            />
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                              Per Unit Price (BDT)
                            </label>
                            <div className="flex gap-1.5">
                              <input
                                type="number"
                                value={formData.perUnitPrice || 0}
                                onChange={e => setFormData({ ...formData, perUnitPrice: e.target.value })}
                                placeholder="e.g. 1700000"
                                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                              />
                              <select
                                value={formData.priceUnit || 'Katha'}
                                onChange={e => setFormData({ ...formData, priceUnit: e.target.value })}
                                className="w-24 px-2 py-2 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 focus:outline-none focus:border-primary-600"
                              >
                                <option value="Katha">Katha (কাঠা)</option>
                                <option value="Satak">Satak (শতক)</option>
                              </select>
                            </div>
                            <span className="text-[10px] text-slate-400">Price per Katha or Satak</span>
                          </div>

                          <div>
                            <label className="block font-semibold text-slate-600 mb-1">
                              Booking Money (Optional)
                            </label>
                            <input
                              type="number"
                              value={formData.landSharePrice}
                              onChange={e => setFormData({ ...formData, landSharePrice: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                            />
                            <span className="text-[10px] text-slate-400">Set 0 for full cash sale</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                          <div>
                            <label className="block font-semibold text-slate-600 mb-1">
                              Development / Utility Charge
                            </label>
                            <input
                              type="number"
                              value={formData.estimatedConstructionCost}
                              onChange={e => setFormData({ ...formData, estimatedConstructionCost: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                            />
                            <span className="text-[10px] text-slate-400">Set 0 if included</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Registry / Handover Time</label>
                          <input
                            type="text"
                            value={formData.constructionPeriod}
                            onChange={e => setFormData({ ...formData, constructionPeriod: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="Immediate Registry"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Boundary / Readiness Status</label>
                          <input
                            type="text"
                            value={formData.pilingStatus}
                            onChange={e => setFormData({ ...formData, pilingStatus: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="Boundary Wall & Demarcation Done"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* READY FLAT SPECIFIC OPTIONS */}
                      {formData.category === 'Ready Flats' && (
                        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                          <h4 className="font-bold text-emerald-950 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary-700" />
                            <span>Ready Flat Specific Details (Floor & Condition Type)</span>
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                Flat Floor (কোন তলা) *
                              </label>
                              <input
                                type="text"
                                value={formData.unitFloor || ''}
                                onChange={e => setFormData({ ...formData, unitFloor: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                                placeholder="e.g. 4th Floor / 6th Floor (South)"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                Flat Type / Condition (ফ্ল্যাটের ধরন) *
                              </label>
                              <select
                                value={formData.flatCondition || 'Intake'}
                                onChange={e => setFormData({ ...formData, flatCondition: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600 font-medium"
                              >
                                {FLAT_CONDITIONS.map(opt => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.labelAdmin}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* APARTMENT-SPECIFIC FIELDS */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Apartment Size</label>
                          <input
                            type="text"
                            value={formData.apartmentSize}
                            onChange={e => setFormData({ ...formData, apartmentSize: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="1,250 SFT"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {formData.category === 'Ready Flats' ? 'Building Height' : 'Floors'}
                          </label>
                          <input
                            type="text"
                            value={formData.floors}
                            onChange={e => setFormData({ ...formData, floors: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="G+9"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {formData.category === 'Ready Flats' ? 'Available Units' : 'Total Units'}
                          </label>
                          <input
                            type="number"
                            value={formData.totalUnits}
                            onChange={e => setFormData({ ...formData, totalUnits: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="63"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                        <h4 className="font-bold text-slate-800 flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-primary-700" />
                          <span>
                            {formData.category === 'Ready Flats'
                              ? 'Ready Flat Pricing Breakdown (BDT)'
                              : 'Transparent Cost & Pricing Breakdown (BDT)'}
                          </span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {formData.category === 'Ready Flats' ? (
                            <>
                              <div>
                                <label className="block font-semibold text-slate-700 mb-1">Total Flat Price (BDT) *</label>
                                <input
                                  type="number"
                                  value={formData.estimatedTotalCost}
                                  onChange={e => setFormData({ ...formData, estimatedTotalCost: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                                />
                              </div>

                              <div>
                                <label className="block font-semibold text-slate-600 mb-1">Booking Money (Optional)</label>
                                <input
                                  type="number"
                                  value={formData.landSharePrice}
                                  onChange={e => setFormData({ ...formData, landSharePrice: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                                />
                              </div>

                              <div>
                                <label className="block font-semibold text-slate-600 mb-1">Parking / Utility (Optional)</label>
                                <input
                                  type="number"
                                  value={formData.estimatedConstructionCost}
                                  onChange={e => setFormData({ ...formData, estimatedConstructionCost: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                                />
                              </div>
                            </>
                          ) : (
                            <>
                              <div>
                                <label className="block font-semibold text-slate-600 mb-1">Land Share Price</label>
                                <input
                                  type="number"
                                  value={formData.landSharePrice}
                                  onChange={e => setFormData({ ...formData, landSharePrice: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                                />
                              </div>

                              <div>
                                <label className="block font-semibold text-slate-600 mb-1">Est. Construction Cost</label>
                                <input
                                  type="number"
                                  value={formData.estimatedConstructionCost}
                                  onChange={e => setFormData({ ...formData, estimatedConstructionCost: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                                />
                              </div>

                              <div>
                                <label className="block font-semibold text-slate-600 mb-1">Est. Total Cost</label>
                                <input
                                  type="number"
                                  value={formData.estimatedTotalCost}
                                  onChange={e => setFormData({ ...formData, estimatedTotalCost: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary-600"
                                />
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Bedrooms</label>
                          <input
                            type="number"
                            value={formData.bedrooms}
                            onChange={e => setFormData({ ...formData, bedrooms: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Bathrooms</label>
                          <input
                            type="number"
                            value={formData.bathrooms}
                            onChange={e => setFormData({ ...formData, bathrooms: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Balconies</label>
                          <input
                            type="number"
                            value={formData.balconies}
                            onChange={e => setFormData({ ...formData, balconies: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Lifts</label>
                          <input
                            type="number"
                            value={formData.lifts}
                            onChange={e => setFormData({ ...formData, lifts: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Construction Period</label>
                          <input
                            type="text"
                            value={formData.constructionPeriod}
                            onChange={e => setFormData({ ...formData, constructionPeriod: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="30 Months"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Piling Status</label>
                          <input
                            type="text"
                            value={formData.pilingStatus}
                            onChange={e => setFormData({ ...formData, pilingStatus: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                            placeholder="136 Piles Cast, 13 Remaining"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 2: IMAGES & MEDIA (THUMBNAIL + GALLERY + FLOOR PLANS) */}
              {activeTab === 'media' && (
                <div className="space-y-8">
                  {/* SECTION 1: THUMBNAIL COVER IMAGE */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                          <Star className="w-4 h-4 text-gold fill-gold" />
                          <span>Main Thumbnail Cover Image</span>
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          This is the primary image shown on the Homepage cards, Project Listing cards, and social share links.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          ref={thumbnailInputRef}
                          accept="image/*"
                          onChange={handleThumbnailUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingThumbnail}
                          onClick={() => thumbnailInputRef.current?.click()}
                          className="px-3 py-2 rounded-xl font-bold bg-primary-700 text-white hover:bg-primary-800 transition flex items-center gap-1.5 shadow-sm"
                        >
                          {uploadingThumbnail ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{uploadingThumbnail ? 'Uploading...' : 'Upload Cover Photo'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                      {/* Image Preview Box */}
                      <div className="sm:col-span-1">
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-200 border-2 border-slate-300 shadow-inner group">
                          {formData.thumbnail ? (
                            <img
                              src={formData.thumbnail}
                              alt="Thumbnail Preview"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                              <ImageIcon className="w-8 h-8 mb-1 stroke-1" />
                              <span className="text-[10px]">No Thumbnail Selected</span>
                            </div>
                          )}
                          {formData.thumbnail && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-bold bg-black/70 text-white backdrop-blur-sm">
                              Current Cover
                            </span>
                          )}
                        </div>
                      </div>

                      {/* URL or Direct Link Input */}
                      <div className="sm:col-span-2 space-y-2">
                        <label className="block font-bold text-slate-700">Cover Image URL / Path</label>
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                            <input
                              type="text"
                              value={formData.thumbnail}
                              onChange={e => setFormData({ ...formData, thumbnail: e.target.value })}
                              placeholder="/projects/rose_garden_main.jpg or https://..."
                              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-[11px] focus:outline-none focus:border-primary-600"
                            />
                          </div>
                          {formData.thumbnail && (
                            <button
                              type="button"
                              onClick={() => setFormData({ ...formData, thumbnail: '' })}
                              className="px-2.5 py-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 border border-slate-200 transition"
                              title="Clear Thumbnail"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Tip: You can either click "Upload Cover Photo" to pick an image from your device or paste an image URL directly.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: PROJECT DETAILED VIEWS IMAGES (GALLERY) */}
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                          <Layers className="w-4 h-4 text-primary-700" />
                          <span>Project Detailed Views Images (Gallery Slider & Lightbox)</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gold/20 text-slate-800">
                            {formData.images?.length || 0} Photos
                          </span>
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          These images appear in the photo gallery slider, thumbnail carousel, and full-screen view on the project details page.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          ref={galleryInputRef}
                          accept="image/*"
                          multiple
                          onChange={handleGalleryUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingGallery}
                          onClick={() => galleryInputRef.current?.click()}
                          className="px-3.5 py-2 rounded-xl font-bold bg-emerald-luxury text-white hover:bg-emerald-800 transition flex items-center gap-1.5 shadow"
                        >
                          {uploadingGallery ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5 text-gold" />
                          )}
                          <span>{uploadingGallery ? 'Uploading...' : 'Upload Device Photos'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Add Image by URL Bar */}
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={newGalleryUrl}
                          onChange={e => setNewGalleryUrl(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddGalleryUrl();
                            }
                          }}
                          placeholder="Paste image URL or /projects/photo.jpg to add to gallery..."
                          className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[11px] focus:outline-none focus:border-primary-600 focus:bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddGalleryUrl}
                        className="px-4 py-2 rounded-xl font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Gallery</span>
                      </button>
                    </div>

                    {/* Gallery Cards Grid */}
                    {(!formData.images || formData.images.length === 0) ? (
                      <div className="py-12 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-2">
                        <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
                        <p className="font-bold text-slate-600">No detailed view images added yet.</p>
                        <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                          Click <strong>"Upload Device Photos"</strong> to select multiple photos from your computer, or paste image URLs above.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {formData.images.map((imgUrl, idx) => {
                          const isThumb = formData.thumbnail === imgUrl;
                          return (
                            <div
                              key={idx}
                              className={`relative rounded-2xl border overflow-hidden transition group bg-white shadow-sm flex flex-col ${
                                isThumb ? 'border-primary-600 ring-2 ring-primary-600/20' : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {/* Image Preview Container */}
                              <div className="relative aspect-video bg-slate-100 overflow-hidden">
                                <img
                                  src={imgUrl}
                                  alt={`Gallery photo ${idx + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                  onError={(e) => {
                                    e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80';
                                  }}
                                />

                                {/* Index Badge */}
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/70 text-white backdrop-blur-sm">
                                  #{idx + 1}
                                </span>

                                {/* Main Cover Star Badge */}
                                {isThumb && (
                                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-gold text-slate-900 shadow-md flex items-center gap-1">
                                    <Star className="w-3 h-3 fill-slate-900" />
                                    <span>Cover</span>
                                  </span>
                                )}
                              </div>

                              {/* Card Actions & URL */}
                              <div className="p-3 bg-white space-y-2 flex-1 flex flex-col justify-between">
                                <input
                                  type="text"
                                  value={imgUrl}
                                  onChange={e => {
                                    const nextImages = [...formData.images];
                                    nextImages[idx] = e.target.value;
                                    setFormData({ ...formData, images: nextImages });
                                  }}
                                  className="w-full px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-mono text-slate-600 bg-slate-50 focus:bg-white focus:outline-none focus:border-primary-600"
                                  title="Edit URL"
                                />

                                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                                  {/* Set as Thumbnail Button */}
                                  <button
                                    type="button"
                                    onClick={() => handleSetAsThumbnail(imgUrl)}
                                    className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition ${
                                      isThumb
                                        ? 'bg-gold/20 text-slate-800 cursor-default'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                                    title="Set as main project thumbnail"
                                  >
                                    <Star className={`w-3 h-3 ${isThumb ? 'fill-gold text-gold' : 'text-slate-400'}`} />
                                    <span>{isThumb ? 'Current Cover' : 'Make Cover'}</span>
                                  </button>

                                  {/* Reorder and Delete controls */}
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => handleMoveGalleryImage(idx, -1)}
                                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20"
                                      title="Move Left"
                                    >
                                      <ChevronLeft className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === formData.images.length - 1}
                                      onClick={() => handleMoveGalleryImage(idx, 1)}
                                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-20"
                                      title="Move Right"
                                    >
                                      <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveGalleryImage(idx)}
                                      className="p-1 rounded-md text-red-500 hover:text-red-700 hover:bg-red-50 transition ml-1"
                                      title="Remove from gallery"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* SECTION 3: FLOOR PLANS & ARCHITECTURAL DRAWINGS */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-primary-700" />
                          <span>
                            {formData.projectType === 'land'
                              ? 'Land Layout Maps & Mouza / Plot Plans'
                              : 'Floor Plans & Architectural Drawings'}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                            {formData.floorPlans?.length || 0} Drawings
                          </span>
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {formData.projectType === 'land'
                            ? 'Mouza maps, plot demarcation layouts, and road access diagrams displayed on the project details page.'
                            : 'Blueprints, CAD drawings, and plot maps displayed in the Floor Plans tab on the project details page.'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddFloorPlan}
                        className="px-3.5 py-1.5 rounded-xl font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition flex items-center gap-1.5 shadow-sm text-xs"
                      >
                        <Plus className="w-3.5 h-3.5 text-primary-700" />
                        <span>{formData.projectType === 'land' ? 'Add Plot / Mouza Map' : 'Add Floor Plan'}</span>
                      </button>
                    </div>

                    {(!formData.floorPlans || formData.floorPlans.length === 0) ? (
                      <div className="py-6 text-center text-slate-400 text-xs">
                        No floor plans configured. Click "Add Floor Plan" to attach drawings.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {formData.floorPlans.map((fp, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                          >
                            {/* Drawing Image Preview */}
                            <div className="sm:col-span-3">
                              <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-100 border border-slate-200 group">
                                {fp.image ? (
                                  <img
                                    src={fp.image}
                                    alt={fp.name || 'Floor Plan'}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.src = 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=400&q=80';
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-[10px]">
                                    <ImageIcon className="w-6 h-6 stroke-1 mb-1" />
                                    <span>No Drawing</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Plan Details & Upload */}
                            <div className="sm:col-span-8 space-y-2">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Plan Title / Name</label>
                                  <input
                                    type="text"
                                    value={fp.name || ''}
                                    onChange={e => handleUpdateFloorPlan(idx, 'name', e.target.value)}
                                    placeholder="e.g. Typical Floor Plan (1st to 9th Floor)"
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-primary-600"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Unit Specs / Dimensions</label>
                                  <input
                                    type="text"
                                    value={fp.specs || ''}
                                    onChange={e => handleUpdateFloorPlan(idx, 'specs', e.target.value)}
                                    placeholder="e.g. 1,250 SFT | 3 Bed, 3 Bath, 2 Balcony"
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-primary-600"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={fp.image || ''}
                                  onChange={e => handleUpdateFloorPlan(idx, 'image', e.target.value)}
                                  placeholder="Floor plan image URL or /projects/drawing.jpg"
                                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-mono focus:outline-none focus:border-primary-600"
                                />

                                <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] flex items-center gap-1 transition">
                                  {uploadingFloorPlanIdx === idx ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Upload className="w-3 h-3" />
                                  )}
                                  <span>{uploadingFloorPlanIdx === idx ? 'Uploading...' : 'Upload'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={e => {
                                      const file = e.target.files?.[0];
                                      if (file) handleFloorPlanUpload(idx, file);
                                    }}
                                  />
                                </label>
                              </div>
                            </div>

                            {/* Remove Plan */}
                            <div className="sm:col-span-1 text-right sm:text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveFloorPlan(idx)}
                                className="p-2 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition"
                                title="Delete Floor Plan"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: DESCRIPTION & AMENITIES */}
              {activeTab === 'description' && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {formData.projectType === 'land'
                        ? 'Land Features & Facilities (Comma separated)'
                        : 'Amenities & Facilities (Comma separated)'}
                    </label>
                    <input
                      type="text"
                      value={formData.amenities}
                      onChange={e => setFormData({ ...formData, amenities: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                      placeholder={
                        formData.projectType === 'land'
                          ? '25ft Paved Road, Electricity & Gas Ready, Boundary Wall, Flood-Free High Land'
                          : '2 Lifts, Substation, CCTV, Generator Backup, Underground Reservoir'
                      }
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Separate each feature with a comma. They will be rendered as luxury feature badges on the details page.
                    </p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Project Overview (English)</label>
                    <textarea
                      rows="4"
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600 resize-none text-xs leading-relaxed"
                      placeholder="Comprehensive project description explaining location, ownership security, and key highlights..."
                    ></textarea>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Project Overview (Bengali)</label>
                    <textarea
                      rows="4"
                      value={formData.descriptionBn}
                      onChange={e => setFormData({ ...formData, descriptionBn: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600 resize-none text-xs leading-relaxed"
                      placeholder="প্রকল্পের বিস্তারিত বিবরণ (বাংলায়)..."
                    ></textarea>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {formData.projectType === 'land' ? 'Authority / Zoning Approval' : 'RAJUK Approval'}
                      </label>
                      <input
                        type="text"
                        value={formData.rajukApproval}
                        onChange={e => setFormData({ ...formData, rajukApproval: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                        placeholder={formData.projectType === 'land' ? 'RAJUK / Pourashava Approved Zoning' : 'Approved for G+9 Multi-Storey'}
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {formData.projectType === 'land' ? 'Deed & Mutation Status' : 'Legal Status'}
                      </label>
                      <input
                        type="text"
                        value={formData.legalStatus}
                        onChange={e => setFormData({ ...formData, legalStatus: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                        placeholder="Direct Registration & Mutation"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {formData.projectType === 'land' ? 'Elevation / Soil' : 'Soil Test'}
                      </label>
                      <input
                        type="text"
                        value={formData.soilTest}
                        onChange={e => setFormData({ ...formData, soilTest: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-primary-600"
                        placeholder={formData.projectType === 'land' ? 'High & Flood-Free Land' : 'Certified & Completed'}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer with Actions */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <div className="text-[11px] text-slate-400">
                  {activeTab === 'info' && (formData.projectType === 'land' ? 'Step 1 of 3: Land details & pricing' : 'Step 1 of 3: Building details & pricing')}
                  {activeTab === 'media' && `Step 2 of 3: Images & drawings (${formData.images?.length || 0} gallery photos)`}
                  {activeTab === 'description' && 'Step 3 of 3: Text & legal approvals'}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                  >
                    Cancel
                  </button>

                  {activeTab !== 'description' ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeTab === 'info') setActiveTab('media');
                        else if (activeTab === 'media') setActiveTab('description');
                      }}
                      className="px-4 py-2 rounded-xl font-bold bg-slate-800 text-white hover:bg-slate-900 transition flex items-center gap-1.5"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl font-bold text-slate-900 bg-gold hover:bg-gold-400 transition shadow flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Project</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
