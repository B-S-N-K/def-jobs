import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Clock, Banknote, Briefcase, ChevronLeft, CheckCircle, Upload, Globe, ExternalLink, Info } from 'lucide-react';
import { Job } from '@/types';
import { useTranslation } from '@/lib/i18n';

export function JobDetailPage() {
  const { id } = useParams();
  const { t, lang } = useTranslation();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applicationSent, setApplicationSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvUploading, setCvUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const ext = lang === 'cs'
    ? {
        badge: 'Externí inzerát',
        heading: 'Přihlásit se',
        text: 'Přihlášku odešlete přímo na webu zaměstnavatele. DefJobs si neukládá váš životopis ani osobní údaje, započítáme pouze anonymní kliknutí na tlačítko.',
        button: 'Přejít na web zaměstnavatele',
        notice: 'Krátké shrnutí inzerátu připravil DefJobs. Úplné znění najdete na webu zaměstnavatele. DefJobs není se zaměstnavatelem nijak spojen.',
        removal: 'Inzerát odstraníme na požádání:',
      }
    : {
        badge: 'External listing',
        heading: 'Apply',
        text: "Submit your application directly on the employer's website. DefJobs does not store your CV or personal data, we only count the anonymous click on the button.",
        button: "Go to employer's website",
        notice: "This short summary was written by DefJobs. The full listing is on the employer's website. DefJobs is not affiliated with the employer.",
        removal: 'We remove listings on request:',
      };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(`/api/jobs/${id}`)
      .then(res => res.json())
      .then(data => {
        setJob(data && !data.error ? data : null);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch job", err);
        setLoading(false);
      });
  }, [id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || !cvFile) return;
    setApplying(true);

    try {
      // Upload CV via server
      setCvUploading(true);
      const uploadData = new FormData();
      uploadData.append('cv', cvFile);

      const uploadRes = await fetch('/api/upload-cv', {
        method: 'POST',
        body: uploadData
      });

      if (!uploadRes.ok) throw new Error('CV upload failed');
      const { fileName } = await uploadRes.json();
      setCvUploading(false);

      // Submit application
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: id,
          name: formData.name,
          email: formData.email,
          message: formData.message,
          cvUrl: fileName
        })
      });

      if (response.ok) {
        setApplicationSent(true);
      } else {
        alert(t('job_apply_error'));
      }
    } catch (error) {
      console.error('Error applying:', error);
      alert(t('job_apply_error'));
    } finally {
      setApplying(false);
      setCvUploading(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-shield-bg-light flex items-center justify-center text-shield-text-lm">{t('job_loading')}</div>;
  if (!job) return <div className="min-h-screen bg-shield-bg-light flex items-center justify-center text-shield-text-lm">{t('job_not_found')}</div>;

  return (
    <div className="min-h-screen bg-shield-bg-light py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <Link to="/" className="inline-flex items-center text-shield-text-lm hover:text-shield-text-l mb-8 transition-colors text-sm font-medium">
          <ChevronLeft className="h-4 w-4 mr-1" />
          {t('job_back')}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-shield-card-bg border-[1.5px] border-shield-border-l rounded-2xl overflow-hidden shadow-[0_8px_36px_rgba(0,0,0,0.08)] relative">
              {job.featured && <div className="absolute top-0 left-0 w-full h-1 bg-shield-navy-lt"></div>}

              <div className="p-8 border-b border-shield-border-l">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-16 w-16 rounded-xl bg-shield-bg-light border-[1.5px] border-shield-border-l flex items-center justify-center text-shield-text-l font-heading font-bold text-xl">
                    {job.company.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-shield-text-l mb-1">{job.title}</h1>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/companies`} className="text-lg text-shield-link font-medium hover:underline">
                        {job.company}
                      </Link>
                      {job.is_external && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-shield-bg-light text-shield-text-lm border border-shield-border-l">
                          <ExternalLink className="h-3 w-3" />
                          {ext.badge}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-shield-text-lm">
                  <div className="flex items-center gap-2 bg-shield-bg-light px-4 py-2 rounded-lg border border-shield-border-l">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </div>
                  <div className="flex items-center gap-2 bg-shield-bg-light px-4 py-2 rounded-lg border border-shield-border-l">
                    <Briefcase className="h-4 w-4" />
                    {job.type}
                  </div>
                  {job.salary && (
                    <div className="flex items-center gap-2 bg-shield-bg-light px-4 py-2 rounded-lg border border-shield-border-l">
                      <Banknote className="h-4 w-4" />
                      {job.salary}
                    </div>
                  )}
                  <div className="flex items-center gap-2 bg-shield-bg-light px-4 py-2 rounded-lg border border-shield-border-l">
                    <Clock className="h-4 w-4" />
                    {job.postedAt}
                  </div>
                </div>
              </div>

              <div className="p-8">
                {job.language && job.language !== lang && (
                  <div className="flex items-center gap-2 text-xs text-shield-text-lm bg-shield-bg-light border border-shield-border-l rounded-lg px-3 py-2 mb-4">
                    <Globe className="h-3.5 w-3.5" />
                    <span>{t('job_lang_notice')}</span>
                  </div>
                )}
                <h3 className="text-lg font-bold text-shield-text-l mb-4 font-heading uppercase tracking-wide">{t('job_briefing')}</h3>
                <div className="prose max-w-none whitespace-pre-wrap text-shield-text-lm leading-relaxed text-sm">
                  {job.description}
                </div>

                {job.tags.length > 0 && (
                  <div className="mt-10">
                    <h3 className="text-lg font-bold text-shield-text-l mb-4 font-heading uppercase tracking-wide">{t('job_capabilities')}</h3>
                    <div className="flex flex-wrap gap-2">
                      {job.tags.map(tag => (
                        <span key={tag} className="px-3 py-1.5 text-xs font-medium bg-shield-bg-light text-shield-text-lm border border-shield-border-l rounded-md">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {job.is_external && (
                  <div className="mt-8 flex items-start gap-2 text-xs text-shield-text-lm bg-shield-bg-light border border-shield-border-l rounded-lg px-3 py-3 leading-relaxed">
                    <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                    <span>
                      {ext.notice} {ext.removal}{' '}
                      <a href="mailto:hello@defjobs.eu" className="text-shield-link hover:underline">hello@defjobs.eu</a>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-shield-card-bg p-6 border-[1.5px] border-shield-border-l rounded-2xl sticky top-24 shadow-[0_8px_36px_rgba(0,0,0,0.08)]">
              {job.is_external ? (
                <>
                  <h3 className="text-xl font-bold text-shield-text-l mb-2 font-heading uppercase tracking-wide">{ext.heading}</h3>
                  <p className="text-shield-text-lm text-sm mb-6 pb-6 border-b border-shield-border-l leading-relaxed">
                    {ext.text}
                  </p>
                  <a
                    href={`/api/go/${job.id}`}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center justify-center gap-2 w-full bg-shield-black hover:bg-shield-navy-lt text-white font-heading font-bold text-base py-3.5 rounded-xl transition-all hover:-translate-y-[1px] uppercase tracking-widest"
                  >
                    {ext.button}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-bold text-shield-text-l mb-2 font-heading uppercase tracking-wide">{t('job_initiate')}</h3>
                  <p className="text-shield-text-lm text-sm mb-6 pb-6 border-b border-shield-border-l">
                    {t('job_dossier')}
                  </p>

                  {applicationSent ? (
                    <div className="text-center py-8 bg-shield-bg-light rounded-xl border border-shield-border-l">
                      <CheckCircle className="h-12 w-12 text-shield-link mx-auto mb-4" />
                      <h4 className="text-lg font-bold text-shield-text-l mb-2">{t('job_sent_title')}</h4>
                      <p className="text-shield-text-lm text-sm">{t('job_success')}</p>
                    </div>
                  ) : (
                    <form onSubmit={handleApply} className="space-y-5">
                      <div>
                        <label className="block text-xs font-bold text-shield-text-lm mb-1.5 uppercase tracking-wider">{t('job_name')}</label>
                        <input
                          type="text"
                          required
                          className="w-full bg-shield-bg-light border-[1.5px] border-shield-border-l rounded-xl px-3 py-2.5 text-shield-text-l text-sm focus:border-shield-navy-lt outline-none transition-colors"
                          value={formData.name}
                          onChange={e => setFormData({...formData, name: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-shield-text-lm mb-1.5 uppercase tracking-wider">{t('job_email')}</label>
                        <input
                          type="email"
                          required
                          className="w-full bg-shield-bg-light border-[1.5px] border-shield-border-l rounded-xl px-3 py-2.5 text-shield-text-l text-sm focus:border-shield-navy-lt outline-none transition-colors"
                          value={formData.email}
                          onChange={e => setFormData({...formData, email: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-shield-text-lm mb-1.5 uppercase tracking-wider">{t('job_cv_label')}</label>
                        <label className="flex items-center justify-center gap-2 w-full bg-shield-bg-light border-[1.5px] border-dashed border-shield-border-l rounded-xl px-3 py-4 cursor-pointer hover:border-shield-navy-lt transition-colors">
                          <Upload className="h-4 w-4 text-shield-text-lm" />
                          <span className="text-sm text-shield-text-lm">
                            {cvFile ? cvFile.name : t('job_cv_placeholder')}
                          </span>
                          <input
                            type="file"
                            accept="application/pdf"
                            required
                            className="hidden"
                            onChange={e => setCvFile(e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-shield-text-lm mb-1.5 uppercase tracking-wider">{t('job_message')}</label>
                        <textarea
                          rows={4}
                          className="w-full bg-shield-bg-light border-[1.5px] border-shield-border-l rounded-xl px-3 py-2.5 text-shield-text-l text-sm focus:border-shield-navy-lt outline-none transition-colors"
                          value={formData.message}
                          onChange={e => setFormData({...formData, message: e.target.value})}
                        />
                      </div>
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={e => setConsent(e.target.checked)}
                          className="mt-1 h-4 w-4 rounded border-shield-border-l text-shield-link focus:ring-shield-navy-lt cursor-pointer"
                        />
                        <span className="text-xs text-shield-text-lm leading-relaxed">
                          {t('job_consent')}
                        </span>
                      </label>
                      <button
                        type="submit"
                        disabled={applying || !consent || !cvFile}
                        className="w-full bg-shield-black hover:bg-shield-navy-lt text-white font-heading font-bold text-base py-3.5 rounded-xl transition-all hover:-translate-y-[1px] disabled:opacity-50 uppercase tracking-widest"
                      >
                        {cvUploading ? t('job_uploading') : applying ? t('job_submitting') : t('job_submit')}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}