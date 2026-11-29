const LINK = 'inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4';

/**
 * Credits for the 3D models on the landing page. The rocket's licence (CC BY 4.0) requires this
 * credit for as long as the model is used (public/models/cosmonaut/license.txt), so do not remove it
 * without removing the rocket.
 */
export function ModelCredits() {
  return (
    <section aria-labelledby="credits-title" className="mt-10 border-t border-border pt-6">
      <h2 id="credits-title" className="text-2xl font-semibold text-brand">
        Credits
      </h2>
      <ul className="mt-3 text-sm text-text-muted">
        <li>
          Rocket model:{' '}
          <a
            href="https://sketchfab.com/3d-models/cosmonaut-on-a-rocket-e93cbbdb9a2144fb9f63d062566f3e63"
            target="_blank"
            rel="noreferrer"
            className={LINK}
          >
            &ldquo;Cosmonaut on a rocket&rdquo; by Yury Misiyuk
          </a>
          , licensed under{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className={LINK}>
            CC BY 4.0
          </a>
          . The model has been adapted for this website.
        </li>
        <li>
          UFO model:{' '}
          <a
            href="https://sketchfab.com/3d-models/ufo-flying-saucer-spaceship-ovni-094ce2baf6ee40aa8f083b7d0fcf0a9f"
            target="_blank"
            rel="noreferrer"
            className={LINK}
          >
            &ldquo;UFO Flying Saucer Spaceship OVNI&rdquo; by BlackHawk0512
          </a>
          .
        </li>
      </ul>
    </section>
  );
}
