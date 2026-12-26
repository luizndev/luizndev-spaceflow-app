import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function SecretField({ secret }: { secret: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(secret)
      toast.success('Chave copiada')
    } catch {
      toast.error('Não foi possível copiar. Selecione a chave e copie.')
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <label htmlFor="chave" className="text-sm font-medium">
        Chave de assinatura
      </label>
      <div className="flex gap-2">
        <Input
          id="chave"
          readOnly
          value={secret}
          onFocus={(event) => event.target.select()}
          className="font-mono text-xs"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Copiar a chave"
          onClick={copy}
        >
          <Copy />
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Use no outro sistema para conferir que o envio veio mesmo do SpaceFlow.
        Não divulgue.
      </p>
    </div>
  )
}
