'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import MenuItemForm, { MenuItem } from '@/src/components/admin/MenuItemForm';

export default function EditMenuItemPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    apiFetch(API_ENDPOINTS.ADMIN.MENU)
      .then(res => res.json())
      .then((items: MenuItem[]) => {
        const found = items.find(i => i._id === id);
        if (!found) throw new Error('Not found');
        setItem(found);
      })
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <div style={{ padding: '32px 64px' }}>
        <p>Menu item not found.</p>
        <div onClick={() => router.push('/admin/menu')} style={{ cursor: 'pointer', color: 'var(--bc-pine)' }}>← Back to Menu</div>
      </div>
    );
  }

  if (!item) return null;

  return <MenuItemForm mode="edit" initialItem={item} />;
}
