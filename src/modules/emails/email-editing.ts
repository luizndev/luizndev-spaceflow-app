import type { EmailBlock, EmailDesign } from '@/schemas/email-template.schema'
import { newBlockId } from './email-blocks'

const withBlocks = (design: EmailDesign, blocks: EmailBlock[]) => ({
  ...design,
  blocks,
})

const indexOf = ({ blocks }: EmailDesign, id: string) =>
  blocks.findIndex((block) => block.id === id)

export function insertBlock(
  design: EmailDesign,
  block: EmailBlock,
  index = design.blocks.length,
) {
  return withBlocks(design, design.blocks.toSpliced(index, 0, block))
}

export const updateBlock = (
  design: EmailDesign,
  id: string,
  changes: Partial<EmailBlock>,
) =>
  withBlocks(
    design,
    design.blocks.map((block) =>
      block.id === id ? ({ ...block, ...changes } as EmailBlock) : block,
    ),
  )

export const removeBlock = (design: EmailDesign, id: string) =>
  withBlocks(
    design,
    design.blocks.filter((block) => block.id !== id),
  )

export function duplicateBlock(design: EmailDesign, id: string) {
  const index = indexOf(design, id)
  const copy = { ...structuredClone(design.blocks[index]), id: newBlockId() }
  return { design: insertBlock(design, copy, index + 1), id: copy.id }
}

export function moveBlock(design: EmailDesign, id: string, index: number) {
  const from = indexOf(design, id)
  const to = Math.max(0, Math.min(index, design.blocks.length - 1))
  if (from < 0 || from === to) return design
  const blocks = design.blocks.toSpliced(from, 1)
  return withBlocks(design, blocks.toSpliced(to, 0, design.blocks[from]))
}

export const shiftBlock = (design: EmailDesign, id: string, step: -1 | 1) =>
  moveBlock(design, id, indexOf(design, id) + step)
