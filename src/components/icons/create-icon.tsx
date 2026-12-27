import type { ComponentType, ReactNode, SVGProps } from 'react'

export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

export function createIcon(name: string, shapes: ReactNode): IconComponent {
  function Icon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={24}
        height={24}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        {...props}
      >
        {shapes}
      </svg>
    )
  }
  Icon.displayName = name
  return Icon
}
