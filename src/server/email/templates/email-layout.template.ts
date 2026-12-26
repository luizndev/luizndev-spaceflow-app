import { escapeHtml } from './escape-html'

export function emailLayout({
  title,
  content,
}: {
  title: string
  content: string
}) {
  return `
  <!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #f4f6f8;
        margin: 0; padding: 0;
      }
      .container {
        max-width: 600px;
        margin: 30px auto;
        background: #ffffff;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        padding: 20px 30px;
        color: #333333;
      }
      h1 {
        color: #474747ff;
        font-size: 24px;
        margin-bottom: 10px;
      }
      p {
        line-height: 1.5;
        font-size: 16px;
      }
      .token {
        background-color: #474747ff;
        color: #fff;
        display: inline-block;
        padding: 10px 18px;
        font-weight: bold;
        font-size: 20px;
        border-radius: 6px;
        margin: 20px 0;
        letter-spacing: 2px;
      }
      .info {
        background: #e8f0fe;
        border-left: 4px solid #474747ff;
        padding: 12px 20px;
        margin: 20px 0;
        border-radius: 4px;
      }
      .footer {
        font-size: 14px;
        color: #888888;
        text-align: center;
        margin-top: 30px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>${escapeHtml(title)}</h1>
      ${content}
      <div class="footer">
        <p>SpaceFlow - Gerenciamento de espaços</p>
      </div>
    </div>
  </body>
  </html>
  `
}
