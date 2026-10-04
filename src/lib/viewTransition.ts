/**
 * True when the browser can run view transitions. react-router warns once when a link asks for
 * a view transition and the API is missing, so links pass this instead of a bare `viewTransition`.
 * Server-side there is no document, so the prop stays false and never reaches the markup.
 */
export const supportsViewTransition = typeof document !== 'undefined' && 'startViewTransition' in document
