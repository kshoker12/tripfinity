// ChatBot.tsx
import React, { useEffect, useState } from 'react'
import { ChatInterface } from './ChatInterface'
import CloseIcon from '@mui/icons-material/Close'
import { getConversationExpiryTime } from '~/utils/chatStorage'
import { useAppSelector } from '~/store/hooks'
import { selectTrip } from '~/store/selectors/appSelectors'

type ChatBotProps = {
  isOpen: boolean
  close: () => void
}

export default function ChatBot({ isOpen, close }: ChatBotProps) {
  const trip = useAppSelector(selectTrip);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black opacity-10 backdrop-blur-2xl transition-opacity duration-300"
          onClick={close}
          style={{ zIndex: 1000 }}
        />
      )}
      
      <div
        className={`fixed top-0 right-0 h-full z-50 transform transition-all duration-500 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ width: '420px', maxWidth: '90vw', zIndex: 1000 }}
      >
        <div className="h-full bg-gradient-to-br from-white/95 via-sage/8 to-light-sage/15 shadow-2xl flex flex-col border-l border-gray-200/50 backdrop-blur-sm">
          <div className="flex items-center justify-between p-6 border-b border-gray-200/50 bg-gradient-to-r from-sage/95 to-emerald-700/95 text-white shadow-sm backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <i className="fas fa-comment-dots text-center text-xl"/>
              </div>
              <div>
                <h2 className="text-lg font-semibold">AI Travel Assistant</h2>
                <p className="text-sm text-white/80">Ready to help with your trip</p>
              </div>
            </div>
            <button
              onClick={close}
              aria-label="Close chat"
              className="w-10 h-10 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition-all duration-200"
            >
              <CloseIcon fontSize="small" />
            </button>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <ChatInterface />
          </div>
        </div>
      </div>
    </>
  )
}