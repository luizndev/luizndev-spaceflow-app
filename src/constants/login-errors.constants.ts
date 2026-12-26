export const LOGIN_ERRORS = {
  cancelado: 'Login cancelado.',
  configuracao: 'O login com a Microsoft ainda não foi configurado.',
  conflito:
    'Este e-mail já está ligado a outra conta Microsoft. Fale com o suporte.',
  dominio: 'Use a conta da sua organização (@kroton.com.br ou @cogna.com.br).',
  expirado: 'O login expirou. Tente novamente.',
  limite: 'Muitas tentativas seguidas. Espere um minuto e tente de novo.',
  falha: 'Não foi possível entrar com a Microsoft. Tente novamente.',
}

export type LoginErrorCode = keyof typeof LOGIN_ERRORS
