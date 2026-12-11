import { initNavigation } from './navigation.js';
import { initComponentsPanel } from './components.js';
import { initViewer } from './viewer.js';

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initComponentsPanel();
  initViewer();
});