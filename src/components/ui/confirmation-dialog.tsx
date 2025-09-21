import React from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './alert-dialog'

interface ConfirmationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: 'default' | 'destructive'
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default'
}) => {
  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>{cancelText}</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className={
              variant === 'destructive'
                ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                : ''
            }
          >
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

interface UseConfirmationResult {
  ConfirmationDialog: React.FC
  confirm: (options: {
    title: string
    description: string
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'destructive'
  }) => Promise<boolean>
}

export const useConfirmation = (): UseConfirmationResult => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [options, setOptions] = React.useState<{
    title: string
    description: string
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'destructive'
  } | null>(null)
  const [resolve, setResolve] = React.useState<((value: boolean) => void) | null>(null)

  const confirm = React.useCallback((confirmOptions: {
    title: string
    description: string
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'destructive'
  }): Promise<boolean> => {
    return new Promise((res) => {
      setOptions(confirmOptions)
      setResolve(() => res)
      setIsOpen(true)
    })
  }, [])

  const handleConfirm = React.useCallback(() => {
    if (resolve) {
      resolve(true)
      setResolve(null)
    }
    setIsOpen(false)
  }, [resolve])

  const handleCancel = React.useCallback(() => {
    if (resolve) {
      resolve(false)
      setResolve(null)
    }
    setIsOpen(false)
  }, [resolve])

  const ConfirmationDialogComponent = React.useCallback(() => {
    if (!options) return null

    return (
      <ConfirmationDialog
        isOpen={isOpen}
        onClose={handleCancel}
        onConfirm={handleConfirm}
        title={options.title}
        description={options.description}
        confirmText={options.confirmText}
        cancelText={options.cancelText}
        variant={options.variant}
      />
    )
  }, [isOpen, options, handleCancel, handleConfirm])

  return {
    ConfirmationDialog: ConfirmationDialogComponent,
    confirm
  }
}