import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import ProjectCard from './components/ProjectCard'
import './App.css'

function App() {
const [dark, setDark] = useState(false); // [current value, function to change it]
return (
<main className={dark ? 'dark' : 'light'}>
<header>
<h1>My Portfolio</h1>
<button onClick={() => setDark(!dark)}>Toggle theme</button>
</header>
<ProjectCard title="Team Project" description="A Flask web app." />
<ProjectCard title="DocChat" description="React + AI you can ask about any document." />
</main>
);
}
export default App;
