'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import type { Product, ProductSpec } from '@/lib/types';
import s from './ProductForm.module.scss';

const CATEGORIES = [
  { value: 'raw-hair',  label: 'Raw Hair' },
  { value: 'bundles',   label: 'Bundles' },
  { value: 'closure',   label: 'Closure' },
  { value: 'frontal',   label: 'Frontal' },
  { value: 'tape-in',   label: 'Tape-In Extensions' },
  { value: 'clip-in',   label: 'Clip-In Extensions' },
  { value: 'wig',       label: 'Wig' },
  { value: 'other',     label: 'Other' },
];

const TEXTURES = [
  { value: 'straight',   label: 'Straight' },
  { value: 'wavy',       label: 'Wavy' },
  { value: 'curly',      label: 'Curly' },
  { value: 'kinky',      label: 'Kinky' },
  { value: 'deep-wave',  label: 'Deep Wave' },
  { value: 'loose-wave', label: 'Loose Wave' },
];

const COMMON_SIZES = ['8"', '10"', '12"', '14"', '16"', '18"', '20"', '22"', '24"', '26"', '28"', '30"'];

const COMMON_SPEC_KEYS = [
  'Wig Density', 'Cap Size', 'Elastic Band', 'Hair Length',
  'Wig Color', 'Wig Type', 'Lace Type', 'Lace Size',
  'Weight', 'Origin', 'Treatment', 'Shipping Time',
];

interface Props {
  mode: 'admin' | 'seller';
  product?: Product;
  backHref: string;
  onSubmit: (data: FormData) => Promise<void>;
}

