import Link from "next/link";
import { ArrowUpRight, GraduationCap, Layers3, Server } from "lucide-react";
import { Reveal } from "../ui/MotionReveal";

const profileDetails = [
  {
    title: "Education",
    detail: "B.S. Computer Science",
    supportingText: "Virtual University of Pakistan",
    icon: GraduationCap,
  },
  {
    title: "Core stack",
    detail: "Next.js, Laravel, WordPress",
    supportingText: "Frontend, backend, e-commerce, CMS, and automation",
    icon: Layers3,
  },
  {
    title: "Deployment",
    detail: "Vercel / hosting",
    supportingText: "cPanel / VPS, managed MySQL architectures",
    icon: Server,
  },
];

export default function AboutMe() {
  return (
    <section
      id="about"
      className="scroll-mt-24 mx-auto w-full max-w-[1900px] px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-300/90">
            About
          </p>
          <h2 className="mt-4 text-balance font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Building thoughtful software, from interface to database
          </h2>
          <p className="mt-5 text-base leading-relaxed text-white/65 sm:text-lg">
            I&apos;m Muhammad Umair, a Full-Stack Web Developer &amp; Software
            Engineer focused on connected, maintainable web applications.
          </p>
          <Link
            href="/about"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-sky-300"
          >
            Read the full about page
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-14 md:grid-cols-3">
          {profileDetails.map(
            ({ title, detail, supportingText, icon: Icon }, index) => (
              <Reveal
                key={title}
                delay={index * 0.05}
                className="border-t border-white/10 pt-6 md:border-t-0 md:border-l md:border-white/10 md:pt-0 md:pl-6 first:md:border-l-0 first:md:pl-0"
              >
                <Icon className="h-6 w-6 text-white/70" aria-hidden="true" />
                <h3 className="mt-5 text-sm font-medium text-white/55">
                  {title}
                </h3>
                <p className="mt-2 break-words text-lg font-semibold leading-snug text-white">
                  {detail}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/55">
                  {supportingText}
                </p>
              </Reveal>
            )
          )}
        </div>
      </div>
    </section>
  );
}
