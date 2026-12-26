'use client'

import type { LabOption as Lab, LabViewProps } from './lab-carousel'
import Image from 'next/image'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function LabOption({ lab }: { lab: Lab }) {
  return (
    <span className="flex items-center gap-3">
      <Image
        width={64}
        height={40}
        src={lab.image}
        alt=""
        className="h-10 w-16 rounded-md object-cover"
      />
      <span className="text-left">
        <span className="block">{lab.label}</span>
        {lab.busyText && (
          <span className="block text-xs text-muted-foreground">
            {lab.busyText}
          </span>
        )}
      </span>
    </span>
  )
}

export function LabSelect({ id, label, labs, value, onChange }: LabViewProps) {
  const groups = [...new Set(labs.map((lab) => lab.group))]

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        id={id}
        aria-label={label}
        className="w-full data-[size=default]:h-auto data-[size=default]:min-h-14"
      >
        <SelectValue placeholder="Selecione um espaço" />
      </SelectTrigger>
      <SelectContent>
        {groups.map((group) => (
          <SelectGroup key={group}>
            <SelectLabel>{group}</SelectLabel>
            {labs
              .filter((lab) => lab.group === group)
              .map((lab) => (
                <SelectItem
                  key={lab.value}
                  value={lab.value}
                  disabled={lab.isDisabled}
                >
                  <LabOption lab={lab} />
                </SelectItem>
              ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
