import { Loader } from 'lucide-react'

export const LoadingSpinner = ({ size = 'md', fullScreen = false }) => {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }

  const spinner = (
    <div className="flex items-center justify-center p-8">
      <Loader className={`${sizes[size]} animate-spin text-primary-600`} />
    </div>
  )

  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader className={`${sizes[size]} animate-spin text-primary-600`} />
      </div>
    )
  }

  return spinner
}
