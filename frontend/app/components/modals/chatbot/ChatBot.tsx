// ChatBot.tsx
import React, { useEffect } from 'react'
import { ChatInterface } from './ChatInterface'
import CloseIcon from '@mui/icons-material/Close'

type ChatBotProps = {
  isOpen: boolean
  close: () => void
}

export default function ChatBot({ isOpen, close }: ChatBotProps) {
  // prevent background scroll
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      aria-modal="true"
      role="dialog"
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black opacity-50 backdrop-blur-2xl"
        onClick={close}
      />

      {/* modal container */}
      <div
        className="
          relative
          bg-white
          rounded-lg
          shadow-lg
          overflow-hidden
          w-auto
          max-w-md
          h-[80vh]
          animate-fadeUp
        "
      >
        {/* close button */}
        <button
          onClick={close}
          aria-label="Close chat"
          className="
            absolute
            top-3
            right-3
            text-gray-600
            hover:text-gray-800
            focus:outline-none
            transition-transform
            duration-300
            hover:rotate-90
          "
        >
          <CloseIcon fontSize="small" />
        </button>

        {/* chat content */}
        <div className="w-full md:w-[400px] h-full">
            <ChatInterface />
        </div>
      </div>
    </div>
  )
}