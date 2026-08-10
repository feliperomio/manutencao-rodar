function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[#2b3038] ${className}`} />;
}

export default function AppLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <Block className="h-8 w-44" />
          <Block className="h-4 w-72 max-w-[70vw]" />
        </div>
        <Block className="h-10 w-32" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-md border border-[#2b3038] bg-[#1a1d23] p-5">
          <Block className="h-4 w-28" />
          <Block className="mt-4 h-7 w-56 max-w-full" />
          <Block className="mt-3 h-4 w-96 max-w-full" />
        </div>
        <div className="rounded-md border border-[#2b3038] bg-[#1a1d23] p-5">
          <Block className="h-4 w-28" />
          <Block className="mt-4 h-7 w-20" />
          <Block className="mt-4 h-2 w-full" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="rounded-md border border-[#2b3038] bg-[#1a1d23] p-4">
            <Block className="h-4 w-24" />
            <Block className="mt-4 h-8 w-20" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-md border border-[#2b3038] bg-[#1a1d23] p-5">
          <Block className="h-5 w-44" />
          <Block className="mt-5 h-64 w-full" />
        </div>
        <div className="rounded-md border border-[#2b3038] bg-[#1a1d23] p-5">
          <Block className="h-5 w-44" />
          <Block className="mt-5 h-64 w-full" />
        </div>
      </div>
    </div>
  );
}
