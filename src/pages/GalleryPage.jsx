import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Images, Search, Heart, Trash2, Download, Sliders, FolderPlus,
  Grid, List, CheckSquare, Square, X, Camera, Edit3
} from 'lucide-react';
import { useGalleryStore } from '../stores/galleryStore';
import { useEditorStore } from '../stores/editorStore';
import { bulkDownloadPhotos } from '../services/exportService';
import ExportModal from '../components/export/ExportModal';

const ORGANIZERS = [
  { id: 'all', label: 'All Photos' },
  { id: 'recent', label: 'Recent' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'selfies', label: 'Selfies' },
  { id: 'edited', label: 'Edited' },
  { id: 'ar', label: 'AR Photos' }
];

export default function GalleryPage() {
  const navigate = useNavigate();
  const {
    photos, albums, storageInfo,
    patchPhoto, removePhoto, removeBulkPhotos, clearGallery, addAlbum
  } = useGalleryStore();
  const openInEditor = useEditorStore((s) => s.openPhoto);

  const [filterCat, setFilterCat] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'name'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewerPhoto, setViewerPhoto] = useState(null);
  const [exportPhoto, setExportPhoto] = useState(null);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [editingNameId, setEditingNameId] = useState(null);
  const [renameVal, setRenameVal] = useState('');

  const filtered = photos
    .filter((p) => {
      if (filterCat === 'favorites' && !p.isFavorite) return false;
      if (filterCat === 'selfies' && !p.isSelfie) return false;
      if (filterCat === 'edited' && !p.isEdited) return false;
      if (filterCat === 'ar' && !p.hasAR) return false;
      if (filterCat.startsWith('alb_') && p.albumId !== filterCat) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.filterName.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const displayed = filterCat === 'recent' ? filtered.slice(0, 12) : filtered;

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkDownload = async () => {
    const targets = photos.filter((p) => selectedIds.includes(p.id));
    await bulkDownloadPhotos(targets);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    await removeBulkPhotos(selectedIds);
    setSelectedIds([]);
    setSelectMode(false);
  };

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!newAlbumName.trim()) return;
    await addAlbum(newAlbumName.trim());
    setNewAlbumName('');
  };

  const handleSaveRename = async (id) => {
    if (renameVal.trim()) {
      await patchPhoto(id, { name: renameVal.trim() });
    }
    setEditingNameId(null);
  };

  const usedMB = ((storageInfo.usageBytes || 0) / (1024 * 1024)).toFixed(1);

  return (
    <div className="page-scroll">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Images size={24} color="var(--accent-color)" />
            Digital Photo Gallery
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginTop: 2 }}>
            {photos.length} local photos • Stored privately in IndexedDB ({usedMB} MB used)
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${selectMode ? 'btn-primary' : ''}`}
            onClick={() => {
              setSelectMode(!selectMode);
              setSelectedIds([]);
            }}
          >
            <CheckSquare size={16} /> {selectMode ? `Selected (${selectedIds.length})` : 'Select'}
          </button>

          {selectMode && selectedIds.length > 0 && (
            <>
              <button type="button" className="btn btn-primary" onClick={handleBulkDownload}>
                <Download size={16} /> Download ({selectedIds.length})
              </button>
              <button type="button" className="btn btn-danger" onClick={handleBulkDelete}>
                <Trash2 size={16} /> Delete
              </button>
            </>
          )}

          {photos.length > 0 && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (window.confirm('Clear all locally stored photos?')) clearGallery();
              }}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Organizer Pills & Albums */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '0.9rem', alignItems: 'center' }}>
        {ORGANIZERS.map((org) => (
          <button
            key={org.id}
            type="button"
            className={`btn ${filterCat === org.id ? 'btn-primary' : ''}`}
            style={{ borderRadius: 999, padding: '0.35rem 0.85rem', fontSize: '0.78rem' }}
            onClick={() => setFilterCat(org.id)}
          >
            {org.label}
          </button>
        ))}

        {albums.map((alb) => (
          <button
            key={alb.id}
            type="button"
            className={`btn ${filterCat === alb.id ? 'btn-primary' : ''}`}
            style={{ borderRadius: 999, padding: '0.35rem 0.85rem', fontSize: '0.78rem' }}
            onClick={() => setFilterCat(alb.id)}
          >
            📁 {alb.name}
          </button>
        ))}

        <form onSubmit={handleCreateAlbum} style={{ display: 'inline-flex', gap: 4, marginLeft: 'auto' }}>
          <input
            type="text"
            placeholder="New album..."
            value={newAlbumName}
            onChange={(e) => setNewAlbumName(e.target.value)}
            className="input-field"
            style={{ width: 130, padding: '0.35rem 0.6rem', fontSize: '0.78rem' }}
          />
          <button type="submit" className="btn" style={{ padding: '0.35rem 0.6rem' }} aria-label="Create album">
            <FolderPlus size={15} />
          </button>
        </form>
      </div>

      {/* Search, Sort & View Controls */}
      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 300 }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="search"
            placeholder="Search by name or filter..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{ paddingLeft: 30 }}
          />
        </div>

        <select
          className="input-field"
          style={{ width: 'auto' }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort photos"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Name (A-Z)</option>
        </select>

        <div style={{ display: 'flex', gap: 4 }}>
          <button type="button" className={`btn-icon ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')} aria-label="Grid view">
            <Grid size={16} />
          </button>
          <button type="button" className={`btn-icon ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')} aria-label="List view">
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Photos Grid / List */}
      {displayed.length === 0 ? (
        <div className="empty-gallery">
          <Camera size={44} color="var(--text-muted)" />
          <h3>No Photos Found</h3>
          <p style={{ fontSize: '0.85rem' }}>Capture photos in the Camera Studio or import one in the Editor.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/camera')}>
            <Camera size={16} /> Open Camera
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid-cards' : ''} style={viewMode === 'list' ? { display: 'flex', flexDirection: 'column', gap: '0.6rem' } : undefined}>
          {displayed.map((photo) => {
            const isSel = selectedIds.includes(photo.id);
            return (
              <div
                key={photo.id}
                className="card"
                style={{
                  padding: viewMode === 'list' ? '0.6rem' : '0.5rem',
                  display: 'flex',
                  flexDirection: viewMode === 'list' ? 'row' : 'column',
                  alignItems: viewMode === 'list' ? 'center' : 'stretch',
                  gap: '0.6rem',
                  borderColor: isSel ? 'var(--accent-color)' : undefined,
                  cursor: 'pointer'
                }}
                onClick={() => (selectMode ? toggleSelect(photo.id) : setViewerPhoto(photo))}
              >
                <div style={{ position: 'relative', width: viewMode === 'list' ? 84 : '100%', aspectRatio: '1 / 1', borderRadius: 10, overflow: 'hidden', background: '#000', flexShrink: 0 }}>
                  <img src={photo.thumbUrl || photo.dataUrl} alt={photo.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                  {selectMode && (
                    <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(0,0,0,0.65)', borderRadius: 6, padding: 2 }}>
                      {isSel ? <CheckSquare size={18} color="var(--accent-color)" /> : <Square size={18} color="#fff" />}
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ position: 'absolute', top: 6, right: 6, width: 28, height: 28, minBlockSize: 28, minInlineSize: 28, background: 'rgba(0,0,0,0.55)' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      patchPhoto(photo.id, { isFavorite: !photo.isFavorite });
                    }}
                    aria-label="Favorite photo"
                  >
                    <Heart size={14} fill={photo.isFavorite ? '#f43f5e' : 'none'} color={photo.isFavorite ? '#f43f5e' : '#fff'} />
                  </button>
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  {editingNameId === photo.id ? (
                    <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={renameVal}
                        onChange={(e) => setRenameVal(e.target.value)}
                        className="input-field"
                        style={{ padding: '0.2rem 0.4rem', fontSize: '0.78rem' }}
                      />
                      <button type="button" className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleSaveRename(photo.id)}>
                        OK
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                      <strong style={{ fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{photo.name}</strong>
                      <button
                        type="button"
                        className="btn-icon"
                        style={{ width: 26, height: 26, minBlockSize: 26, minInlineSize: 26 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingNameId(photo.id);
                          setRenameVal(photo.name);
                        }}
                        aria-label="Rename photo"
                      >
                        <Edit3 size={12} />
                      </button>
                    </div>
                  )}
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {new Date(photo.createdAt).toLocaleDateString()} • {photo.filterName}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="btn"
                    style={{ flex: 1, padding: '0.3rem', fontSize: '0.74rem' }}
                    onClick={() => {
                      openInEditor(photo);
                      navigate('/editor');
                    }}
                  >
                    <Sliders size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '0.3rem 0.5rem' }}
                    onClick={() => setExportPhoto(photo)}
                    aria-label="Export photo"
                  >
                    <Download size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ padding: '0.3rem 0.5rem' }}
                    onClick={() => removePhoto(photo.id)}
                    aria-label="Delete photo"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Viewer */}
      {viewerPhoto && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Fullscreen Photo Viewer">
          <div className="modal-content" style={{ maxWidth: 820 }}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">{viewerPhoto.name}</h2>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {viewerPhoto.width} × {viewerPhoto.height}px • Filter: {viewerPhoto.filterName} • AR: {viewerPhoto.arFilterName}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {albums.length > 0 && (
                  <select
                    className="input-field"
                    style={{ width: 'auto', padding: '0.35rem 0.5rem', fontSize: '0.78rem' }}
                    value={viewerPhoto.albumId || ''}
                    onChange={(e) => patchPhoto(viewerPhoto.id, { albumId: e.target.value || null })}
                    aria-label="Assign to album"
                  >
                    <option value="">No Album</option>
                    {albums.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                )}
                <button type="button" className="btn-icon" onClick={() => setViewerPhoto(null)} aria-label="Close viewer">
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="modal-body">
              <img src={viewerPhoto.dataUrl} alt={viewerPhoto.name} style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 8 }} />
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  openInEditor(viewerPhoto);
                  setViewerPhoto(null);
                  navigate('/editor');
                }}
              >
                <Sliders size={16} /> Open in Editor
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setExportPhoto(viewerPhoto);
                  setViewerPhoto(null);
                }}
              >
                <Download size={16} /> Export & Download
              </button>
            </div>
          </div>
        </div>
      )}

      <ExportModal
        isOpen={Boolean(exportPhoto)}
        onClose={() => setExportPhoto(null)}
        photoDataUrl={exportPhoto?.dataUrl}
        filename={exportPhoto?.name || 'SnapStudio_Photo'}
      />
    </div>
  );
}
