import type { AnnouncementSchedule } from '@/domain/notices/notice.types'
import { getMediaError } from '@/domain/notices/announcement-media'
import {
  findConflicts,
  getAnnouncementStatus,
  getReplacement,
} from '@/domain/notices/announcement-period'
import { announcementSchema } from '@/domain/notices/notice.schema'
import { formatPeriod } from '@/lib/format'

const TODAY = '2026-03-10'
const announcement = (
  changes: Partial<AnnouncementSchedule> = {},
): AnnouncementSchedule => ({
  id: 'a',
  audience: 'TODOS',
  isActive: true,
  startsOn: '',
  endsOn: '',
  ...changes,
})

it.each([
  [{}, 'NO_AR'],
  [{ endsOn: TODAY }, 'NO_AR'],
  [{ startsOn: '2026-03-11' }, 'AGENDADO'],
  [{ endsOn: '2026-03-09' }, 'ENCERRADO'],
  [{ isActive: false }, 'DESATIVADO'],
])('%o está %s', (changes, status) => {
  expect(getAnnouncementStatus(announcement(changes), TODAY)).toBe(status)
})

describe('conflitos', () => {
  const next = announcement({
    id: 'novo',
    startsOn: '2026-03-20',
    endsOn: '2026-03-30',
  })
  it.each([
    ['sem prazo', {}, true],
    ['que termina no primeiro dia', { endsOn: '2026-03-20' }, true],
    ['que começa no último dia', { startsOn: '2026-03-30' }, true],
    ['que termina na véspera', { endsOn: '2026-03-19' }, false],
    ['que começa depois', { startsOn: '2026-03-31' }, false],
    ['desativado', { isActive: false }, false],
    ['ele mesmo', { id: 'novo' }, false],
  ])('com outro %s', (_, changes, hasConflict) => {
    expect(findConflicts(next, [announcement(changes)], TODAY)).toHaveLength(
      hasConflict ? 1 : 0,
    )
  })

  it('só conta quando a mesma pessoa veria os dois', () => {
    const teachers: AnnouncementSchedule = { ...next, audience: 'PROFESSORES' }
    expect(
      findConflicts(teachers, [announcement({ audience: 'EDITORES' })], TODAY),
    ).toEqual([])
    expect(findConflicts(teachers, [announcement()], TODAY)).toHaveLength(1)
    expect(
      findConflicts({ ...next, isActive: false }, [announcement()], TODAY),
    ).toEqual([])
  })

  it('ao substituir, o outro termina na véspera ou é desativado', () => {
    expect(getReplacement(announcement(), next, TODAY)).toEqual({
      endsOn: '2026-03-19',
    })
    expect(
      getReplacement(announcement({ startsOn: '2026-03-25' }), next, TODAY),
    ).toEqual({ isActive: false })
    expect(
      getReplacement(announcement(), announcement({ id: 'novo' }), TODAY),
    ).toEqual({ isActive: false })
  })
})

it('o fim não pode vir antes do começo', () => {
  const result = announcementSchema.safeParse({
    ...announcement({ startsOn: '2026-03-20', endsOn: '2026-03-19' }),
    title: 'T',
    description: 'D',
  })
  expect(result.error?.issues[0].path).toEqual(['endsOn'])
})

it.each([
  ['image/gif', 5, true],
  ['image/png', 6, false],
  ['video/mp4', 20, true],
  ['video/webm', 21, false],
  ['image/svg+xml', 1, false],
  [null, 1, false],
])('arquivo %s de %i MB', (contentType, megabytes, isAccepted) => {
  expect(
    getMediaError({ contentType, size: megabytes * 1024 * 1024 }) === null,
  ).toBe(isAccepted)
})

it('escreve o período', () => {
  expect(formatPeriod({ startsOn: '2026-03-10', endsOn: '2026-03-20' })).toBe(
    'De 10/03/2026 a 20/03/2026',
  )
  expect(formatPeriod({ startsOn: '', endsOn: '2026-03-20' })).toBe(
    'Até 20/03/2026',
  )
  expect(formatPeriod({ startsOn: '', endsOn: '' })).toBe('Sem prazo')
})
