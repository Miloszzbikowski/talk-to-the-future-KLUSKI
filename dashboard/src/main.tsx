import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import MeetApp from './MeetApp'

// Default: the Meet-style pitch demo. ?v=1 opens the first scripted demo.
const legacy = new URLSearchParams(location.search).get('v') === '1'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{legacy ? <App /> : <MeetApp />}</StrictMode>,
)
