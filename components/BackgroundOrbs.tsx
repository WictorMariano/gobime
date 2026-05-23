export function BackgroundOrbs() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute -left-32 -top-24 h-[min(520px,80vw)] w-[min(520px,80vw)] rounded-full bg-[#3dffa8]/[0.14] blur-[150px]" />
      <div className="absolute -right-24 top-1/3 h-[min(480px,75vw)] w-[min(480px,75vw)] rounded-full bg-[#22c55e]/[0.12] blur-[150px]" />
      <div className="absolute bottom-0 left-1/3 h-[min(400px,70vw)] w-[min(400px,70vw)] rounded-full bg-[#6ec4b0]/[0.1] blur-[150px]" />
    </div>
  );
}
