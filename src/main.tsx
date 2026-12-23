import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import '@fontsource/special-elite/latin-400.css';
import App from './App';
import { Boundary, Crashed } from './Boundary';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <Boundary fallback={<Crashed />}>
    <App />
  </Boundary>,
);
