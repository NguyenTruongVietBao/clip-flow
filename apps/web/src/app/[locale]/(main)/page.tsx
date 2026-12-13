import { getLocale, getTranslations } from 'next-intl/server';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { fetchHealth } from '@/lib/api/health';

export default async function Home() {
  const [locale, t, health] = await Promise.all([
    getLocale(),
    getTranslations(),
    fetchHealth(),
  ]);
  const services = [
    {
      name: 'api',
      status: health ? (health.status === 'ok' ? 'ok' : 'error') : 'unknown',
    },
    { name: 'db', status: health?.db ?? 'unknown' },
    { name: 's3', status: health?.s3 ?? 'unknown' },
  ] as const;

  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border py-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight"
        >
          <svg
            viewBox="0 0 32 32"
            className="size-8 text-primary"
            fill="none"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" fill="currentColor" />
            <path d="M12 9v14l11-7-11-7Z" className="fill-primary-foreground" />
            <path
              d="M8 10v12"
              className="stroke-primary-foreground"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          {t('brand')}
        </Link>
        <div className="flex items-center gap-2">
          <nav aria-label={t('language')} className="flex gap-1">
            <Button asChild variant={locale === 'vi' ? 'default' : 'outline'}>
              <Link
                href="/"
                locale="vi"
                lang="vi"
                aria-current={locale === 'vi' ? 'page' : undefined}
              >
                {t('languageVi')}
              </Link>
            </Button>
            <Button asChild variant={locale === 'en' ? 'default' : 'outline'}>
              <Link
                href="/"
                locale="en"
                lang="en"
                aria-current={locale === 'en' ? 'page' : undefined}
              >
                {t('languageEn')}
              </Link>
            </Button>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main className="py-14 sm:py-20">
        <h1 className="mb-7 text-3xl font-bold tracking-tight sm:text-4xl">
          {t('health.title')}
        </h1>
        <dl className="grid gap-3 sm:grid-cols-3">
          {services.map(({ name, status }) => (
            <div key={name} className="rounded-xl border border-border p-5">
              <dt className="font-medium">{t(`health.${name}`)}</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm">
                <span
                  aria-hidden="true"
                  className={
                    status === 'ok'
                      ? 'size-2 rounded-full bg-primary'
                      : 'size-2 rounded-full bg-amber-600'
                  }
                />
                {t(`health.${status}`)}
              </dd>
            </div>
          ))}
        </dl>
      </main>
    </div>
  );
}
