import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './index.css'
import { App } from './App'
import { connect } from './store/cloud'

void connect()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
