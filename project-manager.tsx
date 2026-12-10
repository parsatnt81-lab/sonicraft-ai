'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {FolderKanban, Plus, LoaderCircle, Archive, Trash2, ArrowUpRight} from 'lucide-react';

type Project = {id: string; name: string; description: string | null; status: string; updated_at: string};

export function ProjectManager({initialProjects, locale}: {initialProjects: Project[]; locale: string}) {
  const isFa = locale === 'fa';
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function createProject(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/projects', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({name, description})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'CREATE_FAILED');
      setProjects((current) => [result.project, ...current]); setName(''); setDescription(''); setCreating(false); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'CREATE_FAILED'); }
    finally { setBusy(false); }
  }

  async function archiveProject(project: Project) {
    const response = await fetch(`/api/projects/${project.id}`, {method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({status: 'archived'})});
    if (!response.ok) { setError(isFa ? 'بایگانی پروژه انجام نشد.' : 'Could not archive project.'); return; }
    setProjects((current) => current.filter((item) => item.id !== project.id));
  }

  async function deleteProject(project: Project) {
    const response = await fetch(`/api/projects/${project.id}`, {method: 'DELETE'});
    if (!response.ok) { setError(isFa ? 'حذف پروژه انجام نشد.' : 'Could not delete project.'); return; }
    setProjects((current) => current.filter((item) => item.id !== project.id));
  }

  return <div className="project-manager">
    {creating ? <form className="project-create-form glass-panel" onSubmit={createProject}><div className="form-title"><b>{isFa ? 'پروژه تازه' : 'New project'}</b><button type="button" className="text-button" onClick={() => setCreating(false)}>{isFa ? 'انصراف' : 'Cancel'}</button></div><input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required placeholder={isFa ? 'مثلاً: تیزر سینمایی برند' : 'e.g. Cinematic brand trailer'}/><textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={2} placeholder={isFa ? 'توضیح کوتاه (اختیاری)' : 'Short description (optional)'}/><button className="hero-cta" disabled={busy}>{busy && <LoaderCircle size={15} className="spin"/>}{isFa ? 'ساخت پروژه' : 'Create project'}</button>{error && <p className="inline-error">{error}</p>}</form> : <div className="section-heading compact"><div><span className="eyebrow">WORK IN PROGRESS</span><h3>{isFa ? 'پروژه‌های اخیر' : 'Recent projects'}</h3></div><button className="subtle-button" onClick={() => setCreating(true)}><Plus size={15}/>{isFa ? 'پروژه جدید' : 'New project'}</button></div>}
    {error && !creating && <p className="inline-error">{error}</p>}
    {projects.length === 0 && !creating ? <div className="empty-state"><div className="empty-wave"><FolderKanban size={27}/></div><b>{isFa ? 'هنوز پروژه‌ای نساخته‌ای' : 'Your studio is still quiet'}</b><p>{isFa ? 'پروژه اول را بساز؛ بعد می‌توانی صداها و ویدئوها را به آن اضافه کنی.' : 'Create your first project, then add sounds and videos to it.'}</p><button className="text-button" onClick={() => setCreating(true)}>{isFa ? 'ساخت اولین پروژه' : 'Create your first project'} <ArrowUpRight size={15}/></button></div> : <div className="project-list">{projects.map((project) => <article className="project-row" key={project.id}><div className="project-symbol"><FolderKanban size={19}/></div><div className="project-info"><b>{project.name}</b><p>{project.description || (isFa ? 'بدون توضیحات' : 'No description')}</p></div><span className="project-date">{new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en-US', {dateStyle: 'medium'}).format(new Date(project.updated_at))}</span><button aria-label={isFa ? 'بایگانی' : 'Archive'} title={isFa ? 'بایگانی' : 'Archive'} className="icon-button" onClick={() => archiveProject(project)}><Archive size={16}/></button><button aria-label={isFa ? 'حذف' : 'Delete'} title={isFa ? 'حذف' : 'Delete'} className="icon-button danger-icon" onClick={() => deleteProject(project)}><Trash2 size={16}/></button></article>)}</div>}
  </div>;
}
