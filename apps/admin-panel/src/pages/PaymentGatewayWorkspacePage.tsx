import { SectionCard } from '@flower-marketplace/frontend-core'
import { useEffect, useMemo, useState } from 'react'
import { adminApi, type PaymentGatewayConfigResponse } from '../lib/api'
import type { AuthSession } from '../lib/session'

type Props = {
  session: AuthSession
  onBack: () => void
}

type GatewayFormState = {
  id?: number
  key: string
  displayName: string
  driver: string
  sandboxMode: boolean
  isActive: boolean
  isDefault: boolean
  priority: string
  merchantId: string
  apiBaseUrl: string
  callbackUrl: string
  returnUrl: string
  notes: string
}

const DEFAULT_FORM: GatewayFormState = {
  key: 'zarinpal-main',
  displayName: 'زرین‌پال',
  driver: 'zarinpal',
  sandboxMode: false,
  isActive: true,
  isDefault: true,
  priority: '1',
  merchantId: '',
  apiBaseUrl: '',
  callbackUrl: '',
  returnUrl: '',
  notes: '',
}

function toGatewayForm(gateway: PaymentGatewayConfigResponse): GatewayFormState {
  return {
    id: gateway.id,
    key: gateway.key,
    displayName: gateway.displayName,
    driver: gateway.driver,
    sandboxMode: gateway.sandboxMode,
    isActive: gateway.isActive,
    isDefault: gateway.isDefault,
    priority: String(gateway.priority),
    merchantId: String(gateway.merchantConfig?.merchantId ?? gateway.merchantConfig?.merchant_id ?? ''),
    apiBaseUrl: String(gateway.technicalConfig?.baseUrl ?? ''),
    callbackUrl: gateway.callbackUrl ?? '',
    returnUrl: gateway.returnUrl ?? '',
    notes: gateway.notes ?? '',
  }
}

