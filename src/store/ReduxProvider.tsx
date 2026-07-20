"use client"
import React from 'react'
import { Provider } from 'react-redux'
import { store } from './index'
import AuthLoader from '../components/shared/AuthLoader'
interface ChildrenProps {
    children:React.ReactNode
}
const ReduxProvider = ({children}:ChildrenProps) => {
  return (
    <Provider store={store}>
    <AuthLoader>
      {children}
    </AuthLoader>
    </Provider>
  )
}

export default ReduxProvider
