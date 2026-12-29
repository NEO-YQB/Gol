import { Pill, SectionCard, StatCard } from '@flower-marketplace/frontend-core'
import { useEffect, useMemo, useState } from 'react'
import { LoadableState } from '../components/LoadableState'
import { vendorApi } from '../lib/api'
import { formatFaNumber, makeStats, readText } from '../lib/normalize'
import type { AuthSession } from '../lib/session'

type SummaryRecord = Record<string, unknown>

const healthStatusMap: Record<string, string> = {
  HEALTHY: 'سالم',
  GOOD: 'مطلوب',
  WARNING: 'نیازمند توجه',
  AT_RISK: 'در معرض ریسک',
  CRITICAL: 'بحرانی',
  RESTRICTED: 'محدودشده',
  SUSPENDED: 'تعلیق‌شده',
  UNKNOWN: 'نامشخص',
}

function translateHealthStatus(status: string) {
  return healthStatusMap[status.toUpperCase()] ?? status
}

export function ReviewsPage({ session }: { session: AuthSession }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState(() => makeStats([]))
  const [policyText, setPolicyText] = useState('')
  const [store, setStore] = useState<SummaryRecord>({})
  const [restrictions, setRestrictions] = useState<SummaryRecord>({})
  const [explanation, setExplanation] = useState<SummaryRecord>({})

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const [health, policy] = await Promise.all([
          vendorApi.getHealthSummary(session),
          vendorApi.getPolicyRestrictions(session),
        ])
        if (!active) return

        const storeRecord = ((health as Record<string, unknown>).store as Record<string, unknown>) ?? {}
        const explanationRecord = ((policy as Record<string, unknown>).explanation as Record<string, unknown>) ?? {}
        const restrictionsRecord = ((policy as Record<string, unknown>).restrictions as Record<string, unknown>) ?? {}

        setStats(
          makeStats([
            {
              label: 'میانگین امتیاز',
              value: formatFaNumber(Number(storeRecord.customerRatingAverage ?? 0)),
              delta: `${formatFaNumber(Number(storeRecord.customerRatingCount ?? 0))} نظر`,
              detail: 'میانگین رضایت و تعداد نظرهای مشتری',
              tone: 'success',
            },
            {
              label: 'امتیاز سلامت',
              value: formatFaNumber(Number(storeRecord.vendorHealthScore ?? 0)),
              delta: translateHealthStatus(readText(storeRecord, ['vendorHealthStatus'], 'UNKNOWN')),
              detail: 'خروجی خلاصه سلامت فروشگاه',
              tone: 'warning',
            },
            {
              label: 'بازبینی دستی',
              value: restrictionsRecord.manualReviewRequired ? 'فعال' : 'غیرفعال',
              delta: restrictionsRecord.blockNewDiscounts ? 'تخفیف محدود' : 'تخفیف آزاد',
              detail: 'وضعیت محدودیت‌های موثر روی فروشگاه',
              tone: 'danger',
            },
          ]),
        )
        setStore(storeRecord)
        setRestrictions(restrictionsRecord)
        setExplanation(explanationRecord)
        setPolicyText(readText(explanationRecord, ['note'], 'فعلاً توضیح اضافه‌ای برای قوانین و محدودیت‌های فعال ثبت نشده است.'))
      } catch (loadError) {
        if (!active) return
        setError(loadError instanceof Error ? loadError.message : 'خطا در بارگذاری کیفیت و سلامت فروشگاه')
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [session])

  const healthSnapshot = useMemo(
    () => [
      { label: 'امتیاز سلامت', value: formatFaNumber(Number(store.vendorHealthScore ?? 0)) },
      { label: 'وضعیت سلامت', value: translateHealthStatus(readText(store, ['vendorHealthStatus'], 'UNKNOWN')) },
      { label: 'میانگین امتیاز مشتری', value: formatFaNumber(Number(store.customerRatingAverage ?? 0)) },
      { label: 'تعداد نظرها', value: formatFaNumber(Number(store.customerRatingCount ?? 0)) },
    ],
    [store],
  )

  const restrictionSnapshot = useMemo(
    () => [
      {
        label: 'بازبینی دستی',
        value: restrictions.manualReviewRequired ? 'فعال' : 'غیرفعال',
      },
      {
        label: 'تخفیف جدید',
        value: restrictions.blockNewDiscounts ? 'محدود شده' : 'آزاد',
      },
      {
        label: 'پرداخت / آزادسازی',
        value: restrictions.blockPayouts ? 'مسدود' : 'فعال',
      },
      {
        label: 'نوع سیاست فعال',
        value: readText(explanation, ['policyName', 'policyType', 'title'], '—'),
      },
    ],
    [explanation, restrictions],
  )

  return (
    <div className="fm-stack">
      <LoadableState loading={loading} error={error}>
        <div className="vendor-review-grid">
          {stats.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>

        <SectionCard
          eyebrow="بینش سلامت"
          title="جمع‌بندی وضعیت کیفیت و قوانین"
          description="در این بخش می‌توانید ببینید چه مواردی روی امتیاز سلامت فروشگاه اثر گذاشته‌اند و چه محدودیتی فعال است."
          actions={<Pill tone="warning">نمای قوانین</Pill>}
        >
          <div className="vendor-review-layout">
            <div className="vendor-review-column">
              <div className="vendor-review-detail-grid">
                {healthSnapshot.map((item) => (
                  <article className="vendor-review-detail-item" key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </article>
                ))}
              </div>

              <div className="vendor-note-card">{policyText}</div>
            </div>

            <div className="vendor-review-column">
              <div className="vendor-review-restrictions">
                {restrictionSnapshot.map((item) => (
                  <article className="vendor-review-restriction-item" key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </article>
                ))}
              </div>

              <div className="vendor-next-step">
                <strong>راهنمای امتیاز سلامت</strong>
                <p>با پاسخ سریع به سفارش‌ها و تیکت‌ها، امتیاز سلامت فروشگاه بالا می‌ماند و محدودیتی روی تخفیف یا تسویه اعمال نمی‌شود.</p>
              </div>
            </div>
          </div>
        </SectionCard>
      </LoadableState>
    </div>
  )
}
