import Link from "next/link";
import { HeartIcon } from "./components/icons";

export default function NotFound() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="min-h-screen w-full bg-[#F2EFE3] paper-grain text-[#2B241E] flex flex-col items-center justify-center px-6 text-center"
    >
      <div className="max-w-[460px] rounded-[24px] bg-[#FBF6EE] px-8 py-12 border border-[#E6DAC6] shadow-[0_20px_50px_rgba(74,56,40,0.1)]">
        <HeartIcon className="mx-auto h-7 w-7 text-[#B86A75]" />
        <p className="mt-4 text-[12px] font-medium tracking-[0.16em] uppercase text-[#7B7062]">
          Page 404 · Helena 2027
        </p>
        <h1 className="mt-2 font-serif text-[2.4rem] font-normal leading-tight text-[#2B241E]">
          This envelope could not be found
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-[#5E5347]">
          It looks like the page you were looking for slipped between the
          flowers. Return to the main page to open Helena&apos;s New Year 2027
          keepsake.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center rounded-full bg-[#24422C] px-6 py-3 text-[13px] font-medium text-[#FBF6EE] transition-colors hover:bg-[#193120]"
        >
          Back to Helena&apos;s Gift
        </Link>
      </div>
    </main>
  );
}
