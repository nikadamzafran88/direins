export default function ScoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white min-h-screen">
      <nav className="fixed top-16 w-full bg-white border-b border-purple-200 z-40">
        <div className="max-w-[1400px] mx-auto px-6 h-12 flex items-center space-x-8">
          <span className="text-sm font-bold text-purple-900 uppercase tracking-wider">Scout</span>
          <div className="h-4 w-px bg-purple-200" />
          <a href="/scout" className="text-xs uppercase tracking-widest text-purple-600 hover:text-purple-900 font-medium">
            Map Analysis
          </a>
          <a href="/scout/projects" className="text-xs uppercase tracking-widest text-purple-600 hover:text-purple-900 font-medium">
            Saved Projects
          </a>
          <a href="/scout/compare" className="text-xs uppercase tracking-widest text-purple-600 hover:text-purple-900 font-medium">
            Compare
          </a>
        </div>
      </nav>
      <div className="pt-12">{children}</div>
    </div>
  )
}
