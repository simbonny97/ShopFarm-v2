import { BRAND } from "@/branding";

export function ContactPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">
          Contact us
        </h1>
        <p className="mt-4 text-lg leading-8 text-stone-600">
          Questions, feedback, or a farm that wants to join? We would love to
          hear from you. A contact form will be added here soon.
        </p>
        <p className="mt-4 text-stone-600">
          Email:{" "}
          <a
            href={`mailto:hello@${BRAND.name.toLowerCase()}.com`}
            className="font-medium text-brand-700 hover:underline"
          >
            hello@{BRAND.name.toLowerCase()}.com
          </a>
        </p>
      </div>
    </section>
  );
}
