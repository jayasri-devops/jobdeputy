/**
 * #1204: the landing's closing colours ("Your next job, with a deputy.": green, blue and orange
 * melting into each other) behind the header of a signed-in page with no menu (the consent page).
 * The app's pages have one background behind everything instead (#1233). Plain gradients: a blur
 * this large is slow in Safari.
 */
export function HeaderFields() {
  return (
    <span
      aria-hidden="true"
      data-testid="frame-fields"
      className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--color-green-soft)_8%,var(--color-blue-soft)_50%,var(--color-orange-soft)_94%)] opacity-75"
    />
  );
}
