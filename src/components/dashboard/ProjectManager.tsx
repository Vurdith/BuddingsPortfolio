'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useSupabase } from '@/components/providers/SupabaseProvider';
import { useSession } from '@/hooks/useSession';
import type { ProjectRecord } from '@/lib/supabase/types';
import { Loader2, Trash2, UploadCloud } from 'lucide-react';
import CreativeButton from '@/components/ui/CreativeButton';

const INITIAL_FORM = {
  title: '',
  category: '',
  summary: '',
  image_url: '',
};

const LABELS: Record<keyof typeof INITIAL_FORM, string> = {
  title: 'Title',
  category: 'Category',
  summary: 'Summary',
  image_url: 'Cover image URL',
};

const COVER_BUCKET = 'project-covers';

export default function ProjectManager() {
  const supabase = useSupabase();
  const { user, loading: sessionLoading } = useSession();

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(INITIAL_FORM);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverStatus, setCoverStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasFetched = useRef(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from('projects').select('*').order('sort_order', { ascending: true });
    if (error) {
      console.error('Unable to fetch projects', error);
      setMessage('Error loading projects. Retrying…');
      setProjects([]);
      // Simple retry after 3 seconds
      setTimeout(() => loadProjects(), 3000);
      return;
    }
    setProjects((data as ProjectRecord[]) ?? []);
    setLoading(false);
  }, [supabase]);

  // Wait for session to be ready before fetching
  useEffect(() => {
    if (sessionLoading) return;
    if (hasFetched.current) return;
    
    hasFetched.current = true;
    loadProjects();
  }, [sessionLoading, loadProjects]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setPublishing(true);
    setMessage(null);

    const { error } = await supabase.from('projects').insert({
      owner_id: user.id,
      title: form.title,
      category: form.category,
      summary: form.summary,
      image_url: form.image_url || 'https://placehold.co/600x400/0f172a/ffffff?text=Project',
      published: true,
      featured: false,
      sort_order: Date.now(),
    });

    if (error) {
      setMessage(error.message);
    } else {
      setForm(INITIAL_FORM);
      setMessage('Project published successfully!');
      await loadProjects();
    }

    setPublishing(false);
  };

  const handleCoverUpload = async (file: File) => {
    if (!user) {
      setCoverStatus('Please sign in first.');
      return;
    }

    setCoverUploading(true);
    setCoverStatus(null);

    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from(COVER_BUCKET)
      .upload(filePath, file, { cacheControl: '3600', upsert: false, contentType: file.type });

    if (uploadError) {
      setCoverStatus(uploadError.message);
      setCoverUploading(false);
      return;
    }

    const { data } = supabase.storage.from(COVER_BUCKET).getPublicUrl(filePath);
    setForm((prev) => ({ ...prev, image_url: data.publicUrl }));
    setCoverStatus('Cover uploaded! URL filled in automatically.');
    setCoverUploading(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    void handleCoverUpload(file);
    event.target.value = '';
  };

  const removeProject = async (id: string) => {
    if (!confirm('Remove this project?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) {
      setMessage(error.message);
    } else {
      setProjects((prev) => prev.filter((project) => project.id !== id));
    }
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-zinc-950/60 p-8 backdrop-blur-3xl">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/40">Projects</p>
          <h2 className="text-2xl font-semibold text-white">Add new work</h2>
          <p className="text-sm text-white/60">Curate standout portfolio pieces and keep your gallery fresh.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 grid gap-6 md:grid-cols-2">
        {(['title', 'category'] as Array<keyof typeof INITIAL_FORM>).map((field) => (
          <div key={field} className="space-y-2">
            <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">{LABELS[field]}</label>
            <input
              value={form[field]}
              onChange={(event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))}
              required
              className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:bg-white/20"
              placeholder={
                field === 'title'
                  ? 'Fantasy-styled UI'
                  : field === 'category'
                    ? 'e.g. UI design, motion, 3D modeling'
                    : undefined
              }
            />
          </div>
        ))}

        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">
            {LABELS.summary}
          </label>
          <textarea
            value={form.summary}
            onChange={(event) => setForm((prev) => ({ ...prev, summary: event.target.value }))}
            rows={3}
            required
            className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:bg-white/20"
            placeholder="What made this project shine?"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">{LABELS.image_url}</label>
          <input
            value={form.image_url}
            onChange={(event) => setForm((prev) => ({ ...prev, image_url: event.target.value }))}
            className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:bg-white/20"
            placeholder="https://images.studio.com/fantasy-ui-cover.jpg"
          />
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={coverUploading}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/20 disabled:opacity-60"
          >
            {coverUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading cover…
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4" /> Upload cover image
              </>
            )}
          </button>
          {coverStatus && <p className="text-sm text-white/70">{coverStatus}</p>}
        </div>

        <div className="space-y-2 md:col-span-2">
          <CreativeButton type="submit" disabled={publishing}>
            {publishing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Publishing…
              </>
            ) : (
              'Publish project'
            )}
          </CreativeButton>
          {message && <p className="text-sm text-white/70">{message}</p>}
        </div>
      </form>

      <div className="mt-10">
        <p className="text-sm uppercase tracking-[0.3em] text-white/40">Live projects</p>
        {loading ? (
          <p className="mt-4 text-sm text-white/60">Loading portfolio list…</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {projects.map((project) => (
              <li
                key={project.id}
                className="flex flex-wrap items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80 backdrop-blur"
              >
                <div>
                  <p className="font-semibold text-white">{project.title}</p>
                  <p className="text-xs text-white/60">{project.category}</p>
                </div>
                <button
                  onClick={() => removeProject(project.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs text-white/70 transition hover:border-white/40 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              </li>
            ))}
            {!projects.length && (
              <li className="rounded-2xl border border-dashed border-white/10 px-4 py-3 text-white/60">
                No live entries yet. Publish your first project above.
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
}

