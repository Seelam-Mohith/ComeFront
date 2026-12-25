import React from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

function App(){return <div className="app"><h1>Better Together</h1></div>}

createRoot(document.getElementById('root')).render(<App/>);
