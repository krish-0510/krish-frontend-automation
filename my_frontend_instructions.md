frontend initialisation:
steps:
1) npm create vite@latest
choose react => javascript 

2) cd frontend
3) npm install

4) create .env file in frontend folder itself with the following contents:
VITE_BASE_URL=http://localhost:YOUR_PORT

5) create a .gitignore file but don't publish to github yet
.gitignore should contain the following: .env node_modules

6) install tailwind css in terminal using: npm install tailwindcss @tailwindcss/vite

7) rewrite the vite.config.js file with this code:
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})


8) remove all code from App.jsx, App.css and index.css and rewrite the following files with the following code:

write only this line in index.css =>
@import "tailwindcss";

write only this code in App.jsx =>
import React from 'react'

const App = () => {
  return (
    <div className="bg-red-500">App</div>
  )
}

export default App

9) only create these folders in src folder (empty)
mkdir Pages
mkdir Components
mkdir Context