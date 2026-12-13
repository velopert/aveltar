import { createElement, forwardRef, useId, type ComponentPropsWithoutRef } from 'react'
import { createAvatar, type AvatarOptions } from 'aveltar'

export type AvatarProps = AvatarOptions & {
  seed: string
} & Omit<
  ComponentPropsWithoutRef<'svg'>,
  keyof AvatarOptions | 'seed' | 'children' | 'dangerouslySetInnerHTML' | 'viewBox'
>

/** An inline SVG. Provide aria-label or aria-labelledby for a meaningful portrait. */
export const Avatar = forwardRef<SVGSVGElement, AvatarProps>(function Avatar(
  { seed, size = 48, shape, character, palette, version, ...props },
  ref,
) {
  const id = useId()
  const avatar = createAvatar(seed, { size, shape, character, palette, version })
  // Keep SSR and hydration IDs identical even when the same seed appears twice.
  const clipId = 'aveltar-' + Array.from(id, (c) => c.codePointAt(0)!.toString(16)).join('-')
  const labelled = props['aria-label'] || props['aria-labelledby']
  return createElement('svg', {
    xmlns: 'http://www.w3.org/2000/svg',
    width: size,
    height: size,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    role: labelled ? 'img' : undefined,
    'aria-hidden': labelled ? undefined : true,
    ...props,
    ref,
    viewBox: '0 0 240 240',
    // Only library-generated geometry enters the markup. Seeds are hashed, never interpolated.
    dangerouslySetInnerHTML: { __html: avatar.toSvgFragment(clipId) },
  })
})
