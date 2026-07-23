'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_ENDPOINTS } from '@/src/config/api';
import { apiFetch } from '@/src/lib/apiClient';
import { getTokenRole } from '@/src/lib/auth';

type Post = {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
};

type ModalState =
  | { mode: 'create' }
  | { mode: 'edit'; post: Post }
  | null;

export default function AdminDashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [form, setForm] = useState({ title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || getTokenRole(token) !== 'admin') {
      localStorage.removeItem('token');
      router.push('/admin/login');
      return;
    }

    apiFetch(API_ENDPOINTS.POSTS)
      .then(res => res.json())
      .then(data => setPosts(data))
      .catch(() => {});
  }, [router]);

  const openCreate = () => {
    setForm({ title: '', content: '' });
    setModal({ mode: 'create' });
  };

  const openEdit = (post: Post) => {
    setForm({ title: post.title, content: post.content });
    setModal({ mode: 'edit', post });
  };

  const closeModal = () => setModal(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const url = modal?.mode === 'edit'
      ? `${API_ENDPOINTS.POSTS}/${modal.post._id}`
      : API_ENDPOINTS.POSTS;

    const method = modal?.mode === 'edit' ? 'PUT' : 'POST';

    try {
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        const saved: Post = await res.json();
        if (modal?.mode === 'edit') {
          setPosts(prev => prev.map(p => p._id === saved._id ? saved : p));
        } else {
          setPosts(prev => [saved, ...prev]);
        }
        closeModal();
      } else {
        alert('Failed to save, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
    setSubmitting(false);
  };

  const handleLogout = async () => {
    try {
      await apiFetch(API_ENDPOINTS.AUTH.LOGOUT, { method: 'POST' });
    } catch {
      // ignore — we log out locally regardless of the API result
    } finally {
      localStorage.removeItem('token');
      router.push('/admin/login');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await apiFetch(`${API_ENDPOINTS.POSTS}/${id}`, { method: 'DELETE' });

      if (res.ok) {
        setPosts(prev => prev.filter(p => p._id !== id));
      } else {
        alert('Failed to delete, please try again.');
      }
    } catch {
      // apiFetch already redirected to /admin/login on 401
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="text-gray-600 hover:text-gray-900 hover:underline"
          >
            Logout
          </button>
        </div>
        <button
          onClick={openCreate}
          className="bg-green-600 text-white px-6 py-3 rounded mb-6 hover:bg-green-700"
        >
          Create New Post
        </button>

        <div className="bg-white rounded-lg shadow">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">Created Date</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map(post => (
                <tr key={post._id} className="border-b">
                  <td className="p-4">{post.title}</td>
                  <td className="p-4">{new Date(post.createdAt).toLocaleDateString('en-US')}</td>
                  <td className="p-4">
                    <button
                      className="text-blue-600 mr-4 hover:underline"
                      onClick={() => openEdit(post)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => handleDelete(post._id, post.title)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Create / Edit */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold mb-4">
              {modal.mode === 'edit' ? 'Edit Post' : 'Create New Post'}
            </h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Title"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full p-3 border rounded mb-4"
                required
              />
              <textarea
                placeholder="Content"
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                className="w-full p-3 border rounded mb-4 h-48 resize-none"
                required
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded border hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
