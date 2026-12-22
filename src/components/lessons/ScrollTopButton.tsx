// Floating "back to top" button, same look as the vocab browser's.
export function ScrollTopButton() {
  return (
    <button
      // Smooth for a short way; a long way up jumps, like a dictionary's index.
      onClick={() => window.scrollTo({ top: 0, behavior: window.scrollY > 3 * window.innerHeight ? 'instant' : 'smooth' })}
      className="fixed bottom-6 right-6 z-50 rounded-full bg-cn-red p-3 text-white shadow-lg shadow-cn-red/30 transition-all hover:bg-cn-red-dark hover:shadow-xl active:scale-95"
      title="Scroll to top"
      aria-label="Scroll to top"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
        <path fillRule="evenodd" d="M9.47 6.47a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 1 1-1.06 1.06L10 8.06l-3.72 3.72a.75.75 0 0 1-1.06-1.06l4.25-4.25Z" clipRule="evenodd" />
      </svg>
    </button>
  );
}
