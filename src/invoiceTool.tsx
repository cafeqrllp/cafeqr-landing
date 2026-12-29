import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import InvoiceGeneratorTool from './components/InvoiceGeneratorTool';
import { initAnalytics } from './utils/analytics';

initAnalytics();

const container = document.getElementById('invoice-tool-root');
if (container) {
  createRoot(container).render(
    <StrictMode>
      <InvoiceGeneratorTool />
    </StrictMode>
  );
}
