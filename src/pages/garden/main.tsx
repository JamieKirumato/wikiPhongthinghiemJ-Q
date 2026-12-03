import React from 'react';
import ReactDOM from 'react-dom/client';
import { GardenLab } from '../../components/garden/GardenLab';
import '../../components/garden/garden.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<React.StrictMode><GardenLab /></React.StrictMode>);
