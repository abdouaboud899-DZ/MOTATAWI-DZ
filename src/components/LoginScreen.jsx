import React from 'react'
import DzImageLoginOverlay from './DzImageLoginOverlay'

export default function LoginScreen({ onSuccess, onLoginSuccess, onGuestEnter }) {
  return (
    <DzImageLoginOverlay
      onLoginSuccess={(payload) => {
        if (typeof onLoginSuccess === 'function') onLoginSuccess(payload)
        if (typeof onSuccess === 'function') onSuccess(payload)
      }}
      onGuestEnter={onGuestEnter}
    />
  )
}
