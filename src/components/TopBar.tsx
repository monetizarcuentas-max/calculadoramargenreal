import { BookmarkPlus } from 'lucide-react';

interface TopBarProps {
  onSaveScenario: () => void;
  justSaved: boolean;
}

export function TopBar({ onSaveScenario, justSaved }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-[#030C17]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#calculadora"
          className="font-display text-lg font-extrabold tracking-tight text-[#06182B] whitespace-nowrap shrink-0 dark:text-white"
        >
          MargenReal
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#calculadora"
            className="hover:text-[#0284C7] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-cyan-400"
          >
            Calculadora
          </a>
          <a
            href="#simulador"
            className="hover:text-[#0284C7] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-cyan-400"
          >
            Simulador
          </a>
          <a
            href="#escenarios"
            className="hover:text-[#0284C7] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-cyan-400"
          >
            Escenarios
          </a>
          <a
            href="#formulas"
            className="hover:text-[#0284C7] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-cyan-400"
          >
            Fórmulas
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onSaveScenario}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] whitespace-nowrap shrink-0 dark:bg-cyan-600 dark:hover:bg-cyan-500"
          >
            <BookmarkPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{justSaved ? 'Escenario guardado' : 'Guardar escenario'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
