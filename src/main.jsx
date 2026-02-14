import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import MyPlayground from './MyPlayground.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MyPlayground />
  </StrictMode>,
)