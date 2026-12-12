export function FormulasSection() {
  const formulas = [
    {
      title: '01. Tu margen antes de anuncios',
      equation: 'Precio de venta (sin IVA) − Costo del producto − Envío − Comisiones',
      explanation:
        'Es el dinero real que te queda de cada venta antes de pagar publicidad. Muchos anunciantes olvidan restar el IVA o el envío y creen que ganan más de lo que realmente entra a su cuenta.',
    },
    {
      title: '02. CPA Máximo (Tope del Semáforo)',
      equation: 'CPA Máximo = Tu margen antes de anuncios ($)',
      explanation:
        'Es el costo por compra límite que te puedes permitir en Meta Ads. Si pagas exactamente esto por cada venta, sales empatado. Si te cuesta más, entras en zona Roja (Apagar).',
    },
    {
      title: '03. CPA Objetivo (Zona Verde)',
      equation: 'CPA Objetivo = CPA Máximo − Ganancia limpia deseada ($)',
      explanation:
        'Es el costo por compra al que debes apuntar en tus campañas. Garantiza que, después de pagar producto, envío, comisiones y Meta Ads, te quede en el bolsillo la ganancia limpia que elegiste.',
    },
    {
      title: '04. ROAS de Equilibrio',
      equation: 'ROAS de Equilibrio = Precio de venta ÷ Margen antes de anuncios',
      explanation:
        'Un ROAS de 3.0x puede ser excelente si vendes un curso digital sin envíos, o hacerte perder dinero si vendes productos físicos con margen ajustado. Por eso cada negocio tiene su propio ROAS mínimo.',
    },
  ];

  return (
    <section id="formulas" className="scroll-mt-24 pt-12 pb-16">
      <div className="mb-5">
        <p className="font-mono text-xs font-semibold tracking-wider text-[#0284C7] dark:text-cyan-400">
          CRITERIO OPERATIVO
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#06182B] dark:text-slate-50">
          Cómo se calcula cada dato (en palabras simples)
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Sin fórmulas ocultas: así sabes cuándo encender la luz verde para escalar o apagar un anuncio a tiempo.
        </p>
      </div>

      <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {formulas.map((item, idx) => (
          <div
            key={item.title}
            className={`p-5 sm:p-6 ${
              idx < 2 ? 'md:border-b md:border-slate-200 dark:md:border-slate-800' : ''
            }`}
          >
            <h3 className="font-display text-base font-bold text-[#06182B] dark:text-slate-100">
              {item.title}
            </h3>
            <p className="mt-2 font-mono text-xs font-semibold text-[#0284C7] dark:text-cyan-400">
              {item.equation}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {item.explanation}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
