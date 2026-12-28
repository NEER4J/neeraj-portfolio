/**
 * Runs before the first paint: applies the saved light/dark choice, and puts the page behind the loader (`preload`,
 * which loader.tsx removes). It has to be a plain inline script. next/script's beforeInteractive only queues its code
 * for Next's own JavaScript to run, and by then the page had been painted: people saw the page, then the loader over it.
 */
export function ThemeScript() {
  const code = `(function(){var d=document.documentElement;try{var v=localStorage.getItem("neeraj.v2.theme");if(v==="light"||v==="dark"){d.setAttribute("data-v2-theme",v);}}catch(e){}window.__bootAt=performance.now();d.classList.add("preload");setTimeout(function(){if(d.classList.contains("preload")){d.classList.remove("preload");try{window.dispatchEvent(new Event("pet:reveal"));}catch(e){}}},3500);})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
