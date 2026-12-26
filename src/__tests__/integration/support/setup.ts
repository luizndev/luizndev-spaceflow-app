import type * as NextServer from 'next/server'

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof NextServer>()),
  after: (work: () => unknown) => void work(),
}))
