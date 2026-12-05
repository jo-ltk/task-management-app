import { Toaster as Sonner, type ToasterProps } from 'sonner'
import { useIsMobile } from '@/hooks/use-mobile'

function Toaster(props: ToasterProps) {
  const isMobile = useIsMobile()
  return (
    <Sonner
      position={isMobile ? 'top-center' : 'bottom-right'}
      closeButton
      richColors={false}
      duration={3500}
      toastOptions={{
        classNames: {
          toast: 'font-sans !rounded-[0.25rem] !border-[rgb(16_20_10/12%)] !bg-[#fffdf6] !text-[#10140a] !shadow-md',
          description: '!text-[#5b5a4e]',
          success: '[&_[data-icon]]:!text-[#8a4b2a]',
          error: '[&_[data-icon]]:!text-[#b42318]',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
