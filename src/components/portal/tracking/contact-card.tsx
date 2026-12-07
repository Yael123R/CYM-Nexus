import { ClockIcon, MapIcon, WhatsappIcon } from "@/icons";

interface ContactCardProps {
  title: string;
  description: string;
  whatsappLabel: string;
  whatsappActionLabel: string;
  whatsappUrl: string;
  addressLabel: string;
  address: string;
  hoursLabel: string;
  hours: string;
  phone: string;
}

export default function ContactCard({
  title,
  description,
  whatsappLabel,
  whatsappActionLabel,
  whatsappUrl,
  addressLabel,
  address,
  hoursLabel,
  hours,
  phone,
}: ContactCardProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">
        {title}
      </h2>
      <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">
        {description}
      </p>

      <dl className="mt-5 space-y-4">
        <div className="flex items-start gap-3">
          <MapIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-brand-500"
          />
          <div>
            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
              {addressLabel}
            </dt>
            <dd className="mt-1 text-sm text-gray-700 dark:text-gray-300">
              {address}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <ClockIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-brand-500"
          />
          <div>
            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
              {hoursLabel}
            </dt>
            <dd className="mt-1 text-sm text-gray-700 dark:text-gray-300">
              {hours}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <WhatsappIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-brand-500"
          />
          <div>
            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
              {whatsappLabel}
            </dt>
            <dd className="mt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
              >
                {phone}
              </a>
            </dd>
          </div>
        </div>
      </dl>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600"
      >
        <WhatsappIcon aria-hidden="true" className="size-5" />
        {whatsappActionLabel}
      </a>
    </section>
  );
}
