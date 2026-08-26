'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import CategoryForm, { Category } from '@/src/components/admin/CategoryForm';

export default function EditCategoryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [category, setCategory] = useState<Category | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    apiFetch(API_ENDPOINTS.ADMIN.CATEGORIES)
      .then(res => res.json())
      .then((categories: Category[]) => {
        const found = categories.find(c => c._id === id);
        if (!found) throw new Error('Not found');
        setCategory(found);
      })
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <div style={{ padding: '32px 64px' }}>
        <p>Category not found.</p>
        <div onClick={() => router.push('/admin/categories')} style={{ cursor: 'pointer', color: 'var(--bc-pine)' }}>← Back to Categories</div>
      </div>
    );
  }

  if (!category) return null;

  return <CategoryForm mode="edit" initialCategory={category} />;
}
