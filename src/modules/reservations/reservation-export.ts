export const MAX_EXPORTED = 200

export const getPdfPath = (tokens: string[]) =>
  `/api/pedidos/pdf?${new URLSearchParams(tokens.map((token) => ['code', token]))}`

export const getPdfName = (tokens: string[], today: string) =>
  tokens.length === 1 ? `pedido-${tokens[0]}.pdf` : `pedidos-${today}.pdf`
