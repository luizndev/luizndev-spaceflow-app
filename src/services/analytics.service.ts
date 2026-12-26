declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

function gtag(..._command: unknown[]) {
  window.dataLayer ??= []
  window.dataLayer.push(arguments)
}

export function startAnalytics(measurementId: string) {
  gtag('js', new Date())
  gtag('config', measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_referrer: '',
    page_location: window.location.origin,
  })
}

export function trackPage(path: string) {
  const page = {
    page_path: path,
    page_location: window.location.origin + path,
    page_title: path,
  }
  gtag('set', page)
  gtag('event', 'page_view', page)
}
