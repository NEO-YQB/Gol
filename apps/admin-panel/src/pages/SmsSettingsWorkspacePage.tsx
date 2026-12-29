import { Pill, SectionCard } from '@flower-marketplace/frontend-core'
import { useEffect, useState } from 'react'
import { adminApi } from '../lib/api'
import type { AuthSession } from '../lib/session'

type Props = {
  session: AuthSession
  onBack: () => void
}

type SmsSettingsState = {
  apiKey: string
  templateId: string
  lineNumber: string
  hasApiKey?: boolean
}

function maskSecret(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 'خالی'
  if (trimmed.length <= 6) return '••••••'
  return `${trimmed.slice(0, 3)}••••••${trimmed.slice(-3)}`
}

export function SmsSettingsWorkspacePage({ session, onBack }: Props) {
  const [form, setForm] = useState<SmsSettingsState>({ apiKey: '', templateId: '', lineNumber: '' })
  const [savedSnapshot, setSavedSnapshot] = useState<SmsSettingsState | null>(null)
  const [testPhoneNumber, setTestPhoneNumber] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)

  useEffect(() => {
    adminApi
      .getSmsSettings(session)
      .then((payload) => {
        const nextState = {
          apiKey: String(payload.apiKey ?? ''),
          templateId: String(payload.templateId ?? ''),
          lineNumber: String(payload.lineNumber ?? ''),
          hasApiKey: Boolean(payload.hasApiKey),
        }
        setForm(nextState)
        setSavedSnapshot(nextState)
      })
      .catch((requestError) =>
        setError(
          requestError instanceof Error ? requestError.message : 'دریافت تنظیمات با خطا مواجه شد',
        ),
      )
      .finally(() => setLoading(false))
  }, [session])

  async function handleSave() {
    try {
      setSaving(true)
      setError('')
      setMessage('')
      await adminApi.updateSmsSettings(session, {
        apiKey: form.apiKey,
        templateId: form.templateId,
        lineNumber: form.lineNumber,
      })
      const payload = await adminApi.getSmsSettings(session)
      const nextState = {
        apiKey: String(payload.apiKey ?? ''),
        templateId: String(payload.templateId ?? ''),
        lineNumber: String(payload.lineNumber ?? ''),
        hasApiKey: Boolean(payload.hasApiKey),
      }
      setForm(nextState)
      setSavedSnapshot(nextState)
      setMessage('تنظیمات پیامکی ذخیره شد.')
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'ذخیره تنظیمات با خطا مواجه شد',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleTest() {
    try {
      setTesting(true)
      setError('')
      setMessage('')
      await adminApi.testSmsSettings(session, testPhoneNumber)
      setMessage('پیامک آزمایشی با موفقیت ارسال شد.')
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'ارسال پیامک آزمایشی با خطا مواجه شد',
      )
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="fm-stack">
      <SectionCard
        eyebrow="تنظیمات پیامک"
        title="مدیریت سامانه پیامکی"
        description="کلید دسترسی، شناسه قالب و ارسال پیامک آزمایشی را اینجا مدیریت کنید."
        actions={
          <button className="fm-button fm-button--ghost" onClick={onBack} type="button">
            بازگشت
          </button>
        }
      >
        <div className="fm-chip-bar">
          <Pill tone={form.hasApiKey ? 'success' : 'neutral'}>
            {form.hasApiKey ? 'کلید دسترسی ثبت شده' : 'کلید دسترسی ثبت نشده'}
          </Pill>
          <Pill tone={savedSnapshot?.templateId ? 'success' : 'neutral'}>
            {savedSnapshot?.templateId ? `شناسه قالب: ${savedSnapshot.templateId}` : 'قالب ثبت نشده'}
          </Pill>
          <Pill tone={savedSnapshot?.lineNumber ? 'success' : 'neutral'}>
            {savedSnapshot?.lineNumber ? 'خط ارسال ثبت شده' : 'خط ارسال ثبت نشده'}
          </Pill>
        </div>
      </SectionCard>

      <SectionCard
        eyebrow="سرویس پیامک"
        title="پیکربندی سامانه پیامک"
        description="اطلاعات اتصال به سرویس پیامک را وارد و ذخیره کنید."
      >
        {loading ? <p className="fm-favicon-row__muted">در حال بارگذاری تنظیمات...</p> : null}
        <div className="fm-settings-grid">
          <label className="fm-field">
            <span>کلید دسترسی (API Key)</span>
            <input
              dir="ltr"
              onChange={(event) => setForm((current) => ({ ...current, apiKey: event.target.value }))}
              type="text"
              value={form.apiKey}
            />
          </label>
          <label className="fm-field">
            <span>شناسه قالب پیامک</span>
            <input
              dir="ltr"
              onChange={(event) => setForm((current) => ({ ...current, templateId: event.target.value }))}
              type="text"
              value={form.templateId}
            />
          </label>
          <label className="fm-field">
            <span>شماره خط ارسال</span>
            <input
              dir="ltr"
              onChange={(event) => setForm((current) => ({ ...current, lineNumber: event.target.value }))}
              type="text"
              value={form.lineNumber}
            />
          </label>
        </div>
        <div className="fm-chip-bar" style={{ marginTop: 14 }}>
          <button
            className="fm-button fm-button--primary"
            disabled={saving}
            onClick={handleSave}
            type="button"
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
          </button>
        </div>
        <div className="fm-favicon-row" style={{ marginTop: 14 }}>
          <div className="fm-favicon-row__meta">
            <span className="fm-favicon-row__label">کلید ذخیره‌شده فعلی</span>
            <span className="fm-favicon-row__muted" dir="ltr">
              {maskSecret(savedSnapshot?.apiKey || '')}
            </span>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        eyebrow="آزمایش اتصال"
        title="ارسال پیامک آزمایشی"
        description="برای بررسی صحت تنظیمات، یک کد تایید آزمایشی ارسال کنید."
      >
        <div className="fm-grid fm-grid--2">
          <label className="fm-field">
            <span>شماره موبایل آزمایشی</span>
            <input
              dir="ltr"
              onChange={(event) => setTestPhoneNumber(event.target.value)}
              placeholder="09121234567"
              type="text"
              value={testPhoneNumber}
            />
          </label>
        </div>
        <div className="fm-chip-bar" style={{ marginTop: 14 }}>
          <button
            className="fm-button fm-button--secondary"
            disabled={testing || testPhoneNumber.trim().length < 10}
            onClick={handleTest}
            type="button"
          >
            {testing ? 'در حال ارسال...' : 'ارسال پیامک آزمایشی'}
          </button>
        </div>
        {message ? <p className="fm-notice fm-notice--success" style={{ marginTop: 12 }}>{message}</p> : null}
        {error ? <p className="fm-notice fm-notice--danger" style={{ marginTop: 12 }}>{error}</p> : null}
      </SectionCard>
    </div>
  )
}
