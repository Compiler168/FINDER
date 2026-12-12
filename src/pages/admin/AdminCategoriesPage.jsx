import React, { useState } from 'react';
import { Plus, Trash2, Tags } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { AdminShell } from '../../components/layout/AdminShell';
import { Badge } from '../../components/ui/Badge';

export function AdminCategoriesPage() {
  const { categories, jobs, adminAddCategory, adminDeleteCategory } = usePortal();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    adminAddCategory(name, description);
    setName('');
    setDescription('');
  };

  return (
    <AdminShell
      title="Job Categories"
      subtitle="Add and organize categories displayed on the public job board."
    >
      <form onSubmit={handleAdd} className="admin-card p-5 grid grid-cols-1 md:grid-cols-12 gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name (e.g. Product Management)"
          className="md:col-span-4 input-field text-xs"
          required
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short category description..."
          className="md:col-span-6 input-field text-xs"
        />
        <button type="submit" className="md:col-span-2 btn-cta text-xs">
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const count = jobs.filter((j) => j.category === cat.name).length;
          return (
            <div key={cat.id} className="admin-card p-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Tags className="h-4 w-4 text-[#1D4ED8]" />
                  <h3 className="font-display text-sm font-bold text-[#0F1E36]">{cat.name}</h3>
                  <Badge variant="indigo" className="font-mono">
                    {count} jobs
                  </Badge>
                </div>
                <p className="text-xs text-[#3B4F6B]">{cat.description}</p>
              </div>
              <button
                type="button"
                onClick={() => adminDeleteCategory(cat.id)}
                className="text-slate-400 hover:text-[#881B1B] p-1.5"
                title="Remove category"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
