

export default function Footer() {
  return (
    <footer className="border-t border-[rgba(148,163,184,0.06)] px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/logo-icon.svg" alt="VIVELLA ATLAS" className="w-5 h-5 opacity-60" />
          <span className="text-xs font-bold tracking-wide text-[#64748B]">VIVELLA ATLAS</span>
        </div>
        <p className="text-xs text-[#64748B]">Living Property Intelligence Network</p>
      </div>
    </footer>
  );
}
