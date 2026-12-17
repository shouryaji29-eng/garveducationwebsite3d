import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './style.css'
const root = document.querySelector('#root')
if (root.firstElementChild) hydrateRoot(root, <App />)
else createRoot(root).render(<App />)
