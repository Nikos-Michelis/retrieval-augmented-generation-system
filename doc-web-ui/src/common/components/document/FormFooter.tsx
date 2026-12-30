import { Button } from '../ui/button'
import { DialogClose, DialogFooter } from '../ui/dialog'

type Props = { error: string | null; isPending: boolean; label: string; pendingLabel: string }

export function FormFooter({ error, isPending, label, pendingLabel }: Props) {
  return (
    <>
      {error ? (
        <p role="alert" className="text-sm font-medium">
          {error}
        </p>
      ) : null}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending ? pendingLabel : label}
        </Button>
      </DialogFooter>
    </>
  )
}
