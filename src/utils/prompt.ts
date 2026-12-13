/**
 * Prompt assembly. Pure functions only, so the output can be reasoned about and
 * tested without a browser.
 */

/**
 * Joins the user's own description and the selected descriptors into one prompt.
 * Empty or whitespace-only parts are dropped, so a prompt with no base text is
 * just the descriptors, and no stray ", " is ever emitted.
 */
export function assemblePrompt(basePrompt: string, descriptors: string[]): string {
  return [basePrompt, ...descriptors]
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(', ')
}
