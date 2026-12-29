import { Pill, SectionCard } from '@flower-marketplace/frontend-core'
import { useEffect, useRef, useState } from 'react'
import { adminApi } from '../lib/api'
import type { AuthSession } from '../lib/session'

type Props = {
  session: AuthSession
  onBack: () => void
}

type FaviconFormState = {
  storefront: { faviconIco: string; faviconPng: string; appleTouchIcon: string }
  adminPanel: { faviconIco: string; faviconPng: string }
  vendorPanel: { faviconIco: string; faviconPng: string }
}

const EMPTY_FORM: FaviconFormState = {
  storefront: { faviconIco: '', faviconPng: '', appleTouchIcon: '' },
  adminPanel: { faviconIco: '', faviconPng: '' },
  vendorPanel: { faviconIco: '', faviconPng: '' },
}

function FaviconPreview({ url, label }: { url: string; label: string }) {
  if (!url) return <span className="fm-favicon-row__muted">تعریف نشده</span>
  return (
    <span className="fm-favicon-preview">
      <img
        alt={label}
        src={url}
        onError={(e) => {
          ;(e.target as HTMLImageElement).style.display = 'none'
        }}
      />
      <span dir="ltr">{url}</span>
    </span>
  )
}

function UploadButton({
  session,
  accept,
  label,
  onUploaded,
  disabled,
}: {
  session: AuthSession
  accept: string
  label: string
  onUploaded: (url: string) => void
  disabled?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploading(true)
      const result = await adminApi.uploadFavicon(session, file)
      onUploaded(result.url)
    } catch {
      // خطا توسط والد مدیریت می‌شود
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        accept={accept}
        style={{ display: 'none' }}
        onChange={handleChange}
        type="file"
      />
      <button
        className="fm-button fm-button--secondary fm-button--small"
        disabled={uploading || disabled}
        onClick={() => inputRef.current?.click()}
        type="button"
      >
        {uploading ? 'در حال بارگذاری...' : label}
      </button>
    </>
  )
}

function FaviconField({
  session,
  url,
  label,
  accept,
  onUrlChange,
}: {
  session: AuthSession
  url: string
  label: string
  accept: string
  onUrlChange: (url: string) => void
}) {
  return (
    <div className="fm-favicon-row">
      <div className="fm-favicon-row__meta">
        <span className="fm-favicon-row__label">{label}</span>
        {url ? (
          <FaviconPreview label={label} url={url} />
        ) : (
          <span className="fm-favicon-row__muted">فایلی بارگذاری نشده</span>
        )}
      </div>
      <div className="fm-favicon-actions">
        <UploadButton
          accept={accept}
          label={url ? 'جایگزینی' : 'بارگذاری'}
          onUploaded={onUrlChange}
          session={session}
        />
        {url ? (
          <button
            className="fm-button fm-button--ghost fm-button--small"
            style={{ color: 'var(--fm-danger)' }}
            onClick={() => onUrlChange('')}
            type="button"
          >
            حذف
          </button>
        ) : null}
      </div>
    </div>
  )
}

