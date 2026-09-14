'use client';
import { useEffect, useState } from 'react';
import { API_ENDPOINTS, API_URL } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';

type ThemeColors = { bg: string; headerBg: string; text: string; border: string };

type Settings = {
  siteName: string;
  siteDescription: string;
  logoUrl: string;
  socialLinks: { facebook: string; twitter: string; instagram: string };
  theme: { light: ThemeColors; dark: ThemeColors };
};

const EMPTY_SETTINGS: Settings = {
  siteName: '',
  siteDescription: '',
  logoUrl: '',
  socialLinks: { facebook: '', twitter: '', instagram: '' },
  theme: {
    light: { bg: '#FAF7F2', headerBg: '#FAF7F2', text: '#1E2B28', border: '#E6E1D6' },
    dark: { bg: '#1E2B28', headerBg: '#2D4A3E', text: '#FAF7F2', border: 'rgba(250,247,242,0.18)' },
  },
};

const fieldLabelStyle: React.CSSProperties = { display: 'block', marginBottom: 8 };

const inputStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--border)', borderRadius: 'var(--r-3)', padding: '10px 12px',
  fontSize: 13, background: 'var(--bg-elevated)', color: 'var(--fg)', boxSizing: 'border-box', fontFamily: 'var(--font-body)',
};

const textareaStyle: React.CSSProperties = { ...inputStyle, minHeight: 80, resize: 'vertical' };

const sectionCardStyle: React.CSSProperties = {
  border: '1px solid var(--border)', borderRadius: 'var(--r-3)', padding: 18, background: 'var(--bg-elevated)',
};

const uploadBoxStyle: React.CSSProperties = {
  border: '1px dashed var(--border)', borderRadius: 'var(--r-3)', padding: '16px',
  display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', background: 'var(--bg-elevated)',
};

const primaryBtnStyle: React.CSSProperties = {
  background: 'var(--action-primary-bg)', color: 'var(--action-primary-fg)', borderRadius: 'var(--r-4)',
  padding: '10px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
};

const themeTabStyle = (active: boolean): React.CSSProperties => ({
  padding: '4px 10px', borderRadius: 'var(--r-2)', fontSize: 13, cursor: 'pointer',
  background: active ? 'var(--bg-inverse)' : 'transparent', color: active ? 'var(--fg-onDark)' : 'var(--fg-muted)',
});

const colorRowStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
};

const colorSwatchStyle: React.CSSProperties = {
  width: 32, height: 32, border: '1px solid var(--border)', borderRadius: 'var(--r-2)', padding: 0, cursor: 'pointer',
};

const colorHexInputStyle: React.CSSProperties = {
  border: '1px solid var(--border)', borderRadius: 'var(--r-2)', padding: '6px 10px', fontSize: 13,
  background: 'var(--bg-elevated)', color: 'var(--fg)', width: 130,
};

const COLOR_ROWS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'bg', label: 'Background' },
  { key: 'headerBg', label: 'Header background' },
  { key: 'text', label: 'Text' },
  { key: 'border', label: 'Border' },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(EMPTY_SETTINGS);
  const [themeTab, setThemeTab] = useState<'light' | 'dark'>('light');
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch(API_ENDPOINTS.SETTINGS)
      .then(res => res.json())
      .then((data: Settings) => setSettings({ ...EMPTY_SETTINGS, ...data }))
      .catch(() => {});
  }, []);

  const update = (patch: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...patch }));
    setSaved(false);
  };

  const updateSocial = (key: keyof Settings['socialLinks'], value: string) => {
    setSettings(prev => ({ ...prev, socialLinks: { ...prev.socialLinks, [key]: value } }));
    setSaved(false);
  };

  const updateThemeColor = (key: keyof ThemeColors, value: string) => {
    setSettings(prev => ({
      ...prev,
      theme: { ...prev.theme, [themeTab]: { ...prev.theme[themeTab], [key]: value } },
    }));
    setSaved(false);
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('logo', file);

    try {
      const res = await apiFetch(`${API_ENDPOINTS.ADMIN.SETTINGS}/upload-logo`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        update({ logoUrl: data.url });
      } else {
        alert('Failed to upload image, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
    setUploading(false);
  };

  const handleSave = async () => {
    try {
      const res = await apiFetch(API_ENDPOINTS.ADMIN.SETTINGS, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaved(true);
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message ?? 'Failed to save changes.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  const activeTheme = settings.theme[themeTab];

  return (
    <div style={{ padding: '32px 64px 16px 64px', maxWidth: 640, boxSizing: 'border-box' }}>
      <div className="label" style={{ marginBottom: 4 }}>Content</div>
      <h1 style={{ marginBottom: 24 }}>Site Settings</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <label className="label" style={fieldLabelStyle}>Site name</label>
          <input type="text" value={settings.siteName} onChange={e => update({ siteName: e.target.value })} style={inputStyle} />
        </div>

        <div>
          <label className="label" style={fieldLabelStyle}>Description</label>
          <textarea value={settings.siteDescription} onChange={e => update({ siteDescription: e.target.value })} style={textareaStyle} />
        </div>

        <div>
          <label className="label" style={fieldLabelStyle}>Logo</label>
          {settings.logoUrl && (
            <img src={`${API_URL}${settings.logoUrl}`} alt="Logo preview" style={{ maxHeight: 60, borderRadius: 'var(--r-2)', marginBottom: 10 }} />
          )}
          <label style={uploadBoxStyle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--bc-clay)" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
            <span className="small" style={{ color: 'var(--fg-muted)' }}>{uploading ? 'Uploading…' : 'Drag and drop or choose an image'}</span>
            <input type="file" accept="image/*" onChange={handleLogoChange} style={{ display: 'none' }} />
          </label>
        </div>

        <div style={sectionCardStyle}>
          <span className="label" style={fieldLabelStyle}>Social links</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input type="text" placeholder="Facebook URL" value={settings.socialLinks.facebook} onChange={e => updateSocial('facebook', e.target.value)} style={inputStyle} />
            <input type="text" placeholder="Twitter / X URL" value={settings.socialLinks.twitter} onChange={e => updateSocial('twitter', e.target.value)} style={inputStyle} />
            <input type="text" placeholder="Instagram URL" value={settings.socialLinks.instagram} onChange={e => updateSocial('instagram', e.target.value)} style={inputStyle} />
          </div>
        </div>

        <div style={sectionCardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span className="label" style={{ margin: 0 }}>Theme colors</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <div style={themeTabStyle(themeTab === 'light')} onClick={() => setThemeTab('light')}>Light</div>
              <div style={themeTabStyle(themeTab === 'dark')} onClick={() => setThemeTab('dark')}>Dark</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {COLOR_ROWS.map(row => (
              <div key={row.key} style={colorRowStyle}>
                <span className="small">{row.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="color" value={activeTheme[row.key]} onChange={e => updateThemeColor(row.key, e.target.value)} style={colorSwatchStyle} />
                  <input type="text" value={activeTheme[row.key]} onChange={e => updateThemeColor(row.key, e.target.value)} style={colorHexInputStyle} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={primaryBtnStyle} onClick={handleSave}>Save changes</div>
          {saved && <span className="small" style={{ color: 'var(--bc-pine)' }}>Saved.</span>}
        </div>
      </div>
    </div>
  );
}
