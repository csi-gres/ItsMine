import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import './styles/tokens.css';
import './styles/layout.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/sections.css';
import './styles/about.css';
import './styles/pages.css';
import './styles/components.css';
import './styles/cookie.css';
import './styles/footer.css';
import './styles/responsive.css';
import './styles/replica-overrides.css';
import './styles/member-profile.css';
import './styles/redesign.css';
import './styles/events.css';
import './styles/enhance.css';
import './styles/pages-redesign.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