export function FaviconSettingsWorkspacePage({ session, onBack }: Props) {
  const [form, setForm] = useState<FaviconFormState>(EMPTY_FORM)
  const [savedSnapshot, setSavedSnapshot] = useState<FaviconFormState | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminApi
      .getFaviconSettings(session)
      .then((payload) => {
        const nextState: FaviconFormState = {
          storefront: {
            faviconIco: String(payload.storefront?.faviconIco ?? ''),
            faviconPng: String(payload.storefront?.faviconPng ?? ''),
            appleTouchIcon: String(payload.storefront?.appleTouchIcon ?? ''),
          },
          adminPanel: {
            faviconIco: String(payload.adminPanel?.faviconIco ?? ''),
            faviconPng: String(payload.adminPanel?.faviconPng ?? ''),
          },
          vendorPanel: {
            faviconIco: String(payload.vendorPanel?.faviconIco ?? ''),
            faviconPng: String(payload.vendorPanel?.faviconPng ?? ''),
          },
        }
        setForm(nextState)
        setSavedSnapshot(nextState)
      })
      .catch((requestError) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'دریافت تنظیمات با خطا مواجه شد',
        ),
      )
      .finally(() => setLoading(false))
  }, [session])

  async function handleSave() {
    try {
      setSaving(true)
      setError('')
      setMessage('')
      await adminApi.updateFaviconSettings(session, form)
      const payload = await adminApi.getFaviconSettings(session)
      const nextState: FaviconFormState = {
        storefront: {
          faviconIco: String(payload.storefront?.faviconIco ?? ''),
          faviconPng: String(payload.storefront?.faviconPng ?? ''),
          appleTouchIcon: String(payload.storefront?.appleTouchIcon ?? ''),
        },
        adminPanel: {
          faviconIco: String(payload.adminPanel?.faviconIco ?? ''),
          faviconPng: String(payload.adminPanel?.faviconPng ?? ''),
        },
        vendorPanel: {
          faviconIco: String(payload.vendorPanel?.faviconIco ?? ''),
          faviconPng: String(payload.vendorPanel?.faviconPng ?? ''),
        },
      }
      setForm(nextState)
      setSavedSnapshot(nextState)
      setMessage('تنظیمات فاوایکون ذخیره شد.')
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'ذخیره تنظیمات با خطا مواجه شد',
      )
    } finally {
      setSaving(false)
    }
  }

  function updateField(
    section: 'storefront' | 'adminPanel' | 'vendorPanel',
    field: string,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [section]: { ...current[section], [field]: value },
    }))
  }

  const hasChanges = JSON.stringify(form) !== JSON.stringify(savedSnapshot)

  return (
    <div className="fm-stack">
      <SectionCard
        eyebrow="تنظیمات ظاهری"
        title="مدیریت فاوایکون‌ها"
        description="آیکون مرورگر فروشگاه، پنل مدیریت و پنل فروشنده را از این بخش مدیریت کنید."
        actions={
          <button className="fm-button fm-button--ghost" onClick={onBack} type="button">
            بازگشت
          </button>
        }
      >
        <div className="fm-chip-bar">
          <Pill tone={savedSnapshot?.storefront.faviconIco || savedSnapshot?.storefront.faviconPng ? 'success' : 'neutral'}>
            {savedSnapshot?.storefront.faviconIco || savedSnapshot?.storefront.faviconPng
              ? 'فروشگاه: ثبت شده'
              : 'فروشگاه: ثبت نشده'}
          </Pill>
          <Pill tone={savedSnapshot?.adminPanel.faviconIco || savedSnapshot?.adminPanel.faviconPng ? 'success' : 'neutral'}>
            {savedSnapshot?.adminPanel.faviconIco || savedSnapshot?.adminPanel.faviconPng
              ? 'ادمین: ثبت شده'
              : 'ادمین: ثبت نشده'}
          </Pill>
          <Pill tone={savedSnapshot?.vendorPanel.faviconIco || savedSnapshot?.vendorPanel.faviconPng ? 'success' : 'neutral'}>
            {savedSnapshot?.vendorPanel.faviconIco || savedSnapshot?.vendorPanel.faviconPng
              ? 'فروشنده: ثبت شده'
              : 'فروشنده: ثبت نشده'}
          </Pill>
        </div>
      </SectionCard>

      {loading ? <p className="fm-favicon-row__muted">در حال بارگذاری تنظیمات...</p> : null}

      <SectionCard
        eyebrow="فروشگاه"
        title="فاوایکون فروشگاه"
        description="نمایش در تب مرورگر برای صفحات عمومی سایت"
      >
        <div className="fm-stack">
          <FaviconField
            accept=".ico"
            label="آیکون ICO (.ico)"
            onUrlChange={(url) => updateField('storefront', 'faviconIco', url)}
            session={session}
            url={form.storefront.faviconIco}
          />
          <FaviconField
            accept=".png"
            label="آیکون PNG (.png)"
            onUrlChange={(url) => updateField('storefront', 'faviconPng', url)}
            session={session}
            url={form.storefront.faviconPng}
          />
          <FaviconField
            accept=".png"
            label="آیکون اپل تاچ (.png)"
            onUrlChange={(url) => updateField('storefront', 'appleTouchIcon', url)}
            session={session}
            url={form.storefront.appleTouchIcon}
          />
        </div>
      </SectionCard>

      <SectionCard eyebrow="پنل مدیریت" title="فاوایکون پنل ادمین" description="نمایش در تب مرورگر پنل مدیریت">
        <div className="fm-stack">
          <FaviconField
            accept=".ico"
            label="آیکون ICO (.ico)"
            onUrlChange={(url) => updateField('adminPanel', 'faviconIco', url)}
            session={session}
            url={form.adminPanel.faviconIco}
          />
          <FaviconField
            accept=".png"
            label="آیکون PNG (.png)"
            onUrlChange={(url) => updateField('adminPanel', 'faviconPng', url)}
            session={session}
            url={form.adminPanel.faviconPng}
          />
        </div>
      </SectionCard>

      <SectionCard eyebrow="پنل فروشندگان" title="فاوایکون پنل فروشنده" description="نمایش در تب مرورگر پنل فروشنده">
        <div className="fm-stack">
          <FaviconField
            accept=".ico"
            label="آیکون ICO (.ico)"
            onUrlChange={(url) => updateField('vendorPanel', 'faviconIco', url)}
            session={session}
            url={form.vendorPanel.faviconIco}
          />
          <FaviconField
            accept=".png"
            label="آیکون PNG (.png)"
            onUrlChange={(url) => updateField('vendorPanel', 'faviconPng', url)}
            session={session}
            url={form.vendorPanel.faviconPng}
          />
        </div>
      </SectionCard>

      <div className="fm-chip-bar">
        <button
          className="fm-button fm-button--primary"
          disabled={saving || !hasChanges}
          onClick={handleSave}
          type="button"
        >
          {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
        </button>
        {hasChanges ? <Pill tone="warning">تغییر ذخیره نشده</Pill> : null}
      </div>

      {message ? <p className="fm-notice fm-notice--success">{message}</p> : null}
      {error ? <p className="fm-notice fm-notice--danger">{error}</p> : null}
    </div>
  )
}
