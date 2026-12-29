import { SectionCard } from '@flower-marketplace/frontend-core'
import { useEffect, useMemo, useState } from 'react'
import { adminApi, type SeoSettingsResponse } from '../lib/api'
import type { AuthSession } from '../lib/session'

type Props = {
  session: AuthSession
  onBack: () => void
}

const DEFAULT_FORM: SeoSettingsResponse = {
  siteUrl: 'https://golino.shop',
  siteName: 'گلینو',
  googleSearchConsoleVerification: '',
  googleTagManagerId: '',
  googleAnalyticsId: '',
  robotsTxt: 'User-agent: *\nAllow: /\nSitemap: https://golino.shop/sitemap.xml',
  sitemapEnabled: true,
  sitemapChangeFrequency: 'weekly',
  sitemapPriority: '0.7',
}

function FieldCard({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <SectionCard eyebrow="تنظیمات سئو" title={title} description={description}>
      {children}
    </SectionCard>
  )
}

export function SeoSettingsWorkspacePage({ session, onBack }: Props) {
  const [form, setForm] = useState<SeoSettingsResponse>(DEFAULT_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi
      .getSeoSettings(session)
      .then((payload) => setForm({ ...DEFAULT_FORM, ...payload }))
      .catch((requestError) =>
        setError(
          requestError instanceof Error ? requestError.message : 'دریافت تنظیمات سئو ناموفق بود',
        ),
      )
      .finally(() => setLoading(false))
  }, [session])

  const previewSiteUrl = useMemo(
    () => form.siteUrl.trim() || DEFAULT_FORM.siteUrl,
    [form.siteUrl],
  )

  async function handleSave() {
    try {
      setSaving(true)
      setError('')
      setMessage('')
      const payload = await adminApi.updateSeoSettings(session, form)
      setForm({ ...DEFAULT_FORM, ...payload })
      setMessage('تنظیمات سئو ذخیره شد.')
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'ذخیره تنظیمات سئو ناموفق بود',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fm-stack">
      <SectionCard
        eyebrow="سئو و خزنده‌ها"
        title="تنظیمات سئو"
        description="تنظیمات کلیدی سئو، تگ‌های تأیید و نقشه سایت را در این بخش مدیریت کنید."
        actions={
          <button className="fm-button fm-button--ghost" onClick={onBack} type="button">
            بازگشت
          </button>
        }
      >
        <div className="fm-settings-grid">
          <div className="fm-favicon-row">
            <div className="fm-favicon-row__meta">
              <span className="fm-favicon-row__muted">نشانی اصلی سایت</span>
              <strong dir="ltr">{previewSiteUrl}</strong>
            </div>
          </div>
          <div className="fm-favicon-row">
            <div className="fm-favicon-row__meta">
              <span className="fm-favicon-row__muted">نقشه سایت (Sitemap)</span>
              <strong>{form.sitemapEnabled ? 'فعال' : 'غیرفعال'}</strong>
            </div>
          </div>
          <div className="fm-favicon-row">
            <div className="fm-favicon-row__meta">
              <span className="fm-favicon-row__muted">تأیید سرچ کنسول</span>
              <strong>{form.googleSearchConsoleVerification ? 'ثبت شده' : 'ثبت نشده'}</strong>
            </div>
          </div>
        </div>
      </SectionCard>

      <FieldCard title="هویت سایت" description="دامنه و نام نمایشی سایت را تنظیم کنید.">
        <div className="fm-grid fm-grid--2">
          <label className="fm-field">
            <span>نشانی سایت</span>
            <input
              dir="ltr"
              value={form.siteUrl}
              onChange={(e) => setForm((c) => ({ ...c, siteUrl: e.target.value }))}
            />
          </label>
          <label className="fm-field">
            <span>نام سایت</span>
            <input
              value={form.siteName}
              onChange={(e) => setForm((c) => ({ ...c, siteName: e.target.value }))}
            />
          </label>
        </div>
      </FieldCard>

      <FieldCard
        title="تأیید و آمارگیرها"
        description="کد تأیید گوگل سرچ کنسول، تگ‌منیجر و آنالیتیکس را وارد کنید."
      >
        <div className="fm-settings-grid">
          <label className="fm-field">
            <span>کد تأیید سرچ کنسول</span>
            <input
              dir="ltr"
              value={form.googleSearchConsoleVerification}
              onChange={(e) =>
                setForm((c) => ({ ...c, googleSearchConsoleVerification: e.target.value }))
              }
            />
          </label>
          <label className="fm-field">
            <span>شناسه تگ‌منیجر (GTM)</span>
            <input
              dir="ltr"
              value={form.googleTagManagerId}
              onChange={(e) => setForm((c) => ({ ...c, googleTagManagerId: e.target.value }))}
            />
          </label>
          <label className="fm-field">
            <span>شناسه گوگل آنالیتیکس (GA)</span>
            <input
              dir="ltr"
              value={form.googleAnalyticsId}
              onChange={(e) => setForm((c) => ({ ...c, googleAnalyticsId: e.target.value }))}
            />
          </label>
        </div>
      </FieldCard>

      <FieldCard title="فایل robots.txt" description="دستورالعمل دسترسی خزنده‌های جستجوگر.">
        <label className="fm-field">
          <span>محتوای robots.txt</span>
          <textarea
            dir="ltr"
            rows={10}
            value={form.robotsTxt}
            onChange={(e) => setForm((c) => ({ ...c, robotsTxt: e.target.value }))}
          />
        </label>
      </FieldCard>

      <FieldCard title="نقشه سایت (sitemap.xml)" description="وضعیت و اولویت پیش‌فرض نقشه سایت.">
        <div className="fm-settings-grid">
          <label className="fm-field">
            <span>وضعیت نقشه سایت</span>
            <select
              value={String(form.sitemapEnabled)}
              onChange={(e) => setForm((c) => ({ ...c, sitemapEnabled: e.target.value === 'true' }))}
            >
              <option value="true">فعال</option>
              <option value="false">غیرفعال</option>
            </select>
          </label>
          <label className="fm-field">
            <span>بازه به‌روزرسانی</span>
            <select
              value={form.sitemapChangeFrequency}
              onChange={(e) =>
                setForm((c) => ({
                  ...c,
                  sitemapChangeFrequency: e.target.value as SeoSettingsResponse['sitemapChangeFrequency'],
                }))
              }
            >
              <option value="daily">روزانه</option>
              <option value="weekly">هفتگی</option>
              <option value="monthly">ماهانه</option>
            </select>
          </label>
          <label className="fm-field">
            <span>اولویت پیش‌فرض</span>
            <input
              dir="ltr"
              value={form.sitemapPriority}
              onChange={(e) => setForm((c) => ({ ...c, sitemapPriority: e.target.value }))}
            />
          </label>
        </div>
      </FieldCard>

      <SectionCard eyebrow="ذخیره" title="ثبت تغییرات" description="پس از ذخیره، تنظیمات روی سایت اعمال می‌شود.">
        <div className="fm-chip-bar">
          <button
            className="fm-button fm-button--primary"
            disabled={saving}
            onClick={handleSave}
            type="button"
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
          </button>
        </div>
        {loading ? <p className="fm-favicon-row__muted" style={{ marginTop: 10 }}>در حال بارگذاری...</p> : null}
        {message ? <p className="fm-notice fm-notice--success" style={{ marginTop: 12 }}>{message}</p> : null}
        {error ? <p className="fm-notice fm-notice--danger" style={{ marginTop: 12 }}>{error}</p> : null}
      </SectionCard>
    </div>
  )
}