export default function ProductForm({ mode, product, backHref, onSubmit }: Props) {
  const router = useRouter();

  // Basic fields
  const [title,           setTitle]           = useState(product?.title            || '');
  const [description,     setDescription]     = useState(product?.description      || '');
  const [category,        setCategory]        = useState(product?.category         || '');
  const [hairType,        setHairType]        = useState(product?.hairType         || 'human');
  const [texture,         setTexture]         = useState(product?.texture          || '');
  const [color,           setColor]           = useState(product?.color            || '');
  const [length,          setLength]          = useState(product?.length?.toString() || '');
  const [stock,           setStock]           = useState(product?.stock?.toString() || '');
  const [featured,        setFeatured]        = useState(product?.featured         || false);

  // Pricing
  const [price,           setPrice]           = useState(product?.price?.toString()            || '');
  const [compareAtPrice,  setCompareAtPrice]  = useState(product?.compareAtPrice?.toString()   || '');
  const [wholesalePrice,  setWholesalePrice]  = useState(product?.wholesalePrice?.toString()   || '');
  const [minWholesaleQty, setMinWholesaleQty] = useState(product?.minimumWholesaleQty?.toString() || '10');

  // Flash sale
  const [flashSaleEnabled, setFlashSaleEnabled] = useState(!!product?.flashSaleEndsAt);
  const [flashSaleEndsAt,  setFlashSaleEndsAt]  = useState(
    product?.flashSaleEndsAt
      ? new Date(product.flashSaleEndsAt).toISOString().slice(0, 16)
      : ''
  );

  // Sizes
  const [sizes,      setSizes]      = useState<string[]>(product?.sizes || []);
  const [customSize, setCustomSize] = useState('');

  // Specs
  const [specs, setSpecs] = useState<ProductSpec[]>(product?.specs || []);

  // Images
  const [existingImages, setExistingImages] = useState<string[]>(product?.images || []);
  const [newFiles,       setNewFiles]       = useState<File[]>([]);
  const [previews,       setPreviews]       = useState<string[]>([]);
  const [dragOver,       setDragOver]       = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [busy,    setBusy]    = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');

  // ── Image helpers ──────────────────────────────────────────────────────────
  const addFiles = useCallback((files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/'));
    const combined = [...newFiles, ...arr].slice(0, 5 - existingImages.length);
    setNewFiles(combined);
    setPreviews(combined.map(f => URL.createObjectURL(f)));
  }, [newFiles, existingImages.length]);

  function removeExisting(idx: number) {
    setExistingImages(prev => prev.filter((_, i) => i !== idx));
  }
  function removeNew(idx: number) {
    const updated = newFiles.filter((_, i) => i !== idx);
    setNewFiles(updated);
    setPreviews(updated.map(f => URL.createObjectURL(f)));
  }

  // ── Size helpers ───────────────────────────────────────────────────────────
  function toggleSize(sz: string) {
    setSizes(prev => prev.includes(sz) ? prev.filter(x => x !== sz) : [...prev, sz]);
  }
  function addCustomSize() {
    const trimmed = customSize.trim();
    if (trimmed && !sizes.includes(trimmed)) {
      setSizes(prev => [...prev, trimmed]);
    }
    setCustomSize('');
  }

  // ── Spec helpers ───────────────────────────────────────────────────────────
  function addSpec() {
    setSpecs(prev => [...prev, { key: '', value: '' }]);
  }
  function updateSpec(i: number, field: 'key' | 'value', val: string) {
    setSpecs(prev => prev.map((sp, idx) => idx === i ? { ...sp, [field]: val } : sp));
  }
  function removeSpec(i: number) {
    setSpecs(prev => prev.filter((_, idx) => idx !== i));
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title || !description || !category || !texture || !color || !price || !stock) {
      setError('Please fill in all required fields.');
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title',       title);
      fd.append('description', description);
      fd.append('category',    category);
      fd.append('hairType',    hairType);
      fd.append('texture',     texture);
      fd.append('color',       color);
      fd.append('price',       price);
      fd.append('stock',       stock);
      if (length)           fd.append('length',             length);
      if (compareAtPrice)   fd.append('compareAtPrice',     compareAtPrice);
      if (wholesalePrice)   fd.append('wholesalePrice',     wholesalePrice);
      if (minWholesaleQty)  fd.append('minimumWholesaleQty', minWholesaleQty);
      if (flashSaleEnabled && flashSaleEndsAt) fd.append('flashSaleEndsAt', flashSaleEndsAt);
      if (mode === 'admin') fd.append('featured', String(featured));

      sizes.forEach(sz => fd.append('sizes', sz));

      const validSpecs = specs.filter(sp => sp.key.trim() && sp.value.trim());
      if (validSpecs.length) fd.append('specs', JSON.stringify(validSpecs));

      existingImages.forEach(url => fd.append('existingImages', url));
      newFiles.forEach(f => fd.append('images', f));

      await onSubmit(fd);
      setSuccess(product ? 'Product updated successfully!' : 'Product created successfully!');
      setTimeout(() => router.push(backHref), 1200);
    } catch (ex: any) {
      setError(ex.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const totalImages = existingImages.length + newFiles.length;

  return (
    <div className={s.page}>
      <button className={s.back} onClick={() => router.push(backHref)}>
        ← Back
      </button>

      <div className={s.header}>
        <h1 className={s.title}>
          {product ? 'Edit Product' : 'New Product Listing'}
        </h1>
        <p className={s.subtitle}>
          {mode === 'admin'
            ? product ? 'Update this product listing' : 'Create a product — it goes live immediately'
            : product ? 'Update your listing' : 'Submit a listing for admin review before it goes live'
          }
        </p>
      </div>

      {mode === 'seller' && !product && (
        <div className={s.pendingNotice}>
          <span className={s.pendingIcon}>⏳</span>
          <div>
            <strong>Review process:</strong> Your listing will be reviewed by our team before it appears in the store.
            You&apos;ll be notified of the decision within 24 hours.
          </div>
        </div>
      )}

      {error   && <div className={s.error}>⚠️ {error}</div>}
      {success && <div className={s.success}>✅ {success}</div>}

      <form onSubmit={handleSubmit}>
        <div className={s.layout}>

          {/* ── LEFT COLUMN ── */}
          <div>

            {/* Basic Info */}
            <div className={s.card}>
              <h2 className={s.cardTitle}>Basic Information</h2>

              <div className={s.field}>
                <label className={s.label}>Title <span className={s.required}>*</span></label>
                <input className={s.input} value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Deep Wave 100% Virgin Human Hair Curly Bundles" required />
              </div>

              <div className={s.field}>
                <label className={s.label}>Description <span className={s.required}>*</span></label>
                <textarea className={s.textarea} value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="Describe the hair — source, quality, treatment, how to care for it…" required />
              </div>

              <div className={s.row}>
                <div className={s.field}>
                  <label className={s.label}>Category <span className={s.required}>*</span></label>
                  <select className={s.select} value={category} onChange={e => setCategory(e.target.value)} required>
                    <option value="">Select category…</option>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div className={s.field}>
                  <label className={s.label}>Texture <span className={s.required}>*</span></label>
                  <select className={s.select} value={texture} onChange={e => setTexture(e.target.value)} required>
                    <option value="">Select texture…</option>
                    {TEXTURES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
              </div>

              <div className={s.row}>
                <div className={s.field}>
                  <label className={s.label}>Color <span className={s.required}>*</span></label>
                  <input className={s.input} value={color} onChange={e => setColor(e.target.value)}
                    placeholder="e.g. Natural Black, Ombre Brown" required />
                </div>
                <div className={s.field}>
                  <label className={s.label}>Default Length (inches)</label>
                  <input className={s.input} type="number" min={1} max={40} value={length}
                    onChange={e => setLength(e.target.value)} placeholder="e.g. 18" />
                </div>
              </div>

              <div className={s.field}>
                <label className={s.label}>Hair Type <span className={s.required}>*</span></label>
                <div className={s.radioGroup}>
                  {[
                    { value: 'human',     label: 'Human Hair',    icon: '👩' },
                    { value: 'synthetic', label: 'Synthetic Hair', icon: '✨' },
                  ].map(opt => (
                    <label
                      key={opt.value}
                      className={`${s.radioCard}${hairType === opt.value ? ` ${s['radioCard--selected']}` : ''}`}
                    >
                      <input type="radio" name="hairType" value={opt.value}
                        checked={hairType === opt.value} onChange={() => setHairType(opt.value as any)} />
                      <span className={s.radioIcon}>{opt.icon}</span>
                      <span className={s.radioLabel}>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Available Sizes */}
            <div className={s.card}>
              <h2 className={s.cardTitle}>Available Sizes</h2>
              <p className={s.hint} style={{ marginBottom: '1rem' }}>
                Select all lengths this product is available in. Buyers will choose their size before adding to cart.
              </p>

              <div className={s.sizeGrid}>
                {COMMON_SIZES.map(sz => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`${s.sizeChip}${sizes.includes(sz) ? ` ${s['sizeChip--on']}` : ''}`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              <div className={s.sizeCustomRow}>
                <input
                  className={s.input}
                  value={customSize}
                  onChange={e => setCustomSize(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomSize(); } }}
                  placeholder='Custom size, e.g. 32" or XL'
                />
                <button type="button" className={s.sizeAddBtn} onClick={addCustomSize}>
                  + Add
                </button>
              </div>

              {sizes.length > 0 && (
                <div className={s.sizeTags}>
                  <span className={s.sizeTagsLabel}>Selected:</span>
                  {sizes.map(sz => (
                    <span key={sz} className={s.sizeTag}>
                      {sz}
                      <button type="button" onClick={() => setSizes(prev => prev.filter(x => x !== sz))}>×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Pricing & Stock */}
            <div className={s.card}>
              <h2 className={s.cardTitle}>Pricing &amp; Stock</h2>

              <div className={s.row}>
                <div className={s.field}>
                  <label className={s.label}>
                    {compareAtPrice ? 'Sale Price (₦)' : 'Price (₦)'}
                    <span className={s.required}>*</span>
                  </label>
                  <input className={s.input} type="number" min={0} step="0.01" value={price}
                    onChange={e => setPrice(e.target.value)} placeholder="e.g. 25000" required />
                </div>
                <div className={s.field}>
                  <label className={s.label}>Regular / Compare-at Price (₦)</label>
                  <input className={s.input} type="number" min={0} step="0.01" value={compareAtPrice}
                    onChange={e => setCompareAtPrice(e.target.value)} placeholder="e.g. 52000 (leave blank if no sale)" />
                </div>
              </div>

              {compareAtPrice && Number(compareAtPrice) > 0 && (
                <div className={s.saleBadge}>
                  Sale: {Math.round((1 - Number(price) / Number(compareAtPrice)) * 100)}% off
                  &nbsp;· buyers see ~~₦{Number(compareAtPrice).toLocaleString()}~~ ₦{Number(price).toLocaleString()}
                </div>
              )}

              {/* Flash Sale */}
              <div className={s.flashSaleRow}>
                <label className={s.toggle} onClick={() => setFlashSaleEnabled(v => !v)}>
                  <div className={`${s.toggleSwitch}${flashSaleEnabled ? ` ${s['toggleSwitch--on']}` : ''}`} />
                  <div className={s.toggleLabel}>
                    Flash Sale
                    <span>Shows a live countdown timer on the product page</span>
                  </div>
                </label>
                {flashSaleEnabled && (
                  <div className={s.flashSaleDate}>
                    <label className={s.label}>Sale ends at</label>
                    <input
                      className={s.input}
                      type="datetime-local"
                      value={flashSaleEndsAt}
                      onChange={e => setFlashSaleEndsAt(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                    />
                  </div>
                )}
              </div>

              <div className={s.row}>
                <div className={s.field}>
                  <label className={s.label}>Stock <span className={s.required}>*</span></label>
                  <input className={s.input} type="number" min={0} value={stock}
                    onChange={e => setStock(e.target.value)} placeholder="e.g. 50" required />
                </div>
              </div>

              <div className={s.row}>
                <div className={s.field}>
                  <label className={s.label}>Wholesale Price (₦)</label>
                  <input className={s.input} type="number" min={0} step="0.01" value={wholesalePrice}
                    onChange={e => setWholesalePrice(e.target.value)} placeholder="Optional" />
                </div>
                <div className={s.field}>
                  <label className={s.label}>Min Wholesale Qty</label>
                  <input className={s.input} type="number" min={1} value={minWholesaleQty}
                    onChange={e => setMinWholesaleQty(e.target.value)} placeholder="10" />
                </div>
              </div>

              {wholesalePrice && (
                <div className={s.wholesaleInfo}>
                  💡 Wholesale pricing kicks in when buyers order {minWholesaleQty || 10}+ units.
                  They&apos;ll see both prices and the discount is applied at checkout.
                </div>
              )}
            </div>

            {/* Product Details / Specs */}
            <div className={s.card}>
              <div className={s.specHeader}>
                <h2 className={s.cardTitle} style={{ marginBottom: 0, borderBottom: 'none', paddingBottom: 0 }}>
                  Product Details
                </h2>
                <button type="button" className={s.addSpecBtn} onClick={addSpec}>
                  + Add Detail
                </button>
              </div>
              <p className={s.hint} style={{ marginBottom: '1rem', marginTop: '0.25rem' }}>
                Key facts buyers need — e.g. Wig Density: 250%, Cap Size: 22.5in, Elastic Band: Removable
              </p>

              {specs.length === 0 && (
                <p className={s.specEmpty}>No details added yet. Click "+ Add Detail" to start.</p>
              )}

              {specs.map((sp, i) => (
                <div key={i} className={s.specRow}>
                  <div className={s.specKey}>
                    <input
                      className={s.input}
                      list="spec-keys"
                      value={sp.key}
                      onChange={e => updateSpec(i, 'key', e.target.value)}
                      placeholder="Attribute name"
                    />
                  </div>
                  <div className={s.specVal}>
                    <input
                      className={s.input}
                      value={sp.value}
                      onChange={e => updateSpec(i, 'value', e.target.value)}
                      placeholder="Value"
                    />
                  </div>
                  <button type="button" className={s.specRemove} onClick={() => removeSpec(i)}>×</button>
                </div>
              ))}

              <datalist id="spec-keys">
                {COMMON_SPEC_KEYS.map(k => <option key={k} value={k} />)}
              </datalist>
            </div>

            {/* Admin visibility toggle */}
            {mode === 'admin' && (
              <div className={s.card}>
                <h2 className={s.cardTitle}>Visibility</h2>
                <label className={s.toggle} onClick={() => setFeatured(v => !v)}>
                  <div className={`${s.toggleSwitch}${featured ? ` ${s['toggleSwitch--on']}` : ''}`} />
                  <div className={s.toggleLabel}>
                    Feature on homepage
                    <span>Shows this product in the featured section on the store home page</span>
                  </div>
                </label>
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN — Images ── */}
          <div>
            <div className={s.card}>
              <h2 className={s.cardTitle}>Product Images</h2>
              <p className={s.hint} style={{ marginBottom: '1rem' }}>
                Up to 5 images. First image is the cover. Minimum 800×800px recommended.
              </p>

              {totalImages < 5 && (
                <div
                  className={`${s.dropzone}${dragOver ? ` ${s['dropzone--over']}` : ''}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={e => e.target.files && addFiles(e.target.files)}
                  />
                  <div className={s.dropzoneIcon}>🖼️</div>
                  <p className={s.dropzoneText}>Click or drag images here</p>
                  <p className={s.dropzoneHint}>{5 - totalImages} slot{5 - totalImages !== 1 ? 's' : ''} remaining · JPG, PNG, WEBP</p>
                </div>
              )}

              {(existingImages.length > 0 || previews.length > 0) && (
                <div className={s.previews}>
                  {existingImages.map((url, i) => (
                    <div key={url} className={s.previewItem}>
                      <Image src={url} alt={`Image ${i + 1}`} fill style={{ objectFit: 'cover' }} />
                      {i === 0 && <span className={s.previewBadge}>Cover</span>}
                      <button type="button" className={s.previewRemove} onClick={() => removeExisting(i)}>✕</button>
                    </div>
                  ))}
                  {previews.map((url, i) => (
                    <div key={url} className={s.previewItem}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`New ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      {existingImages.length === 0 && i === 0 && <span className={s.previewBadge}>Cover</span>}
                      <button type="button" className={s.previewRemove} onClick={() => removeNew(i)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* STICKY SUBMIT BAR */}
        <div className={s.submitBar}>
          <button type="button" className={s.cancelBtn} onClick={() => router.push(backHref)}>
            Cancel
          </button>
          <button type="submit" className={s.submitBtn} disabled={busy}>
            {busy
              ? (product ? 'Saving…' : 'Creating…')
              : (product ? 'Save Changes' : mode === 'admin' ? 'Create & Publish' : 'Submit for Review')
            }
          </button>
        </div>
      </form>
    </div>
  );
}
