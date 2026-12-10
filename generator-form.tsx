'use client';
import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Sparkles, AudioLines, Clock3, Layers2, Info} from 'lucide-react';

export function GeneratorForm({locale}: {locale: string}) {
  const t = useTranslations('generator');
  const [prompt,setPrompt] = useState('');
  const [duration,setDuration] = useState('6');
  const [variations,setVariations] = useState('2');
  const [category,setCategory] = useState('cinematic');
  const [status,setStatus] = useState('idle');
  const fa = locale === 'fa';
  function submit(e: React.FormEvent) { e.preventDefault(); if (!prompt.trim()) return; setStatus('unconfigured'); }
  return <form className="generator-card glass-panel" onSubmit={submit}><div className="generator-card-head"><div className="generator-icon"><AudioLines size={20}/></div><div><b>{fa?'توصیف خلاقانه صدا':'Describe your sound'}</b><small>{fa?'هرچه جزئیات دقیق‌تر باشد، نتیجه هدفمندتر می‌شود.':'Specific details help shape a more intentional result.'}</small></div><span className="demo-tag">DEMO UI</span></div><label className="field-label" htmlFor="sound-prompt">{t('prompt')}</label><textarea id="sound-prompt" value={prompt} onChange={e=>{setPrompt(e.target.value);setStatus('idle')}} placeholder={fa?'مثلاً: صدای برخورد سنگین فلز با زمین در یک فضای صنعتی متروکه، با طنین عمیق و دنباله طولانی...':'e.g. A heavy metallic impact in an abandoned industrial space, with a deep resonance and a long tail...'} required/><div className="prompt-foot"><span>{fa?'پشتیبانی از توضیحات فارسی و انگلیسی':'Persian and English prompts supported'}</span><span>{prompt.length}/1200</span></div><div className="form-controls"><div className="field-group"><label>{t('category')}</label><select value={category} onChange={e=>setCategory(e.target.value)}><option value="cinematic">Cinematic</option><option value="foley">Foley</option><option value="nature">Nature</option><option value="scifi">Sci-Fi</option><option value="ambience">Ambience</option><option value="ui">UI Sounds</option></select></div><div className="field-group"><label>{t('duration')}</label><select value={duration} onChange={e=>setDuration(e.target.value)}><option value="3">3 sec</option><option value="6">6 sec</option><option value="10">10 sec</option><option value="15">15 sec</option></select></div><div className="field-group"><label>{t('variations')}</label><select value={variations} onChange={e=>setVariations(e.target.value)}><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></div></div><button className="generate-button" type="submit" disabled={!prompt.trim()}><Sparkles size={17}/>{t('submit')}<span>↗</span></button>{status==='unconfigured'&&<div className="inline-notice"><Info size={17}/><span>{t('notice')}<br/><small>{fa?'این نسخه فعلاً رابط و اعتبارسنجی فرم را دارد؛ هنوز هیچ صدایی به‌صورت ساختگی تولید نمی‌شود.':'The form is functional, but no fake audio result will be displayed before provider setup.'}</small></span></div>}</form>;
}
