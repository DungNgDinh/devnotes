'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS, API_URL } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import { Category } from '@/src/components/admin/CategoryForm';

export type Post = {
  _id: string;
  title: string;
  content: string;
  status: 'draft' | 'published';
  tags: string[];
  coverImage: string;
  category: string | null;
  seo: { metaTitle: string; metaDescription: string };
  createdAt: string;
};

const cardStyle: React.CSSProperties = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--r-3)',
  padding: 16,
};

const fieldLabelStyle: React.CSSProperties = { display: 'block', marginBottom: 6 };

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--border)',
  borderRadius: 'var(--r-3)',
  padding: '10px 12px',
  fontSize: 14,
  color: 'var(--fg)',
  background: 'var(--bg)',
  width: '100%',
  boxSizing: 'border-box',
  fontFamily: 'var(--font-body)',
};

const tabBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: '4px 10px',
  borderRadius: 'var(--r-2)',
  fontSize: 13,
  cursor: 'pointer',
  background: active ? 'var(--bg-inverse)' : 'transparent',
  color: active ? 'var(--fg-onDark)' : 'var(--fg-muted)',
});

const optBtnStyle = (active: boolean): React.CSSProperties => ({
  flex: 1,
  textAlign: 'center',
  padding: '8px 12px',
  borderRadius: 'var(--r-2)',
  fontSize: 13,
  cursor: 'pointer',
  border: active ? 'none' : '1px solid var(--border)',
  background: active ? 'var(--bg-inverse)' : 'transparent',
  color: active ? 'var(--fg-onDark)' : 'var(--fg)',
});

export default function PostForm({
  mode,
  initialPost,
}: {
  mode: 'create' | 'edit';
  initialPost?: Post;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialPost?.title ?? '');
  const [content, setContent] = useState(initialPost?.content ?? '');
  const [tagsText, setTagsText] = useState(initialPost?.tags.join(', ') ?? '');
  const [status, setStatus] = useState<'draft' | 'published'>(initialPost?.status ?? 'draft');
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage ?? '');
  const [category, setCategory] = useState(initialPost?.category ?? '');
  const [categories, setCategories] = useState<Category[]>([]);
  const [metaTitle, setMetaTitle] = useState(initialPost?.seo.metaTitle ?? '');
  const [metaDescription, setMetaDescription] = useState(initialPost?.seo.metaDescription ?? '');

  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [seoOpen, setSeoOpen] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch(API_ENDPOINTS.ADMIN.CATEGORIES)
      .then(res => res.json())
      .then(data => setCategories(data ?? []))
      .catch(() => {});
  }, []);

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('coverImage', file);

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.POSTS}/upload-cover`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setCoverImage(data.url);
      } else {
        alert('Failed to upload image, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
    setUploading(false);
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    const payload = {
      title,
      content,
      status,
      tags: tagsText.split(',').map(t => t.trim()).filter(Boolean),
      coverImage,
      category: category || null,
      seo: { metaTitle, metaDescription },
    };

    const url = mode === 'edit' ? `${API_ENDPOINTS.ADMIN.POSTS}/${initialPost!._id}` : API_ENDPOINTS.ADMIN.POSTS;
    const method = mode === 'edit' ? 'PUT' : 'POST';

    try {
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push('/admin/posts');
      } else {
        alert('Failed to save, please try again.');
        setSubmitting(false);
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  return (
    <div style={{ padding: '16px 64px', maxWidth: 1160, boxSizing: 'border-box' }}>
      <div
        onClick={() => router.push('/admin/posts')}
        style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'var(--fg-muted)', fontSize: 13, width: 'fit-content' }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
        <span>Posts</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, margin: '16px 0 32px 0' }}>
        <h1>{mode === 'edit' ? title || 'Edit post' : 'New post'}</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <div
            onClick={() => router.push('/admin/posts')}
            style={{ padding: '10px 18px', borderRadius: 'var(--r-2)', fontSize: 14, cursor: 'pointer', border: '1px solid var(--border)' }}
          >
            Cancel
          </div>
          <div
            onClick={() => !submitting && handleSubmit()}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--r-2)',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              background: 'var(--action-primary-bg)',
              color: 'var(--action-primary-fg)',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Saving…' : 'Save'}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label className="label" style={fieldLabelStyle}>Title</label>
            <input
              type="text"
              placeholder="Post title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              style={{ ...inputStyle, fontSize: 20, padding: '10px 0', border: 'none', borderBottom: '1px solid var(--border)', borderRadius: 0 }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <label className="label">Content</label>
              <div style={{ display: 'flex', gap: 4 }}>
                <div style={tabBtnStyle(tab === 'write')} onClick={() => setTab('write')}>Write</div>
                <div style={tabBtnStyle(tab === 'preview')} onClick={() => setTab('preview')}>Preview</div>
              </div>
            </div>
            {tab === 'write' ? (
              <textarea
                placeholder="Viết nội dung bài viết (hỗ trợ Markdown)…"
                value={content}
                onChange={e => setContent(e.target.value)}
                style={{ ...inputStyle, height: 320, resize: 'vertical' }}
              />
            ) : (
              // Markdown rendering thật chưa làm — xem Phase A2 item 14. Preview hiện tạm text thô.
              <div style={{ ...inputStyle, height: 320, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
                {content || <span style={{ color: 'var(--fg-muted)' }}>Nothing to preview yet.</span>}
              </div>
            )}
          </div>

          <div style={cardStyle}>
            <div
              onClick={() => setSeoOpen(o => !o)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
            >
              <span className="label">SEO</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: seoOpen ? 'rotate(180deg)' : 'none' }}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
            {seoOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 16 }}>
                <div>
                  <label className="small" style={fieldLabelStyle}>Meta title</label>
                  <input type="text" placeholder="Meta title" value={metaTitle} onChange={e => setMetaTitle(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label className="small" style={fieldLabelStyle}>Meta description</label>
                  <textarea placeholder="Meta description" value={metaDescription} onChange={e => setMetaDescription(e.target.value)} style={{ ...inputStyle, height: 70, resize: 'vertical' }} />
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={cardStyle}>
            <span className="label" style={fieldLabelStyle}>Status</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <div style={optBtnStyle(status === 'draft')} onClick={() => setStatus('draft')}>Draft</div>
              <div style={optBtnStyle(status === 'published')} onClick={() => setStatus('published')}>Published</div>
            </div>
          </div>

          <div style={cardStyle}>
            <span className="label" style={fieldLabelStyle}>Category</span>
            <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
              <option value="">No category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div style={cardStyle}>
            <span className="label" style={fieldLabelStyle}>Tags</span>
            <input type="text" placeholder="react, css, tips" value={tagsText} onChange={e => setTagsText(e.target.value)} style={inputStyle} />
          </div>

          <div style={cardStyle}>
            <span className="label" style={fieldLabelStyle}>Cover image</span>
            {coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`${API_URL}${coverImage}`} alt="Cover preview" style={{ width: '100%', borderRadius: 'var(--r-2)', marginBottom: 10 }} />
            )}
            <label
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                border: '1px dashed var(--border-strong)', borderRadius: 'var(--r-2)', padding: 20, cursor: 'pointer',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--bc-clay)" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
              <span className="small">{uploading ? 'Uploading…' : 'Chọn ảnh'}</span>
              <input type="file" accept="image/*" onChange={handleCoverChange} style={{ display: 'none' }} disabled={uploading} />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