export function PaymentGatewayWorkspacePage({ session, onBack }: Props) {
  const [gateways, setGateways] = useState<PaymentGatewayConfigResponse[]>([])
  const [form, setForm] = useState<GatewayFormState>(DEFAULT_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi
      .getPaymentGateways(session)
      .then((payload) => {
        setGateways(payload)
        const zarinpalGateways = payload.filter((item) => item.driver === 'zarinpal')
        const existing =
          zarinpalGateways.find((item) => item.isActive && item.isDefault) ||
          zarinpalGateways.find((item) => item.isActive && !item.sandboxMode) ||
          zarinpalGateways[0]
        if (existing) {
          setForm(toGatewayForm(existing))
        }
      })
      .catch((requestError) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'دریافت تنظیمات درگاه با خطا مواجه شد',
        ),
      )
      .finally(() => setLoading(false))
  }, [session])

  const activeGatewayLabel = useMemo(() => {
    const active =
      gateways.find((item) => item.isActive && item.isDefault) ||
      gateways.find((item) => item.isActive)
    return active
      ? `${active.displayName} (${active.key}) — ${active.sandboxMode ? 'آزمایشی' : 'واقعی'}`
      : 'ثبت نشده'
  }, [gateways])

  async function handleSave() {
    const apiBaseUrl = form.apiBaseUrl.trim().replace(/\/+$/, '')
    const expectedBaseUrl = form.sandboxMode
      ? 'https://sandbox.zarinpal.com'
      : 'https://payment.zarinpal.com'
    if (apiBaseUrl && apiBaseUrl !== expectedBaseUrl) {
      setError('آدرس API با حالت واقعی/آزمایشی انتخاب‌شده سازگار نیست؛ برای انتخاب خودکار آن را خالی بگذارید.')
      return
    }
    try {
      setSaving(true)
      setError('')
      setMessage('')
      const body = {
        key: form.key.trim(),
        displayName: form.displayName.trim(),
        driver: form.driver,
        sandboxMode: form.sandboxMode,
        isActive: form.isActive,
        isDefault: form.isDefault,
        priority: Number(form.priority || 1),
        merchantConfig: {
          ...gateways.find((item) => item.id === form.id)?.merchantConfig,
          merchantId: form.merchantId.trim(),
        },
        technicalConfig: {
          ...gateways.find((item) => item.id === form.id)?.technicalConfig,
          baseUrl: apiBaseUrl,
        },
        callbackUrl: form.callbackUrl.trim(),
        returnUrl: form.returnUrl.trim(),
        notes: form.notes,
      }

      const saved = form.id
        ? await adminApi.updatePaymentGateway(session, form.id, body)
        : await adminApi.createPaymentGateway(session, body)
      setForm(toGatewayForm(saved))

      const payload = await adminApi.getPaymentGateways(session)
      setGateways(payload)
      setMessage('تنظیمات درگاه پرداخت ذخیره شد.')
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'ذخیره تنظیمات درگاه با خطا مواجه شد',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fm-stack">
      <SectionCard
        eyebrow="تنظیمات مالی"
        title="مدیریت درگاه پرداخت"
        description="درگاه واقعی و آزمایشی زرین‌پال را از این بخش مدیریت کنید."
        actions={
          <button className="fm-button fm-button--ghost" onClick={onBack} type="button">
            بازگشت
          </button>
        }
      >
        <p className="fm-favicon-row__muted" style={{ margin: 0 }}>
          درگاه فعال فعلی: <strong>{activeGatewayLabel}</strong>
        </p>
      </SectionCard>

      <SectionCard
        eyebrow="پیکربندی درگاه"
        title="تنظیمات زرین‌پال"
        description="برای مرچنت واقعی، حالت آزمایشی را خاموش و گزینه‌های فعال و پیش‌فرض را روشن کنید."
      >
        {loading ? <p className="fm-favicon-row__muted">در حال بارگذاری درگاه‌ها...</p> : null}

        <label className="fm-field" style={{ marginBottom: 14 }}>
          <span>انتخاب درگاه برای ویرایش</span>
          <select
            disabled={loading || saving}
            value={form.id ?? ''}
            onChange={(event) => {
              const selected = gateways.find((item) => item.id === Number(event.target.value))
              setForm(selected ? toGatewayForm(selected) : { ...DEFAULT_FORM })
              setError('')
              setMessage('')
            }}
          >
            <option value="">درگاه جدید</option>
            {gateways
              .filter((item) => item.driver === 'zarinpal')
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.displayName} ({item.key}) — {item.sandboxMode ? 'آزمایشی' : 'واقعی'}
                </option>
              ))}
          </select>
        </label>

        <div className="fm-settings-grid">
          <label className="fm-field">
            <span>کلید درگاه</span>
            <input dir="ltr" onChange={(e) => setForm((c) => ({ ...c, key: e.target.value }))} type="text" value={form.key} />
          </label>
          <label className="fm-field">
            <span>نام نمایشی</span>
            <input onChange={(e) => setForm((c) => ({ ...c, displayName: e.target.value }))} type="text" value={form.displayName} />
          </label>
          <label className="fm-field">
            <span>نوع درگاه (درایور)</span>
            <input dir="ltr" onChange={(e) => setForm((c) => ({ ...c, driver: e.target.value }))} type="text" value={form.driver} />
          </label>
          <label className="fm-field">
            <span>کد مرچنت</span>
            <input dir="ltr" autoComplete="off" onChange={(e) => setForm((c) => ({ ...c, merchantId: e.target.value }))} type="password" value={form.merchantId} />
          </label>
          <label className="fm-field">
            <span>نشانی API (اختیاری)</span>
            <input dir="ltr" placeholder="خالی: انتخاب خودکار" onChange={(e) => setForm((c) => ({ ...c, apiBaseUrl: e.target.value }))} type="url" value={form.apiBaseUrl} />
          </label>
          <label className="fm-field">
            <span>نشانی بازگشت سرور (Callback)</span>
            <input dir="ltr" onChange={(e) => setForm((c) => ({ ...c, callbackUrl: e.target.value }))} type="text" value={form.callbackUrl} />
          </label>
          <label className="fm-field">
            <span>نشانی صفحه نتیجه (Return)</span>
            <input dir="ltr" onChange={(e) => setForm((c) => ({ ...c, returnUrl: e.target.value }))} type="text" value={form.returnUrl} />
          </label>
          <label className="fm-field">
            <span>اولویت</span>
            <input dir="ltr" onChange={(e) => setForm((c) => ({ ...c, priority: e.target.value }))} type="number" value={form.priority} />
          </label>
          <label className="fm-field">
            <span>یادداشت</span>
            <input onChange={(e) => setForm((c) => ({ ...c, notes: e.target.value }))} type="text" value={form.notes} />
          </label>
        </div>

        <p className="fm-favicon-row__muted" style={{ marginTop: 12 }}>
          نشانی بازگشت باید با مسیر <code dir="ltr">/v1/payments/callback/{form.key || '{key}'}</code> و نشانی صفحه نتیجه با <code dir="ltr">/payment/thank-you</code> تنظیم شود.
        </p>

        {form.sandboxMode ? (
          <p className="fm-notice fm-notice--danger" style={{ marginTop: 10 }}>
            حالت آزمایشی روشن است؛ برای دریافت پرداخت واقعی آن را خاموش کنید.
          </p>
        ) : null}

        <div className="fm-chip-bar" style={{ marginTop: 14, fontSize: '0.88rem' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <input checked={form.sandboxMode} onChange={(e) => setForm((c) => ({ ...c, sandboxMode: e.target.checked }))} type="checkbox" />
            حالت آزمایشی (بدون پرداخت واقعی)
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <input checked={form.isActive} onChange={(e) => setForm((c) => ({ ...c, isActive: e.target.checked }))} type="checkbox" />
            فعال
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <input checked={form.isDefault} onChange={(e) => setForm((c) => ({ ...c, isDefault: e.target.checked }))} type="checkbox" />
            درگاه پیش‌فرض
          </label>
        </div>

        <div className="fm-chip-bar" style={{ marginTop: 16 }}>
          <button
            className="fm-button fm-button--primary"
            disabled={loading || saving || !form.key.trim() || !form.merchantId.trim() || !form.callbackUrl.trim() || !form.returnUrl.trim()}
            onClick={handleSave}
            type="button"
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات درگاه'}
          </button>
        </div>

        {message ? <p className="fm-notice fm-notice--success" style={{ marginTop: 12 }}>{message}</p> : null}
        {error ? <p className="fm-notice fm-notice--danger" style={{ marginTop: 12 }}>{error}</p> : null}
      </SectionCard>
    </div>
  )
}
