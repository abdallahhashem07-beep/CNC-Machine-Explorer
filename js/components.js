const CNC_COMPONENTS = [
  {
    id: 'spindle',
    name: 'Spindle / Chuck',
    category: 'Motion & Drive',
    description:
      'Motorized rotary unit that spins either the cutting tool (mill) or the workpiece (lathe) at controlled speeds.',
    specs: [
      { label: 'Role', value: 'Primary Rotational Drive' },
      { label: 'Speed Range', value: '8,000 – 24,000+ RPM' },
    ],
  },
  {
    id: 'cutting-tool',
    name: 'Tooling & Turret',
    category: 'Cutting System',
    description:
      'Holds carbide inserts, drills, or end mills rigidly aligned for precision material removal.',
    specs: [
      { label: 'Tool Material', value: 'Solid Carbide / Indexable Inserts' },
      { label: 'Runout', value: '< 0.005 mm' },
    ],
  },
  {
    id: 'worktable',
    name: 'Linear Ways & Carriage',
    category: 'Axis Motion',
    description:
      'Hardened guideways and ball screws that move the tool carriage or worktable accurately along X, Y, and Z axes.',
    specs: [
      { label: 'Drive', value: 'Ball Screws & Servo Motors' },
      { label: 'Guidance', value: 'Linear Roller / Box Ways' },
    ],
  },
  {
    id: 'machine-bed',
    name: 'Machine Bed',
    category: 'Structure',
    description:
      'Heavy cast-iron base that supports all assemblies and absorbs cutting vibration.',
    specs: [
      { label: 'Material', value: 'Cast Iron' },
      { label: 'Function', value: 'Rigidity & Vibration Damping' },
    ],
  },
  {
    id: 'control-panel',
    name: 'Control Panel',
    category: 'Operator Interface',
    description:
      'Screen, keypad, handwheel, and E-stop used to load G-code, set offsets, and run cycles.',
    specs: [
      { label: 'Input', value: 'G-Code / M-Code' },
      { label: 'Safety', value: 'Hardware E-Stop & Feed Hold' },
    ],
  },
  {
    id: 'enclosure',
    name: 'Safety Enclosure',
    category: 'Containment',
    description:
      'Sliding metal guard door with safety polycarbonate window that contains chips and coolant.',
    specs: [
      { label: 'Window', value: 'Impact-Resistant Polycarbonate' },
      { label: 'Safety', value: 'Door Interlock Switch' },
    ],
  },
];

export function initComponentsPanel() {
  const listContainer = document.getElementById('component-list');
  const detailContainer = document.getElementById('component-detail');

  if (!listContainer || !detailContainer) return;

  function renderDetail(component) {
    const specsHtml = component.specs
      .map(
        (spec) => `
        <div class="spec-item">
          <span>${spec.label}</span>
          <strong>${spec.value}</strong>
        </div>`
      )
      .join('');

    detailContainer.innerHTML = `
      <span class="detail-tag">${component.category}</span>
      <h3>${component.name}</h3>
      <p>${component.description}</p>
      <div class="detail-specs">${specsHtml}</div>
    `;
  }

  CNC_COMPONENTS.forEach((component, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `component-tab${index === 0 ? ' active' : ''}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    button.innerHTML = `<span>${component.name}</span><span class="tab-arrow">&rarr;</span>`;

    button.addEventListener('click', () => {
      listContainer.querySelectorAll('.component-tab').forEach((btn) => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });

      button.classList.add('active');
      button.setAttribute('aria-selected', 'true');
      button.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      renderDetail(component);
    });

    listContainer.appendChild(button);
  });

  renderDetail(CNC_COMPONENTS[0]);
}