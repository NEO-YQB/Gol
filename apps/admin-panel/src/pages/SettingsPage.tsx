import { SectionCard } from '@flower-marketplace/frontend-core'

type SettingsPageProps = {
  onOpenSmsWorkspace: () => void
  onOpenPaymentGatewayWorkspace: () => void
  onOpenSeoSettingsWorkspace: () => void
  onOpenStorefrontInfoPagesWorkspace: () => void
  onOpenFaviconSettingsWorkspace: () => void
  onOpenVendorMembershipSettingsWorkspace: () => void
}

export function SettingsPage({
  onOpenSmsWorkspace,
  onOpenPaymentGatewayWorkspace,
  onOpenSeoSettingsWorkspace,
  onOpenStorefrontInfoPagesWorkspace,
  onOpenFaviconSettingsWorkspace,
  onOpenVendorMembershipSettingsWorkspace,
}: SettingsPageProps) {
  return (
    <div className="fm-stack">
      <SectionCard
        eyebrow="مرکز تنظیمات"
        title="تنظیمات سراسری"
        description="هر بخش را از طریق میزکار اختصاصی خودش مدیریت کنید."
      >
        <div className="fm-settings-grid">
          <button className="fm-button fm-button--ghost" onClick={onOpenSmsWorkspace} type="button">
            تنظیمات پیامک
          </button>
          <button className="fm-button fm-button--ghost" onClick={onOpenStorefrontInfoPagesWorkspace} type="button">
            صفحات اطلاعاتی سایت
          </button>
          <button className="fm-button fm-button--ghost" onClick={onOpenSeoSettingsWorkspace} type="button">
            تنظیمات سئو
          </button>
          <button className="fm-button fm-button--ghost" onClick={onOpenPaymentGatewayWorkspace} type="button">
            درگاه پرداخت
          </button>
          <button className="fm-button fm-button--ghost" onClick={onOpenFaviconSettingsWorkspace} type="button">
            فاوایکون سایت و پنل‌ها
          </button>
          <button className="fm-button fm-button--ghost" onClick={onOpenVendorMembershipSettingsWorkspace} type="button">
            حق عضویت فروشندگان
          </button>
        </div>
      </SectionCard>
    </div>
  )
}
