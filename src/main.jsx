import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    console.error('BRITUME WORLD interface error:', error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <main style={{maxWidth: 560, margin: '12vh auto', padding: 24, fontFamily: 'system-ui, sans-serif', color: '#26334a'}}>
          <section style={{padding: 24, borderRadius: 24, background: '#edf0f5', boxShadow: '9px 9px 18px #cbd0d9, -9px -9px 18px #fff'}}>
            <h1 style={{marginTop: 0}}>BRITUME WORLD</h1>
            <h2>We hit a screen error</h2>
            <p>Your app data has not been deleted. Reload the app to try again. If the problem continues, restore the project ZIP and check the last changed feature.</p>
            <button onClick={() => window.location.reload()} style={{border: 0, borderRadius: 14, padding: '12px 18px', fontWeight: 700, background: '#e8edf5', boxShadow: '5px 5px 10px #cbd0d9, -5px -5px 10px #fff'}}>Reload BRITUME</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <BrowserRouter><App /></BrowserRouter>
    </AppErrorBoundary>
  </React.StrictMode>
);
