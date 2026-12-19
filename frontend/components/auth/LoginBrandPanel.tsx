import Image from "next/image";

const landscapePanels = [0, 1, 2, 3];

export default function LoginBrandPanel() {
  return (
    <section
      aria-label="Journey inspiration"
      className="relative hidden min-h-screen w-1/2 overflow-hidden bg-slate-900 lg:flex"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col gap-2 overflow-hidden bg-white"
      >
        {landscapePanels.map((panel) => (
          <div
            key={panel}
            className="relative h-[274px] w-full shrink-0"
          >
            <Image
              src="/images/sri-lanka-landscape.jpg"
              alt=""
              fill
              loading="eager"
              sizes="50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[486px] bg-gradient-to-b from-slate-900/0 to-slate-900/[0.3216]"
      />

      <div className="relative z-10 mx-9 mb-[88px] mt-auto w-[calc(100%-72px)] max-w-[500px] rounded-[24px] bg-white/90 p-8 text-slate-900 backdrop-blur-sm">
        <h1 className="text-[32px] font-bold leading-tight tracking-tight">
          Your Intelligent
          <br />
          Journey Starts Here.
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          Experience Sri Lanka through the lens of AI-curated,
          <br />
          hyper-personalized travel.
        </p>
      </div>
    </section>
  );
}
