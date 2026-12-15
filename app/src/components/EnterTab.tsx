/** Pestaña de cinta al borde de cada balda: con la lupa te metes dentro. */
export function EnterTab({ label, onPress }: { label: string; onPress: (r: DOMRect) => void }) {
  return (
    <button
      type="button"
      aria-label={`Mirar de cerca: ${label}`}
      onClick={(e) => {
        e.stopPropagation();
        const section = e.currentTarget.parentElement;
        onPress((section ?? e.currentTarget).getBoundingClientRect());
      }}
      style={{
        position: 'absolute', right: -3, top: '50%', translate: '0 -50%', zIndex: 60, width: 24, height: 36,
        background: 'var(--maiz)', border: 'var(--trazo)', borderRight: 0, padding: 0, cursor: 'zoom-in',
        fontFamily: 'var(--f-titulo)', fontSize: 18, lineHeight: 1,
      }}>
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden style={{ display: 'block', margin: '0 auto' }}>
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="var(--tinta)" strokeWidth="2.6" />
        <path d="M12 12l5 5" stroke="var(--tinta)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </button>
  );
}
