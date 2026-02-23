export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white dark:bg-dark-bg flex items-center justify-center z-50">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-brand-400 to-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse-slow shadow-lg">
          <span className="text-white font-display font-bold text-2xl">F</span>
        </div>
        <div className="font-display text-2xl font-bold text-gray-900 dark:text-white">
          Furni<span className="text-brand-500">Go</span>
        </div>
        <div className="mt-4 flex gap-1 justify-center">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-2 h-2 bg-brand-400 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
