/* ==========================================================================
   Modeler-FLUX — Interactive Process Flow Modeler Engine
   Zero-dependency, works via file:// or static hosting (GitHub Pages/Vercel)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'modeler_flux_state_v1';
  const THEME_KEY = 'modeler_flux_theme_v1';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ROLE_PALETTE = [
    '#2563eb', '#0891b2', '#059669', '#d97706',
    '#dc2626', '#7c3aed', '#db2777', '#475569'
  ];

  const NODE_FILL_SWATCHES = [
    '', '#eff6ff', '#ecfeff', '#ecfdf5', '#fefce8',
    '#fef2f2', '#f5f3ff', '#fdf2f8', '#f1f5f9'
  ];

  /* ========================================================================
     COMPLETE ISO 5807 / BPMN PROCESS FLOW SHAPES CATALOG
     ======================================================================== */
  const SHAPES = [
    // Básicas del flujo
    {
      type: 'terminal',
      name: 'Inicio / Fin',
      category: 'Flujo Principal',
      keywords: 'inicio fin terminal start end ovalo capsula',
      w: 150, h: 52,
      defaultLabel: 'Inicio',
      defaultFill: '#ecfdf5',
      defaultStroke: '#16a34a',
      mermaid: (id, lbl) => `${id}(["${lbl}"])`,
      renderSvg: (w, h) => `<rect x="0" y="0" width="${w}" height="${h}" rx="${h / 2}" ry="${h / 2}" />`,
      icon: `<rect x="4" y="6" width="36" height="18" rx="9" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'process',
      name: 'Función / Proceso',
      category: 'Flujo Principal',
      keywords: 'funcion proceso tarea actividad cuadrado rectangulo accion',
      w: 170, h: 68,
      defaultLabel: 'Ejecutar función',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}["${lbl}"]`,
      renderSvg: (w, h) => `<rect x="0" y="0" width="${w}" height="${h}" rx="8" ry="8" />`,
      icon: `<rect x="5" y="5" width="34" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'decision',
      name: 'Condicional',
      category: 'Flujo Principal',
      keywords: 'condicional decision rombo si no bifurcacion if',
      w: 156, h: 96,
      defaultLabel: '¿Cumple condición?',
      defaultFill: '#fefce8',
      defaultStroke: '#d97706',
      mermaid: (id, lbl) => `${id}{"${lbl}"}`,
      renderSvg: (w, h) => `<polygon points="${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}" />`,
      icon: `<polygon points="22,2 41,15 22,28 3,15" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'subprocess',
      name: 'Subproceso',
      category: 'Flujo Principal',
      keywords: 'subproceso predefinido modulo procedimiento',
      w: 176, h: 68,
      defaultLabel: 'Subproceso',
      defaultFill: '#eff6ff',
      defaultStroke: '#2563eb',
      mermaid: (id, lbl) => `${id}[["${lbl}"]]`,
      renderSvg: (w, h) => `
        <rect x="0" y="0" width="${w}" height="${h}" rx="5" ry="5" />
        <line x1="14" y1="0" x2="14" y2="${h}" />
        <line x1="${w - 14}" y1="0" x2="${w - 14}" y2="${h}" />
      `,
      icon: `<rect x="4" y="5" width="36" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="10" y1="5" x2="10" y2="25" stroke="currentColor" stroke-width="1.6"/><line x1="34" y1="5" x2="34" y2="25" stroke="currentColor" stroke-width="1.6"/>`
    },

    // Datos y Documentación
    {
      type: 'io',
      name: 'Entrada / Salida',
      category: 'Datos y Documentos',
      keywords: 'entrada salida datos paralelogramo input output formulario',
      w: 174, h: 64,
      defaultLabel: 'Ingresar datos',
      defaultFill: '#ecfeff',
      defaultStroke: '#0891b2',
      mermaid: (id, lbl) => `${id}[/"${lbl}"/]`,
      renderSvg: (w, h) => {
        const s = Math.min(22, w * 0.14);
        return `<polygon points="${s},0 ${w},0 ${w - s},${h} 0,${h}" />`;
      },
      icon: `<polygon points="10,5 40,5 34,25 4,25" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'document',
      name: 'Documento',
      category: 'Datos y Documentos',
      keywords: 'documento reporte factura pdf archivo contrato',
      w: 164, h: 72,
      defaultLabel: 'Generar documento',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}["📄 ${lbl}"]`,
      renderSvg: (w, h) => {
        const wave = 10;
        return `<path d="M0,4 Q0,0 4,0 L${w - 4},0 Q${w},0 ${w},4 L${w},${h - wave} Q${w * 0.75},${h - wave * 2.1} ${w * 0.5},${h - wave} T0,${h - wave} Z" />`;
      },
      icon: `<path d="M6,5 H38 V21 Q30,17 22,21 T6,21 Z" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'multidoc',
      name: 'Varios Documentos',
      category: 'Datos y Documentos',
      keywords: 'multiples documentos expedientes archivos lote',
      w: 168, h: 76,
      defaultLabel: 'Expediente',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}["📚 ${lbl}"]`,
      renderSvg: (w, h) => {
        const o = 6;
        const bw = w - o * 2;
        const bh = h - o * 2;
        return `
          <rect x="${o * 2}" y="0" width="${bw}" height="${bh}" rx="3" opacity="0.55" />
          <rect x="${o}" y="${o}" width="${bw}" height="${bh}" rx="3" opacity="0.78" />
          <path d="M0,${o * 2} H${bw} V${h - 9} Q${bw * 0.75},${h - 17} ${bw * 0.5},${h - 9} T0,${h - 9} Z" />
        `;
      },
      icon: `<rect x="10" y="3" width="28" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.6"/><path d="M6,8 H34 V23 Q27,19 20,23 T6,23 Z" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'database',
      name: 'Base de Datos',
      category: 'Datos y Documentos',
      keywords: 'base datos almacenamiento cilindro db storage guardar',
      w: 150, h: 78,
      defaultLabel: 'Guardar en BD',
      defaultFill: '#f5f3ff',
      defaultStroke: '#7c3aed',
      mermaid: (id, lbl) => `${id}[("${lbl}")]`,
      renderSvg: (w, h) => {
        const ry = 11;
        return `
          <path d="M0,${ry} A${w / 2},${ry} 0 0,1 ${w},${ry} L${w},${h - ry} A${w / 2},${ry} 0 0,1 0,${h - ry} Z" />
          <ellipse cx="${w / 2}" cy="${ry}" rx="${w / 2}" ry="${ry}" fill="none" />
        `;
      },
      icon: `<ellipse cx="22" cy="7" rx="14" ry="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8,7 V22 A14,4 0 0,0 36,22 V7" fill="none" stroke="currentColor" stroke-width="1.7"/>`
    },

    // Operaciones y Control
    {
      type: 'manual_input',
      name: 'Entrada Manual',
      category: 'Operaciones y Control',
      keywords: 'entrada manual teclado captura formulario usuario',
      w: 168, h: 66,
      defaultLabel: 'Captura manual',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}["⌨️ ${lbl}"]`,
      renderSvg: (w, h) => `<polygon points="0,14 ${w},0 ${w},${h} 0,${h}" />`,
      icon: `<polygon points="5,11 39,5 39,25 5,25" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'manual_op',
      name: 'Operación Manual',
      category: 'Operaciones y Control',
      keywords: 'operacion manual revision fisica trapecio',
      w: 168, h: 64,
      defaultLabel: 'Revisión manual',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}["🛠 ${lbl}"]`,
      renderSvg: (w, h) => `<polygon points="0,0 ${w},0 ${w - 18},${h} 18,${h}" />`,
      icon: `<polygon points="4,6 40,6 34,24 10,24" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'preparation',
      name: 'Preparación',
      category: 'Operaciones y Control',
      keywords: 'preparacion configuracion hexagono inicializar setup',
      w: 170, h: 64,
      defaultLabel: 'Preparar entorno',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}{{"${lbl}"}}`,
      renderSvg: (w, h) => `<polygon points="18,0 ${w - 18},0 ${w},${h / 2} ${w - 18},${h} 18,${h} 0,${h / 2}" />`,
      icon: `<polygon points="11,5 33,5 40,15 33,25 11,25 4,15" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'delay',
      name: 'Espera / Retraso',
      category: 'Operaciones y Control',
      keywords: 'espera retraso delay tiempo temporizador cola',
      w: 160, h: 62,
      defaultLabel: 'Esperar respuesta',
      defaultFill: '#fef2f2',
      defaultStroke: '#dc2626',
      mermaid: (id, lbl) => `${id}(["⏱ ${lbl}"])`,
      renderSvg: (w, h) => {
        const r = h / 2;
        return `<path d="M0,0 L${w - r},0 A${r},${r} 0 0,1 ${w - r},${h} L0,${h} Z" />`;
      },
      icon: `<path d="M6,6 H27 A9,9 0 0,1 27,24 H6 Z" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },

    // Conectores y Anotaciones
    {
      type: 'connector',
      name: 'Conector',
      category: 'Conectores y Notas',
      keywords: 'conector circulo enlace salto pagina',
      w: 56, h: 56,
      defaultLabel: 'A',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}(("${lbl}"))`,
      renderSvg: (w, h) => `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" />`,
      icon: `<circle cx="22" cy="15" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'offpage',
      name: 'Ref. Otra Página',
      category: 'Conectores y Notas',
      keywords: 'otra pagina conector externo pentagono referencia',
      w: 112, h: 68,
      defaultLabel: 'Pág. 2',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}["↪ ${lbl}"]`,
      renderSvg: (w, h) => `<polygon points="0,0 ${w},0 ${w},${h * 0.65} ${w / 2},${h} 0,${h * 0.65}" />`,
      icon: `<polygon points="10,4 34,4 34,18 22,26 10,18" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    },
    {
      type: 'note',
      name: 'Nota / Comentario',
      category: 'Conectores y Notas',
      keywords: 'nota comentario anotacion explicacion postit',
      w: 175, h: 76,
      defaultLabel: 'Nota aclaratoria...',
      defaultFill: '#fef9c3',
      defaultStroke: '#ca8a04',
      mermaid: (id, lbl) => `${id}["📝 ${lbl}"]`,
      renderSvg: (w, h) => {
        const f = 14;
        return `
          <path d="M0,0 L${w - f},0 L${w},${f} L${w},${h} L0,${h} Z" />
          <path d="M${w - f},0 L${w - f},${f} L${w},${f}" fill="none" />
        `;
      },
      icon: `<path d="M7,4 H31 L37,10 V26 H7 Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M31,4 V10 H37" fill="none" stroke="currentColor" stroke-width="1.5"/>`
    },
    {
      type: 'display',
      name: 'Pantalla / Alerta',
      category: 'Conectores y Notas',
      keywords: 'pantalla display notificacion alerta correo mensaje',
      w: 168, h: 62,
      defaultLabel: 'Notificar usuario',
      defaultFill: '',
      defaultStroke: '',
      mermaid: (id, lbl) => `${id}["🔔 ${lbl}"]`,
      renderSvg: (w, h) => {
        const r = h / 2;
        return `<path d="M18,0 L${w - 16},0 Q${w},${r} ${w - 16},${h} L18,${h} L0,${r} Z" />`;
      },
      icon: `<path d="M12,6 H33 Q40,15 33,24 H12 L5,15 Z" fill="none" stroke="currentColor" stroke-width="1.8"/>`
    }
  ];

  const SHAPE_MAP = Object.fromEntries(SHAPES.map(s => [s.type, s]));

  /* ========================================================================
     TEMPLATES (REALISTIC SPANISH BUSINESS PROCESSES)
     ======================================================================== */
  const TEMPLATES = [
    {
      id: 'compras',
      name: 'Aprobación de Compras',
      desc: 'Proceso completo con carriles por rol, condicional de presupuesto, base de datos y generación de orden.',
      badges: ['4 Roles', 'Carriles', 'Condicional'],
      build: () => ({
        title: 'Flujo de Aprobación de Compras',
        edgeStyle: 'orthogonal',
        showRoleBadges: true,
        roles: [
          { id: 'r_sol', name: 'Solicitante', dept: 'Área Operativa', color: '#2563eb' },
          { id: 'r_comp', name: 'Analista de Compras', dept: 'Abastecimiento', color: '#0891b2' },
          { id: 'r_ger', name: 'Gerencia Financiera', dept: 'Finanzas', color: '#7c3aed' },
          { id: 'r_erp', name: 'Sistema ERP', dept: 'Automático', color: '#059669' }
        ],
        lanes: [
          { id: 'l1', roleId: 'r_sol', x: 60, y: 60, w: 1020, h: 165 },
          { id: 'l2', roleId: 'r_comp', x: 60, y: 225, w: 1020, h: 185 },
          { id: 'l3', roleId: 'r_ger', x: 60, y: 410, w: 1020, h: 175 },
          { id: 'l4', roleId: 'r_erp', x: 60, y: 585, w: 1020, h: 165 }
        ],
        nodes: [
          { id: 'n1', type: 'terminal', x: 130, y: 116, w: 140, h: 52, label: 'Inicio Solicitud', roleId: 'r_sol', fill: '#ecfdf5', stroke: '#16a34a', desc: 'Surge la necesidad de compra.' },
          { id: 'n2', type: 'manual_input', x: 325, y: 109, w: 175, h: 66, label: 'Registrar Requisición', roleId: 'r_sol', fill: '', stroke: '', desc: 'Completar formulario con cantidades y justificación.' },
          { id: 'n3', type: 'process', x: 325, y: 280, w: 175, h: 68, label: 'Cotizar Proveedores', roleId: 'r_comp', fill: '', stroke: '', desc: 'Solicitar mínimo 3 cotizaciones comparativas.' },
          { id: 'n4', type: 'decision', x: 565, y: 266, w: 160, h: 96, label: '¿Supera $5,000?', roleId: 'r_comp', fill: '#fefce8', stroke: '#d97706', desc: 'Evaluar umbral de autorización gerencial.' },
          { id: 'n5', type: 'decision', x: 565, y: 448, w: 160, h: 96, label: '¿Aprobado?', roleId: 'r_ger', fill: '#fefce8', stroke: '#d97706', desc: 'Revisión de presupuesto disponible.' },
          { id: 'n6', type: 'display', x: 810, y: 465, w: 175, h: 62, label: 'Notificar Rechazo', roleId: 'r_ger', fill: '#fef2f2', stroke: '#dc2626', desc: 'Informar motivo de rechazo al solicitante.' },
          { id: 'n7', type: 'document', x: 810, y: 280, w: 175, h: 72, label: 'Emitir Orden Compra', roleId: 'r_comp', fill: '', stroke: '', desc: 'Generar PDF oficial con firma.' },
          { id: 'n8', type: 'database', x: 822, y: 628, w: 150, h: 78, label: 'Registrar en ERP', roleId: 'r_erp', fill: '#f5f3ff', stroke: '#7c3aed', desc: 'Almacenar compromiso presupuestal.' },
          { id: 'n9', type: 'terminal', x: 575, y: 641, w: 140, h: 52, label: 'Fin del Proceso', roleId: 'r_erp', fill: '#fef2f2', stroke: '#dc2626', desc: 'Proceso concluido.' }
        ],
        edges: [
          { id: 'e1', from: 'n1', fromPort: 'right', to: 'n2', toPort: 'left', label: '' },
          { id: 'e2', from: 'n2', fromPort: 'bottom', to: 'n3', toPort: 'top', label: '' },
          { id: 'e3', from: 'n3', fromPort: 'right', to: 'n4', toPort: 'left', label: '' },
          { id: 'e4', from: 'n4', fromPort: 'right', to: 'n7', toPort: 'left', label: 'No' },
          { id: 'e5', from: 'n4', fromPort: 'bottom', to: 'n5', toPort: 'top', label: 'Sí' },
          { id: 'e6', from: 'n5', fromPort: 'right', to: 'n6', toPort: 'left', label: 'No' },
          { id: 'e7', from: 'n5', fromPort: 'top', to: 'n7', toPort: 'bottom', label: 'Sí' },
          { id: 'e8', from: 'n7', fromPort: 'bottom', to: 'n8', toPort: 'top', label: '' },
          { id: 'e9', from: 'n8', fromPort: 'left', to: 'n9', toPort: 'right', label: '' }
        ]
      })
    },
    {
      id: 'soporte',
      name: 'Mesa de Ayuda / Soporte TI',
      desc: 'Atención de tickets con clasificación, escalamiento a Nivel 2, espera de cliente y cierre.',
      badges: ['3 Roles', 'Escalamiento', 'Espera'],
      build: () => ({
        title: 'Flujo de Soporte Técnico (Tickets)',
        edgeStyle: 'orthogonal',
        showRoleBadges: true,
        roles: [
          { id: 'r_cli', name: 'Usuario / Cliente', dept: 'Externo', color: '#2563eb' },
          { id: 'r_n1', name: 'Soporte Nivel 1', dept: 'Mesa de Ayuda', color: '#059669' },
          { id: 'r_n2', name: 'Ingeniero Nivel 2', dept: 'Infraestructura', color: '#d97706' }
        ],
        lanes: [],
        nodes: [
          { id: 's1', type: 'terminal', x: 360, y: 40, w: 150, h: 52, label: 'Ticket Recibido', roleId: 'r_cli', fill: '#ecfdf5', stroke: '#16a34a', desc: '' },
          { id: 's2', type: 'io', x: 348, y: 135, w: 174, h: 62, label: 'Clasificar Prioridad', roleId: 'r_n1', fill: '#ecfeff', stroke: '#0891b2', desc: '' },
          { id: 's3', type: 'decision', x: 357, y: 240, w: 156, h: 96, label: '¿Resuelve N1?', roleId: 'r_n1', fill: '#fefce8', stroke: '#d97706', desc: '' },
          { id: 's4', type: 'subprocess', x: 600, y: 254, w: 176, h: 68, label: 'Escalar a Nivel 2', roleId: 'r_n2', fill: '#eff6ff', stroke: '#2563eb', desc: '' },
          { id: 's5', type: 'process', x: 350, y: 385, w: 170, h: 68, label: 'Aplicar Solución', roleId: 'r_n1', fill: '', stroke: '', desc: '' },
          { id: 's6', type: 'delay', x: 355, y: 495, w: 160, h: 62, label: 'Validación Cliente', roleId: 'r_cli', fill: '#fef2f2', stroke: '#dc2626', desc: 'Esperar confirmación 24h.' },
          { id: 's7', type: 'terminal', x: 360, y: 600, w: 150, h: 52, label: 'Cerrar Ticket', roleId: 'r_n1', fill: '#fef2f2', stroke: '#dc2626', desc: '' }
        ],
        edges: [
          { id: 'se1', from: 's1', fromPort: 'bottom', to: 's2', toPort: 'top', label: '' },
          { id: 'se2', from: 's2', fromPort: 'bottom', to: 's3', toPort: 'top', label: '' },
          { id: 'se3', from: 's3', fromPort: 'bottom', to: 's5', toPort: 'top', label: 'Sí' },
          { id: 'se4', from: 's3', fromPort: 'right', to: 's4', toPort: 'left', label: 'No' },
          { id: 'se5', from: 's4', fromPort: 'bottom', to: 's5', toPort: 'right', label: '' },
          { id: 'se6', from: 's5', fromPort: 'bottom', to: 's6', toPort: 'top', label: '' },
          { id: 'se7', from: 's6', fromPort: 'bottom', to: 's7', toPort: 'top', label: 'Confirmado' }
        ]
      })
    },
    {
      id: 'onboarding',
      name: 'Onboarding de Empleado',
      desc: 'Ingreso de nuevo talento coordinando RRHH, TI y Líder de Equipo.',
      badges: ['3 Roles', 'Carriles', 'Documentos'],
      build: () => ({
        title: 'Onboarding de Nuevo Ingreso',
        edgeStyle: 'orthogonal',
        showRoleBadges: true,
        roles: [
          { id: 'r_hr', name: 'Recursos Humanos', dept: 'Talento', color: '#db2777' },
          { id: 'r_it', name: 'Soporte TI', dept: 'Tecnología', color: '#0891b2' },
          { id: 'r_ld', name: 'Líder de Área', dept: 'Operaciones', color: '#7c3aed' }
        ],
        lanes: [
          { id: 'ol1', roleId: 'r_hr', x: 60, y: 60, w: 940, h: 165 },
          { id: 'ol2', roleId: 'r_it', x: 60, y: 225, w: 940, h: 165 },
          { id: 'ol3', roleId: 'r_ld', x: 60, y: 390, w: 940, h: 165 }
        ],
        nodes: [
          { id: 'o1', type: 'terminal', x: 130, y: 116, w: 145, h: 52, label: 'Oferta Aceptada', roleId: 'r_hr', fill: '#ecfdf5', stroke: '#16a34a', desc: '' },
          { id: 'o2', type: 'multidoc', x: 335, y: 104, w: 170, h: 76, label: 'Recopilar Contratos', roleId: 'r_hr', fill: '', stroke: '', desc: '' },
          { id: 'o3', type: 'preparation', x: 335, y: 275, w: 170, h: 64, label: 'Crear Cuentas y PC', roleId: 'r_it', fill: '', stroke: '', desc: '' },
          { id: 'o4', type: 'process', x: 580, y: 440, w: 175, h: 68, label: 'Inducción y Metas', roleId: 'r_ld', fill: '', stroke: '', desc: '' },
          { id: 'o5', type: 'terminal', x: 810, y: 448, w: 145, h: 52, label: 'Ingreso Activo', roleId: 'r_ld', fill: '#ecfdf5', stroke: '#16a34a', desc: '' }
        ],
        edges: [
          { id: 'oe1', from: 'o1', fromPort: 'right', to: 'o2', toPort: 'left', label: '' },
          { id: 'oe2', from: 'o2', fromPort: 'bottom', to: 'o3', toPort: 'top', label: '' },
          { id: 'oe3', from: 'o3', fromPort: 'right', to: 'o4', toPort: 'left', label: '' },
          { id: 'oe4', from: 'o4', fromPort: 'right', to: 'o5', toPort: 'left', label: '' }
        ]
      })
    },
    {
      id: 'blank',
      name: 'Lienzo en Blanco',
      desc: 'Empieza desde cero con roles básicos listos para personalizar.',
      badges: ['Limpio'],
      build: () => ({
        title: 'Nuevo Flujo de Proceso',
        edgeStyle: 'orthogonal',
        showRoleBadges: true,
        roles: [
          { id: 'r_1', name: 'Responsable', dept: 'Operaciones', color: '#2563eb' },
          { id: 'r_2', name: 'Aprobador', dept: 'Gerencia', color: '#7c3aed' },
          { id: 'r_3', name: 'Sistema', dept: 'Automático', color: '#059669' }
        ],
        lanes: [],
        nodes: [
          { id: 'b1', type: 'terminal', x: 360, y: 120, w: 150, h: 52, label: 'Inicio', roleId: 'r_1', fill: '#ecfdf5', stroke: '#16a34a', desc: '' }
        ],
        edges: []
      })
    }
  ];

  /* ========================================================================
     APPLICATION STATE
     ======================================================================== */
  let state = null;
  let history = [];
  let historyIndex = -1;

  const ui = {
    tool: 'select', // select | pan | connect
    selectedNodes: new Set(),
    selectedEdge: null,
    selectedLane: null,
    highlightRoleId: null,
    zoom: 1,
    panX: 30,
    panY: 20,
    spacePressed: false,
    showMinimap: true,
    sim: {
      active: false,
      currentNodeId: null,
      history: [],
      traversedEdges: new Set()
    }
  };

  let interaction = null; // dragging | resizing | panning | connecting | marquee | laneMove | laneResize

  /* ========================================================================
     DOM REFERENCES
     ======================================================================== */
  const $ = (id) => document.getElementById(id);
  const els = {
    titleInput: $('diagramTitle'),
    saveBadge: $('saveBadge'),
    toolSelect: $('toolSelect'),
    toolPan: $('toolPan'),
    toolConnect: $('toolConnect'),
    btnUndo: $('btnUndo'),
    btnRedo: $('btnRedo'),
    edgeStyleSelect: $('edgeStyleSelect'),
    btnAutoLayout: $('btnAutoLayout'),
    btnToggleRoles: $('btnToggleRoles'),
    btnSimulate: $('btnSimulate'),
    btnMermaidModal: $('btnMermaidModal'),
    btnTemplates: $('btnTemplates'),
    btnExport: $('btnExport'),
    btnTheme: $('btnTheme'),
    themeIconSun: $('themeIconSun'),
    themeIconMoon: $('themeIconMoon'),
    btnHelp: $('btnHelp'),

    shapeSearch: $('shapeSearch'),
    shapePalette: $('shapePalette'),
    rolesList: $('rolesList'),
    lanesList: $('lanesList'),
    btnAddRole: $('btnAddRole'),
    btnAddLane: $('btnAddLane'),

    canvasContainer: $('canvasContainer'),
    canvasSvg: $('canvasSvg'),
    viewport: $('viewport'),
    lanesLayer: $('lanesLayer'),
    edgesLayer: $('edgesLayer'),
    nodesLayer: $('nodesLayer'),
    guidesLayer: $('guidesLayer'),
    draftEdgeLayer: $('draftEdgeLayer'),
    marqueeRect: $('marqueeRect'),
    inlineEditor: $('inlineEditor'),

    roleFilterBanner: $('roleFilterBanner'),
    roleFilterDot: $('roleFilterDot'),
    roleFilterText: $('roleFilterText'),
    btnClearRoleFilter: $('btnClearRoleFilter'),

    simHud: $('simHud'),
    simNodeTitle: $('simNodeTitle'),
    simNodeMeta: $('simNodeMeta'),
    simChoices: $('simChoices'),
    btnStopSim: $('btnStopSim'),
    btnSimBack: $('btnSimBack'),
    btnSimRestart: $('btnSimRestart'),

    multiSelectBar: $('multiSelectBar'),
    multiSelectCount: $('multiSelectCount'),
    btnDuplicateSel: $('btnDuplicateSel'),
    btnDeleteSel: $('btnDeleteSel'),

    minimapWrap: $('minimapWrap'),
    minimapSvg: $('minimapSvg'),
    btnZoomOut: $('btnZoomOut'),
    btnZoomIn: $('btnZoomIn'),
    zoomLabel: $('zoomLabel'),
    btnZoomFit: $('btnZoomFit'),
    btnToggleMinimap: $('btnToggleMinimap'),

    inspectorTitle: $('inspectorTitle'),
    inspectorTypeTag: $('inspectorTypeTag'),
    inspectorBody: $('inspectorBody'),

    modalTemplates: $('modalTemplates'),
    templatesGrid: $('templatesGrid'),
    modalExport: $('modalExport'),
    expPng: $('expPng'),
    expSvg: $('expSvg'),
    expJson: $('expJson'),
    expMermaid: $('expMermaid'),
    mermaidPreviewBox: $('mermaidPreviewBox'),
    mermaidCode: $('mermaidCode'),
    btnCopyMermaid: $('btnCopyMermaid'),
    btnDownloadMermaid: $('btnDownloadMermaid'),
    importJsonInput: $('importJsonInput'),
    btnNewBlank: $('btnNewBlank'),

    modalMermaid: $('modalMermaid'),
    mermaidInput: $('mermaidInput'),
    mermaidCreateLanes: $('mermaidCreateLanes'),
    mermaidError: $('mermaidError'),
    btnLoadMermaidSample: $('btnLoadMermaidSample'),
    btnLoadCurrentMermaid: $('btnLoadCurrentMermaid'),
    importMmdFile: $('importMmdFile'),
    btnQuickDownloadMmd: $('btnQuickDownloadMmd'),
    btnGenerateFromMermaid: $('btnGenerateFromMermaid'),

    modalRole: $('modalRole'),
    modalRoleTitle: $('modalRoleTitle'),
    roleForm: $('roleForm'),
    roleEditId: $('roleEditId'),
    roleNameInput: $('roleNameInput'),
    roleDeptInput: $('roleDeptInput'),
    roleColorSwatches: $('roleColorSwatches'),
    roleColorInput: $('roleColorInput'),

    modalHelp: $('modalHelp'),
    toast: $('toast')
  };

  /* ========================================================================
     UTILITIES
     ======================================================================== */
  const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const snap = (v, grid = 12) => Math.round(v / grid) * grid;

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2400);
  }

  function getRole(roleId) {
    return state.roles.find(r => r.id === roleId) || null;
  }

  function clientToWorld(clientX, clientY) {
    const rect = els.canvasSvg.getBoundingClientRect();
    return {
      x: (clientX - rect.left - ui.panX) / ui.zoom,
      y: (clientY - rect.top - ui.panY) / ui.zoom
    };
  }

  function getNodePorts(node) {
    return {
      top: { x: node.x + node.w / 2, y: node.y, dir: { x: 0, y: -1 } },
      right: { x: node.x + node.w, y: node.y + node.h / 2, dir: { x: 1, y: 0 } },
      bottom: { x: node.x + node.w / 2, y: node.y + node.h, dir: { x: 0, y: 1 } },
      left: { x: node.x, y: node.y + node.h / 2, dir: { x: -1, y: 0 } }
    };
  }

  function findNearestPort(node, wx, wy) {
    const ports = getNodePorts(node);
    let best = 'top';
    let minD = Infinity;
    for (const [key, pt] of Object.entries(ports)) {
      const d = Math.hypot(pt.x - wx, pt.y - wy);
      if (d < minD) {
        minD = d;
        best = key;
      }
    }
    return best;
  }

  function wrapLines(text, maxChars) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      if ((current + ' ' + words[i]).length <= maxChars) {
        current += ' ' + words[i];
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines.slice(0, 4);
  }

  /* ========================================================================
     PERSISTENCE & HISTORY (UNDO / REDO)
     ======================================================================== */
  function commitHistory() {
    const snapshot = JSON.stringify(state);
    if (history[historyIndex] === snapshot) return;
    history = history.slice(0, historyIndex + 1);
    history.push(snapshot);
    if (history.length > 60) history.shift();
    historyIndex = history.length - 1;
    updateHistoryButtons();
    persistState();
  }

  function updateHistoryButtons() {
    els.btnUndo.disabled = historyIndex <= 0;
    els.btnRedo.disabled = historyIndex >= history.length - 1;
  }

  function undo() {
    if (historyIndex <= 0) return;
    historyIndex--;
    state = JSON.parse(history[historyIndex]);
    clearSelection();
    syncAllUI();
    persistState();
    showToast('Deshecho');
  }

  function redo() {
    if (historyIndex >= history.length - 1) return;
    historyIndex++;
    state = JSON.parse(history[historyIndex]);
    clearSelection();
    syncAllUI();
    persistState();
    showToast('Rehecho');
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      els.saveBadge.textContent = 'Guardado';
    } catch {
      els.saveBadge.textContent = 'Sin caché local';
    }
  }

  function loadInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
          state = parsed;
          if (!Array.isArray(state.roles)) state.roles = [];
          if (!Array.isArray(state.lanes)) state.lanes = [];
          return;
        }
      }
    } catch {
      // Fallback to default template
    }
    state = TEMPLATES[0].build();
  }

  /* ========================================================================
     EDGE ROUTING (ORTHOGONAL, BEZIER, STRAIGHT)
     ======================================================================== */
  function computeEdgeGeometry(edge) {
    const fromNode = state.nodes.find(n => n.id === edge.from);
    const toNode = state.nodes.find(n => n.id === edge.to);
    if (!fromNode || !toNode) return null;

    const p1 = getNodePorts(fromNode)[edge.fromPort || 'bottom'];
    const p2 = getNodePorts(toNode)[edge.toPort || 'top'];
    const style = state.edgeStyle || 'orthogonal';

    if (style === 'straight') {
      return {
        d: `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`,
        labelPos: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
      };
    }

    if (style === 'bezier') {
      const dist = Math.max(45, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.42);
      const c1x = p1.x + p1.dir.x * dist;
      const c1y = p1.y + p1.dir.y * dist;
      const c2x = p2.x + p2.dir.x * dist;
      const c2y = p2.y + p2.dir.y * dist;
      // Midpoint of cubic bezier at t=0.5
      const mx = 0.125 * p1.x + 0.375 * c1x + 0.375 * c2x + 0.125 * p2.x;
      const my = 0.125 * p1.y + 0.375 * c1y + 0.375 * c2y + 0.125 * p2.y;
      return {
        d: `M ${p1.x} ${p1.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`,
        labelPos: { x: mx, y: my }
      };
    }

    // Orthogonal stepped routing with smooth rounded corners
    const pad = 26;
    const s1 = { x: p1.x + p1.dir.x * pad, y: p1.y + p1.dir.y * pad };
    const s2 = { x: p2.x + p2.dir.x * pad, y: p2.y + p2.dir.y * pad };
    const pts = [{ x: p1.x, y: p1.y }, s1];

    const horiz1 = p1.dir.x !== 0;
    const horiz2 = p2.dir.x !== 0;

    if (horiz1 && horiz2) {
      const midX = (s1.x + s2.x) / 2;
      if ((p1.dir.x > 0 && s2.x >= s1.x) || (p1.dir.x < 0 && s2.x <= s1.x)) {
        pts.push({ x: midX, y: s1.y }, { x: midX, y: s2.y });
      } else {
        const midY = (p1.y + p2.y) / 2;
        pts.push({ x: s1.x, y: midY }, { x: s2.x, y: midY });
      }
    } else if (!horiz1 && !horiz2) {
      const midY = (s1.y + s2.y) / 2;
      if ((p1.dir.y > 0 && s2.y >= s1.y) || (p1.dir.y < 0 && s2.y <= s1.y)) {
        pts.push({ x: s1.x, y: midY }, { x: s2.x, y: midY });
      } else {
        const midX = (p1.x + p2.x) / 2;
        pts.push({ x: midX, y: s1.y }, { x: midX, y: s2.y });
      }
    } else if (horiz1 && !horiz2) {
      pts.push({ x: s2.x, y: s1.y });
    } else {
      pts.push({ x: s1.x, y: s2.y });
    }

    pts.push(s2, { x: p2.x, y: p2.y });

    // Remove consecutive duplicate / collinear points
    const clean = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const prev = clean[clean.length - 1];
      if (Math.hypot(pts[i].x - prev.x, pts[i].y - prev.y) > 1) {
        clean.push(pts[i]);
      }
    }

    // Build rounded polyline path
    let d = `M ${clean[0].x} ${clean[0].y}`;
    for (let i = 1; i < clean.length - 1; i++) {
      const a = clean[i - 1];
      const b = clean[i];
      const c = clean[i + 1];
      const r = Math.min(10, Math.hypot(b.x - a.x, b.y - a.y) / 2, Math.hypot(c.x - b.x, c.y - b.y) / 2);
      const abx = (a.x - b.x) / (Math.hypot(a.x - b.x, a.y - b.y) || 1);
      const aby = (a.y - b.y) / (Math.hypot(a.x - b.x, a.y - b.y) || 1);
      const cbx = (c.x - b.x) / (Math.hypot(c.x - b.x, c.y - b.y) || 1);
      const cby = (c.y - b.y) / (Math.hypot(c.x - b.x, c.y - b.y) || 1);
      d += ` L ${b.x + abx * r} ${b.y + aby * r} Q ${b.x} ${b.y} ${b.x + cbx * r} ${b.y + cby * r}`;
    }
    const last = clean[clean.length - 1];
    d += ` L ${last.x} ${last.y}`;

    // Label position along longest middle segment
    let bestSeg = 0;
    let bestLen = -1;
    for (let i = 0; i < clean.length - 1; i++) {
      const len = Math.hypot(clean[i + 1].x - clean[i].x, clean[i + 1].y - clean[i].y);
      if (len > bestLen) {
        bestLen = len;
        bestSeg = i;
      }
    }
    const labelPos = {
      x: (clean[bestSeg].x + clean[bestSeg + 1].x) / 2,
      y: (clean[bestSeg].y + clean[bestSeg + 1].y) / 2
    };

    return { d, labelPos };
  }

  /* ========================================================================
     RENDERING
     ======================================================================== */
  function updateViewportTransform() {
    els.viewport.setAttribute('transform', `translate(${ui.panX}, ${ui.panY}) scale(${ui.zoom})`);
    els.zoomLabel.textContent = `${Math.round(ui.zoom * 100)}%`;
    renderMinimap();
  }

  function renderAll() {
    renderLanes();
    renderEdges();
    renderNodes();
    renderMinimap();
    updateMultiSelectBar();
    updateViewportTransform();
  }

  function renderLanes() {
    els.lanesLayer.innerHTML = '';
    const headerW = 36;
    for (const lane of state.lanes) {
      const role = getRole(lane.roleId);
      const color = role ? role.color : '#64748b';
      const title = role ? role.name : 'Sin rol';

      const g = svgEl('g', {
        class: `lane-group${ui.selectedLane === lane.id ? ' selected' : ''}`,
        'data-lane-id': lane.id,
        transform: `translate(${lane.x}, ${lane.y})`
      });

      g.appendChild(svgEl('rect', {
        class: 'lane-bg',
        x: 0, y: 0, width: lane.w, height: lane.h, rx: 8
      }));

      g.appendChild(svgEl('rect', {
        class: 'lane-header-rect',
        x: 0, y: 0, width: headerW, height: lane.h, rx: 8,
        fill: color
      }));

      // Square off right edge of header
      g.appendChild(svgEl('rect', {
        x: headerW - 8, y: 0, width: 8, height: lane.h,
        fill: color
      }));

      const txt = svgEl('text', {
        class: 'lane-header-text',
        x: headerW / 2,
        y: lane.h / 2,
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        transform: `rotate(-90, ${headerW / 2}, ${lane.h / 2})`
      });
      txt.textContent = title;
      g.appendChild(txt);

      // Bottom resize bar
      g.appendChild(svgEl('rect', {
        class: 'lane-resize-handle',
        'data-lane-resize': lane.id,
        x: headerW, y: lane.h - 7, width: lane.w - headerW, height: 10
      }));

      els.lanesLayer.appendChild(g);
    }
  }

  function renderNodes() {
    els.nodesLayer.innerHTML = '';
    for (const node of state.nodes) {
      const def = SHAPE_MAP[node.type] || SHAPE_MAP.process;
      const role = getRole(node.roleId);
      const isSelected = ui.selectedNodes.has(node.id);
      const isDimmed = ui.highlightRoleId && node.roleId !== ui.highlightRoleId;
      const isSimActive = ui.sim.active && ui.sim.currentNodeId === node.id;

      const g = svgEl('g', {
        class: `node-group${isSelected ? ' selected' : ''}${isDimmed ? ' dimmed' : ''}${isSimActive ? ' sim-active' : ''}`,
        'data-node-id': node.id,
        transform: `translate(${node.x}, ${node.y})`
      });

      // Shape body
      const shapeWrap = svgEl('g', {
        class: 'node-shape',
        fill: node.fill || 'var(--node-fill)',
        stroke: node.stroke || (role ? role.color : 'var(--node-stroke)'),
        filter: 'url(#nodeShadow)'
      });
      shapeWrap.innerHTML = def.renderSvg(node.w, node.h);
      g.appendChild(shapeWrap);

      // Text label (auto-wrapped)
      const maxChars = Math.max(8, Math.floor((node.w - (node.type === 'decision' ? 44 : 24)) / 7.2));
      const lines = wrapLines(node.label, maxChars);
      const lineH = 15;
      const textStartY = (node.h / 2) - ((lines.length - 1) * lineH) / 2 + (node.type === 'database' ? 6 : 0);

      lines.forEach((line, idx) => {
        const t = svgEl('text', {
          class: 'node-label',
          x: node.w / 2,
          y: textStartY + idx * lineH,
          'dominant-baseline': 'central'
        });
        t.textContent = line;
        g.appendChild(t);
      });

      // Role badge pill on top of node (if enabled and assigned)
      if (state.showRoleBadges && role && node.type !== 'connector') {
        const pillText = role.name.length > 18 ? role.name.slice(0, 17) + '…' : role.name;
        const pillW = Math.max(54, pillText.length * 6.2 + 16);
        const pillX = (node.w - pillW) / 2;
        const pillY = -11;

        g.appendChild(svgEl('rect', {
          class: 'role-pill-bg',
          x: pillX, y: pillY, width: pillW, height: 18,
          fill: role.color
        }));
        const rt = svgEl('text', {
          class: 'role-pill-text',
          x: node.w / 2,
          y: pillY + 9.5,
          'dominant-baseline': 'central'
        });
        rt.textContent = pillText;
        g.appendChild(rt);
      }

      // 4 Connection Ports
      const ports = [
        { name: 'top', cx: node.w / 2, cy: 0 },
        { name: 'right', cx: node.w, cy: node.h / 2 },
        { name: 'bottom', cx: node.w / 2, cy: node.h },
        { name: 'left', cx: 0, cy: node.h / 2 }
      ];
      for (const p of ports) {
        g.appendChild(svgEl('circle', {
          class: 'port-dot',
          'data-port': p.name,
          'data-node-id': node.id,
          cx: p.cx, cy: p.cy, r: 5
        }));
      }

      // Bottom-right resize handle
      g.appendChild(svgEl('rect', {
        class: 'resize-handle',
        'data-resize-node': node.id,
        x: node.w - 6, y: node.h - 6, width: 10, height: 10, rx: 2
      }));

      els.nodesLayer.appendChild(g);
    }
  }

  function renderEdges() {
    els.edgesLayer.innerHTML = '';
    for (const edge of state.edges) {
      const geom = computeEdgeGeometry(edge);
      if (!geom) continue;

      const lblLower = (edge.label || '').trim().toLowerCase();
      const isYes = ['sí', 'si', 'yes', 'aprobado', 'ok', 'true'].includes(lblLower);
      const isNo = ['no', 'rechazado', 'error', 'false', 'falla'].includes(lblLower);
      const isSelected = ui.selectedEdge === edge.id;
      const isTraversed = ui.sim.active && ui.sim.traversedEdges.has(edge.id);

      let markerId = 'arrowDefault';
      if (isTraversed) markerId = 'arrowSim';
      else if (isSelected) markerId = 'arrowSelected';
      else if (isYes) markerId = 'arrowYes';
      else if (isNo) markerId = 'arrowNo';

      const fromNode = state.nodes.find(n => n.id === edge.from);
      const toNode = state.nodes.find(n => n.id === edge.to);
      const isDimmed = ui.highlightRoleId &&
        (!fromNode || fromNode.roleId !== ui.highlightRoleId) &&
        (!toNode || toNode.roleId !== ui.highlightRoleId);

      const g = svgEl('g', {
        class: `edge-group${isSelected ? ' selected' : ''}${isYes ? ' edge-yes' : ''}${isNo ? ' edge-no' : ''}${isDimmed ? ' dimmed' : ''}${isTraversed ? ' sim-traversed' : ''}`,
        'data-edge-id': edge.id
      });

      g.appendChild(svgEl('path', { class: 'edge-hit', d: geom.d }));
      g.appendChild(svgEl('path', {
        class: 'edge-path',
        d: geom.d,
        'marker-end': `url(#${markerId})`
      }));

      if (edge.label && edge.label.trim()) {
        const text = edge.label.trim();
        const bw = Math.max(28, text.length * 7 + 14);
        const bh = 20;
        g.appendChild(svgEl('rect', {
          class: 'edge-label-bg',
          x: geom.labelPos.x - bw / 2,
          y: geom.labelPos.y - bh / 2,
          width: bw,
          height: bh
        }));
        const t = svgEl('text', {
          class: 'edge-label-text',
          x: geom.labelPos.x,
          y: geom.labelPos.y
        });
        t.textContent = text;
        g.appendChild(t);
      }

      els.edgesLayer.appendChild(g);
    }
  }

  function renderMinimap() {
    if (!ui.showMinimap) return;
    const svg = els.minimapSvg;
    svg.innerHTML = '';

    const bounds = getContentBounds();
    const pad = 80;
    const minX = bounds.minX - pad;
    const minY = bounds.minY - pad;
    const w = Math.max(400, bounds.maxX - bounds.minX + pad * 2);
    const h = Math.max(260, bounds.maxY - bounds.minY + pad * 2);
    svg.setAttribute('viewBox', `${minX} ${minY} ${w} ${h}`);

    for (const lane of state.lanes) {
      svg.appendChild(svgEl('rect', {
        x: lane.x, y: lane.y, width: lane.w, height: lane.h,
        fill: 'var(--bg-surface-2)', stroke: 'var(--border-strong)', 'stroke-width': 4
      }));
    }

    for (const node of state.nodes) {
      const role = getRole(node.roleId);
      svg.appendChild(svgEl('rect', {
        x: node.x, y: node.y, width: node.w, height: node.h, rx: 6,
        fill: role ? role.color : 'var(--accent)',
        opacity: ui.selectedNodes.has(node.id) ? 1 : 0.72
      }));
    }

    // Current viewport frame
    const rect = els.canvasSvg.getBoundingClientRect();
    const vx = -ui.panX / ui.zoom;
    const vy = -ui.panY / ui.zoom;
    const vw = rect.width / ui.zoom;
    const vh = rect.height / ui.zoom;
    svg.appendChild(svgEl('rect', {
      x: vx, y: vy, width: vw, height: vh,
      fill: 'var(--accent-soft)',
      stroke: 'var(--accent)',
      'stroke-width': Math.max(4, w * 0.008)
    }));
  }

  function getContentBounds() {
    if (!state.nodes.length && !state.lanes.length) {
      return { minX: 0, minY: 0, maxX: 900, maxY: 600 };
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const n of state.nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y - 16);
      maxX = Math.max(maxX, n.x + n.w);
      maxY = Math.max(maxY, n.y + n.h);
    }
    for (const l of state.lanes) {
      minX = Math.min(minX, l.x);
      minY = Math.min(minY, l.y);
      maxX = Math.max(maxX, l.x + l.w);
      maxY = Math.max(maxY, l.y + l.h);
    }
    return { minX, minY, maxX, maxY };
  }

  /* ========================================================================
     PALETTE, ROLES & INSPECTOR UI
     ======================================================================== */
  function renderPalette(filter = '') {
    const q = filter.trim().toLowerCase();
    const grouped = new Map();
    for (const shape of SHAPES) {
      if (q && !`${shape.name} ${shape.keywords} ${shape.category}`.toLowerCase().includes(q)) continue;
      if (!grouped.has(shape.category)) grouped.set(shape.category, []);
      grouped.get(shape.category).push(shape);
    }

    els.shapePalette.innerHTML = '';
    if (!grouped.size) {
      els.shapePalette.innerHTML = `<p class="panel-hint">No se encontraron formas para "${escapeXml(filter)}".</p>`;
      return;
    }

    for (const [cat, items] of grouped.entries()) {
      const sec = document.createElement('div');
      sec.className = 'palette-category';
      sec.innerHTML = `<h3 class="palette-category-title">${cat}</h3>`;
      const grid = document.createElement('div');
      grid.className = 'palette-grid';

      for (const s of items) {
        const card = document.createElement('div');
        card.className = 'shape-card';
        card.draggable = true;
        card.dataset.shapeType = s.type;
        card.title = `Arrastra o haz clic para agregar: ${s.name}`;
        card.innerHTML = `
          <svg viewBox="0 0 44 30" aria-hidden="true">${s.icon}</svg>
          <span class="shape-card-label">${s.name}</span>
        `;
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/flux-shape', s.type);
          e.dataTransfer.effectAllowed = 'copy';
        });
        card.addEventListener('click', () => addNodeAtCenter(s.type));
        grid.appendChild(card);
      }

      sec.appendChild(grid);
      els.shapePalette.appendChild(sec);
    }
  }

  function renderRolesPanel() {
    els.rolesList.innerHTML = '';
    for (const role of state.roles) {
      const count = state.nodes.filter(n => n.roleId === role.id).length;
      const item = document.createElement('div');
      item.className = `role-item${ui.highlightRoleId === role.id ? ' highlighted' : ''}`;
      item.innerHTML = `
        <span class="role-swatch" style="background:${role.color}"></span>
        <div class="role-info">
          <div class="role-name">${escapeXml(role.name)}</div>
          <div class="role-meta">${role.dept ? escapeXml(role.dept) + ' · ' : ''}${count} paso${count === 1 ? '' : 's'}</div>
        </div>
        <div class="role-actions">
          <button title="Editar rol" data-edit-role="${role.id}">✎</button>
          <button title="Eliminar rol" data-del-role="${role.id}">✕</button>
        </div>
      `;
      item.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        toggleRoleHighlight(role.id);
      });
      item.querySelector('[data-edit-role]').addEventListener('click', () => openRoleModal(role));
      item.querySelector('[data-del-role]').addEventListener('click', () => deleteRole(role.id));
      els.rolesList.appendChild(item);
    }

    // Render lanes list
    els.lanesList.innerHTML = '';
    if (!state.lanes.length) {
      els.lanesList.innerHTML = `<p class="panel-hint">Aún no hay carriles. Crea uno para organizar el diagrama por bandas de responsabilidad.</p>`;
    } else {
      for (const lane of state.lanes) {
        const role = getRole(lane.roleId);
        const item = document.createElement('div');
        item.className = 'lane-item';
        item.innerHTML = `
          <span class="role-swatch" style="background:${role ? role.color : '#64748b'}"></span>
          <div class="role-info">
            <div class="role-name">${escapeXml(role ? role.name : 'Sin rol')}</div>
            <div class="role-meta">${Math.round(lane.w)} × ${Math.round(lane.h)} px</div>
          </div>
          <div class="role-actions">
            <button title="Seleccionar carril" data-sel-lane="${lane.id}">◎</button>
            <button title="Eliminar carril" data-del-lane="${lane.id}">✕</button>
          </div>
        `;
        item.querySelector('[data-sel-lane]').addEventListener('click', () => {
          clearSelection();
          ui.selectedLane = lane.id;
          renderAll();
          renderInspector();
        });
        item.querySelector('[data-del-lane]').addEventListener('click', () => {
          state.lanes = state.lanes.filter(l => l.id !== lane.id);
          if (ui.selectedLane === lane.id) ui.selectedLane = null;
          commitHistory();
          renderAll();
          renderRolesPanel();
          renderInspector();
        });
        els.lanesList.appendChild(item);
      }
    }
  }

  function renderInspector() {
    const body = els.inspectorBody;

    // 1. Single Node selected
    if (ui.selectedNodes.size === 1) {
      const nodeId = [...ui.selectedNodes][0];
      const node = state.nodes.find(n => n.id === nodeId);
      if (!node) return;
      const def = SHAPE_MAP[node.type] || SHAPE_MAP.process;

      els.inspectorTitle.textContent = 'Propiedades del Nodo';
      els.inspectorTypeTag.textContent = def.name;

      const roleOptions = `<option value="">— Sin rol asignado —</option>` +
        state.roles.map(r => `<option value="${r.id}" ${node.roleId === r.id ? 'selected' : ''}>${escapeXml(r.name)}</option>`).join('');

      const shapeOptions = SHAPES.map(s =>
        `<option value="${s.type}" ${node.type === s.type ? 'selected' : ''}>${s.name}</option>`
      ).join('');

      body.innerHTML = `
        <label class="field">
          <span>Título / Acción</span>
          <input id="inspLabel" type="text" value="${escapeXml(node.label)}" />
        </label>

        <label class="field">
          <span>Rol Responsable</span>
          <select id="inspRole">${roleOptions}</select>
        </label>

        <label class="field">
          <span>Forma del Flujo</span>
          <select id="inspShape">${shapeOptions}</select>
        </label>

        <label class="field">
          <span>Descripción / Criterios / SLA</span>
          <textarea id="inspDesc" placeholder="Detalles, tiempo estimado, reglas de negocio...">${escapeXml(node.desc || '')}</textarea>
        </label>

        <div class="field">
          <span>Color de Fondo</span>
          <div class="color-swatches" id="inspFillSwatches"></div>
        </div>

        <div class="field-row-2">
          <label class="field">
            <span>Ancho (px)</span>
            <input id="inspW" type="number" min="48" max="500" value="${Math.round(node.w)}" />
          </label>
          <label class="field">
            <span>Alto (px)</span>
            <input id="inspH" type="number" min="40" max="360" value="${Math.round(node.h)}" />
          </label>
        </div>

        <div class="divider-h"></div>
        <button id="inspDeleteNode" class="btn-danger-outline">Eliminar nodo</button>
      `;

      // Bind fill swatches
      const swWrap = $('inspFillSwatches');
      NODE_FILL_SWATCHES.forEach(hex => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `swatch-btn${(node.fill || '') === hex ? ' active' : ''}`;
        btn.style.background = hex || 'var(--node-fill)';
        btn.style.boxShadow = 'inset 0 0 0 1px var(--border-strong)';
        btn.title = hex || 'Por defecto';
        btn.addEventListener('click', () => {
          node.fill = hex;
          commitHistory();
          renderNodes();
          renderInspector();
        });
        swWrap.appendChild(btn);
      });

      $('inspLabel').addEventListener('input', (e) => {
        node.label = e.target.value;
        renderNodes();
      });
      $('inspLabel').addEventListener('change', () => commitHistory());

      $('inspRole').addEventListener('change', (e) => {
        node.roleId = e.target.value || null;
        commitHistory();
        renderNodes();
        renderRolesPanel();
      });

      $('inspShape').addEventListener('change', (e) => {
        const nextDef = SHAPE_MAP[e.target.value];
        if (!nextDef) return;
        node.type = nextDef.type;
        if (!node.fill && nextDef.defaultFill) node.fill = nextDef.defaultFill;
        if (!node.stroke && nextDef.defaultStroke) node.stroke = nextDef.defaultStroke;
        commitHistory();
        renderAll();
        renderInspector();
      });

      $('inspDesc').addEventListener('input', (e) => { node.desc = e.target.value; });
      $('inspDesc').addEventListener('change', () => commitHistory());

      $('inspW').addEventListener('change', (e) => {
        node.w = clamp(Number(e.target.value) || node.w, 48, 500);
        commitHistory();
        renderAll();
      });
      $('inspH').addEventListener('change', (e) => {
        node.h = clamp(Number(e.target.value) || node.h, 40, 360);
        commitHistory();
        renderAll();
      });

      $('inspDeleteNode').addEventListener('click', deleteSelected);
      return;
    }

    // 2. Edge selected
    if (ui.selectedEdge) {
      const edge = state.edges.find(e => e.id === ui.selectedEdge);
      if (!edge) return;

      els.inspectorTitle.textContent = 'Conector / Flujo';
      els.inspectorTypeTag.textContent = 'Flecha';

      body.innerHTML = `
        <label class="field">
          <span>Etiqueta de decisión / transición</span>
          <input id="inspEdgeLabel" type="text" value="${escapeXml(edge.label || '')}" placeholder="Ej: Sí, No, Aprobado..." />
        </label>

        <div class="field">
          <span>Etiquetas rápidas</span>
          <div class="quick-tags">
            <button type="button" class="quick-tag" data-qtag="Sí">Sí</button>
            <button type="button" class="quick-tag" data-qtag="No">No</button>
            <button type="button" class="quick-tag" data-qtag="Aprobado">Aprobado</button>
            <button type="button" class="quick-tag" data-qtag="Rechazado">Rechazado</button>
            <button type="button" class="quick-tag" data-qtag="">Sin etiqueta</button>
          </div>
        </div>

        <button id="inspReverseEdge" class="btn-mini" style="width:100%;height:32px;">⇄ Invertir dirección</button>
        <div class="divider-h"></div>
        <button id="inspDeleteEdge" class="btn-danger-outline">Eliminar conector</button>
      `;

      $('inspEdgeLabel').addEventListener('input', (e) => {
        edge.label = e.target.value;
        renderEdges();
      });
      $('inspEdgeLabel').addEventListener('change', () => commitHistory());

      body.querySelectorAll('[data-qtag]').forEach(btn => {
        btn.addEventListener('click', () => {
          edge.label = btn.dataset.qtag;
          $('inspEdgeLabel').value = edge.label;
          commitHistory();
          renderEdges();
        });
      });

      $('inspReverseEdge').addEventListener('click', () => {
        [edge.from, edge.to] = [edge.to, edge.from];
        [edge.fromPort, edge.toPort] = [edge.toPort, edge.fromPort];
        commitHistory();
        renderEdges();
      });

      $('inspDeleteEdge').addEventListener('click', deleteSelected);
      return;
    }

    // 3. Swimlane selected
    if (ui.selectedLane) {
      const lane = state.lanes.find(l => l.id === ui.selectedLane);
      if (!lane) return;

      els.inspectorTitle.textContent = 'Carril de Rol';
      els.inspectorTypeTag.textContent = 'Swimlane';

      const roleOptions = state.roles.map(r =>
        `<option value="${r.id}" ${lane.roleId === r.id ? 'selected' : ''}>${escapeXml(r.name)}</option>`
      ).join('');

      body.innerHTML = `
        <label class="field">
          <span>Rol asignado al carril</span>
          <select id="inspLaneRole">${roleOptions}</select>
        </label>
        <div class="field-row-2">
          <label class="field">
            <span>Ancho (px)</span>
            <input id="inspLaneW" type="number" min="360" max="2800" value="${Math.round(lane.w)}" />
          </label>
          <label class="field">
            <span>Alto (px)</span>
            <input id="inspLaneH" type="number" min="110" max="700" value="${Math.round(lane.h)}" />
          </label>
        </div>
        <button id="inspAssignLaneNodes" class="btn-mini" style="width:100%;height:32px;">Asignar este rol a nodos dentro</button>
        <div class="divider-h"></div>
        <button id="inspDeleteLane" class="btn-danger-outline">Eliminar carril</button>
      `;

      $('inspLaneRole').addEventListener('change', (e) => {
        lane.roleId = e.target.value;
        commitHistory();
        renderLanes();
        renderRolesPanel();
      });
      $('inspLaneW').addEventListener('change', (e) => {
        lane.w = clamp(Number(e.target.value) || lane.w, 360, 2800);
        commitHistory();
        renderAll();
      });
      $('inspLaneH').addEventListener('change', (e) => {
        lane.h = clamp(Number(e.target.value) || lane.h, 110, 700);
        commitHistory();
        renderAll();
      });
      $('inspAssignLaneNodes').addEventListener('click', () => {
        let count = 0;
        for (const n of state.nodes) {
          const cx = n.x + n.w / 2;
          const cy = n.y + n.h / 2;
          if (cx >= lane.x && cx <= lane.x + lane.w && cy >= lane.y && cy <= lane.y + lane.h) {
            n.roleId = lane.roleId;
            count++;
          }
        }
        commitHistory();
        renderNodes();
        renderRolesPanel();
        showToast(`Rol asignado a ${count} nodo(s)`);
      });
      $('inspDeleteLane').addEventListener('click', deleteSelected);
      return;
    }

    // 4. Default: Diagram Overview
    els.inspectorTitle.textContent = 'Resumen del Flujo';
    els.inspectorTypeTag.textContent = 'Lienzo';

    const decisions = state.nodes.filter(n => n.type === 'decision').length;
    body.innerHTML = `
      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-value">${state.nodes.length}</div>
          <div class="stat-label">Formas / Pasos</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${state.edges.length}</div>
          <div class="stat-label">Conexiones</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${decisions}</div>
          <div class="stat-label">Condicionales</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${state.roles.length}</div>
          <div class="stat-label">Roles activos</div>
        </div>
      </div>

      <p class="panel-hint" style="margin-top:4px;">
        <strong>Consejos rápidos:</strong><br/>
        • Arrastra cualquier forma desde la izquierda al lienzo.<br/>
        • Pasa el ratón sobre un nodo y arrastra desde sus puntos azules para conectar.<br/>
        • Haz <strong>doble clic</strong> en un nodo o flecha para editar su texto al instante.
      </p>
    `;
  }

  function updateMultiSelectBar() {
    if (ui.selectedNodes.size > 1) {
      els.multiSelectBar.hidden = false;
      els.multiSelectCount.textContent = `${ui.selectedNodes.size} seleccionados`;
    } else {
      els.multiSelectBar.hidden = true;
    }
  }

  function syncAllUI() {
    els.titleInput.value = state.title || 'Flujo de Proceso';
    els.edgeStyleSelect.value = state.edgeStyle || 'orthogonal';
    els.btnToggleRoles.classList.toggle('active', !!state.showRoleBadges);
    updateHistoryButtons();
    renderAll();
    renderRolesPanel();
    renderInspector();
  }

  /* ========================================================================
     NODE, EDGE, ROLE & LANE ACTIONS
     ======================================================================== */
  function clearSelection() {
    ui.selectedNodes.clear();
    ui.selectedEdge = null;
    ui.selectedLane = null;
  }

  function detectLaneAt(wx, wy) {
    return state.lanes.find(l => wx >= l.x && wx <= l.x + l.w && wy >= l.y && wy <= l.y + l.h) || null;
  }

  function addNode(type, wx, wy) {
    const def = SHAPE_MAP[type] || SHAPE_MAP.process;
    const x = snap(wx - def.w / 2);
    const y = snap(wy - def.h / 2);
    const lane = detectLaneAt(wx, wy);
    const defaultRoleId = lane ? lane.roleId : (ui.highlightRoleId || (state.roles[0] ? state.roles[0].id : null));

    const node = {
      id: uid('n'),
      type: def.type,
      x, y,
      w: def.w,
      h: def.h,
      label: def.defaultLabel,
      roleId: defaultRoleId,
      fill: def.defaultFill || '',
      stroke: def.defaultStroke || '',
      desc: ''
    };

    state.nodes.push(node);
    clearSelection();
    ui.selectedNodes.add(node.id);
    commitHistory();
    renderAll();
    renderRolesPanel();
    renderInspector();
    return node;
  }

  function addNodeAtCenter(type) {
    const rect = els.canvasSvg.getBoundingClientRect();
    const jitter = (state.nodes.length % 5) * 18;
    const pt = clientToWorld(rect.left + rect.width / 2 + jitter, rect.top + rect.height / 2 + jitter);
    addNode(type, pt.x, pt.y);
  }

  function createEdge(fromId, fromPort, toId, toPort) {
    if (fromId === toId) return;
    const dup = state.edges.find(e => e.from === fromId && e.to === toId && e.fromPort === fromPort);
    if (dup) return;

    // Smart auto-label when leaving a Decision (Rombo)
    let autoLabel = '';
    const fromNode = state.nodes.find(n => n.id === fromId);
    if (fromNode && fromNode.type === 'decision') {
      const existingOut = state.edges.filter(e => e.from === fromId);
      const hasYes = existingOut.some(e => (e.label || '').toLowerCase() === 'sí' || (e.label || '').toLowerCase() === 'si');
      const hasNo = existingOut.some(e => (e.label || '').toLowerCase() === 'no');
      if (!hasYes) autoLabel = 'Sí';
      else if (!hasNo) autoLabel = 'No';
    }

    const edge = {
      id: uid('e'),
      from: fromId,
      fromPort,
      to: toId,
      toPort,
      label: autoLabel
    };
    state.edges.push(edge);
    clearSelection();
    ui.selectedEdge = edge.id;
    commitHistory();
    renderAll();
    renderInspector();
  }

  function deleteSelected() {
    let changed = false;
    if (ui.selectedNodes.size > 0) {
      const ids = ui.selectedNodes;
      state.nodes = state.nodes.filter(n => !ids.has(n.id));
      state.edges = state.edges.filter(e => !ids.has(e.from) && !ids.has(e.to));
      ui.selectedNodes.clear();
      changed = true;
    }
    if (ui.selectedEdge) {
      state.edges = state.edges.filter(e => e.id !== ui.selectedEdge);
      ui.selectedEdge = null;
      changed = true;
    }
    if (ui.selectedLane) {
      state.lanes = state.lanes.filter(l => l.id !== ui.selectedLane);
      ui.selectedLane = null;
      changed = true;
    }
    if (changed) {
      commitHistory();
      renderAll();
      renderRolesPanel();
      renderInspector();
    }
  }

  function duplicateSelected() {
    if (!ui.selectedNodes.size) return;
    const newIds = new Set();
    const idMap = new Map();
    for (const id of ui.selectedNodes) {
      const orig = state.nodes.find(n => n.id === id);
      if (!orig) continue;
      const copy = { ...orig, id: uid('n'), x: orig.x + 36, y: orig.y + 36 };
      state.nodes.push(copy);
      idMap.set(orig.id, copy.id);
      newIds.add(copy.id);
    }
    // Duplicate internal edges
    for (const e of [...state.edges]) {
      if (idMap.has(e.from) && idMap.has(e.to)) {
        state.edges.push({ ...e, id: uid('e'), from: idMap.get(e.from), to: idMap.get(e.to) });
      }
    }
    ui.selectedNodes = newIds;
    commitHistory();
    renderAll();
    renderRolesPanel();
    renderInspector();
    showToast('Elementos duplicados');
  }

  function alignSelected(mode) {
    const nodes = [...ui.selectedNodes].map(id => state.nodes.find(n => n.id === id)).filter(Boolean);
    if (nodes.length < 2) return;
    const minX = Math.min(...nodes.map(n => n.x));
    const maxX = Math.max(...nodes.map(n => n.x + n.w));
    const minY = Math.min(...nodes.map(n => n.y));
    const maxY = Math.max(...nodes.map(n => n.y + n.h));
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;

    for (const n of nodes) {
      if (mode === 'left') n.x = minX;
      if (mode === 'right') n.x = maxX - n.w;
      if (mode === 'centerX') n.x = snap(midX - n.w / 2);
      if (mode === 'top') n.y = minY;
      if (mode === 'bottom') n.y = maxY - n.h;
      if (mode === 'centerY') n.y = snap(midY - n.h / 2);
    }
    commitHistory();
    renderAll();
  }

  function toggleRoleHighlight(roleId) {
    if (ui.highlightRoleId === roleId) {
      ui.highlightRoleId = null;
      els.roleFilterBanner.hidden = true;
    } else {
      ui.highlightRoleId = roleId;
      const role = getRole(roleId);
      if (role) {
        els.roleFilterDot.style.background = role.color;
        els.roleFilterText.textContent = `Resaltando rol: ${role.name}`;
        els.roleFilterBanner.hidden = false;
      }
    }
    renderAll();
    renderRolesPanel();
  }

  function openRoleModal(role = null) {
    els.modalRoleTitle.textContent = role ? 'Editar Rol' : 'Nuevo Rol / Responsable';
    els.roleEditId.value = role ? role.id : '';
    els.roleNameInput.value = role ? role.name : '';
    els.roleDeptInput.value = role ? (role.dept || '') : '';
    const color = role ? role.color : ROLE_PALETTE[state.roles.length % ROLE_PALETTE.length];
    els.roleColorInput.value = color;

    els.roleColorSwatches.innerHTML = '';
    ROLE_PALETTE.forEach(hex => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `swatch-btn${hex === color ? ' active' : ''}`;
      b.style.background = hex;
      b.addEventListener('click', () => {
        els.roleColorInput.value = hex;
        els.roleColorSwatches.querySelectorAll('.swatch-btn').forEach(el => el.classList.remove('active'));
        b.classList.add('active');
      });
      els.roleColorSwatches.appendChild(b);
    });

    els.modalRole.hidden = false;
    setTimeout(() => els.roleNameInput.focus(), 30);
  }

  function deleteRole(roleId) {
    state.roles = state.roles.filter(r => r.id !== roleId);
    for (const n of state.nodes) {
      if (n.roleId === roleId) n.roleId = null;
    }
    state.lanes = state.lanes.filter(l => l.roleId !== roleId);
    if (ui.highlightRoleId === roleId) {
      ui.highlightRoleId = null;
      els.roleFilterBanner.hidden = true;
    }
    commitHistory();
    renderAll();
    renderRolesPanel();
    renderInspector();
  }

  function addSwimlane() {
    if (!state.roles.length) {
      showToast('Primero crea al menos un rol.');
      openRoleModal();
      return;
    }
    const usedRoles = new Set(state.lanes.map(l => l.roleId));
    const nextRole = state.roles.find(r => !usedRoles.has(r.id)) || state.roles[0];
    const lastLane = state.lanes[state.lanes.length - 1];
    const y = lastLane ? lastLane.y + lastLane.h : 60;
    const x = lastLane ? lastLane.x : 60;
    const w = lastLane ? lastLane.w : 980;

    const lane = { id: uid('lane'), roleId: nextRole.id, x, y, w, h: 170 };
    state.lanes.push(lane);
    clearSelection();
    ui.selectedLane = lane.id;
    commitHistory();
    renderAll();
    renderRolesPanel();
    renderInspector();
    showToast(`Carril agregado para ${nextRole.name}`);
  }

  /* ========================================================================
     AUTO-LAYOUT (LAYERED TOP-TO-BOTTOM)
     ======================================================================== */
  function autoLayout() {
    if (!state.nodes.length) return;
    if (state.lanes.length > 0) {
      // Arrange nodes neatly inside their role's swimlane horizontally
      const laneCounts = new Map();
      for (const node of state.nodes) {
        const lane = state.lanes.find(l => l.roleId === node.roleId);
        if (!lane) continue;
        const idx = laneCounts.get(lane.id) || 0;
        node.x = snap(lane.x + 70 + idx * 220);
        node.y = snap(lane.y + (lane.h - node.h) / 2);
        laneCounts.set(lane.id, idx + 1);
      }
      commitHistory();
      renderAll();
      zoomFit();
      showToast('Nodos alineados en sus carriles');
      return;
    }

    // BFS topological layering
    const inDeg = new Map(state.nodes.map(n => [n.id, 0]));
    const adj = new Map(state.nodes.map(n => [n.id, []]));
    for (const e of state.edges) {
      if (adj.has(e.from) && inDeg.has(e.to)) {
        adj.get(e.from).push(e.to);
        inDeg.set(e.to, inDeg.get(e.to) + 1);
      }
    }

    const level = new Map();
    const queue = state.nodes.filter(n => inDeg.get(n.id) === 0).map(n => n.id);
    if (!queue.length) queue.push(state.nodes[0].id);
    queue.forEach(id => level.set(id, 0));

    while (queue.length) {
      const cur = queue.shift();
      const l = level.get(cur);
      for (const nxt of (adj.get(cur) || [])) {
        if (!level.has(nxt)) {
          level.set(nxt, l + 1);
          queue.push(nxt);
        }
      }
    }
    for (const n of state.nodes) {
      if (!level.has(n.id)) level.set(n.id, 0);
    }

    const layers = new Map();
    for (const n of state.nodes) {
      const l = level.get(n.id);
      if (!layers.has(l)) layers.set(l, []);
      layers.get(l).push(n);
    }

    const gapX = 230;
    const gapY = 140;
    for (const [l, nodes] of layers.entries()) {
      const totalW = (nodes.length - 1) * gapX;
      nodes.forEach((n, i) => {
        n.x = snap(460 - totalW / 2 + i * gapX - n.w / 2);
        n.y = snap(70 + l * gapY);
      });
    }

    commitHistory();
    renderAll();
    zoomFit();
    showToast('Diagrama ordenado automáticamente');
  }

  /* ========================================================================
     INTERACTIVE FLOW SIMULATION ("SIMULAR FLUJO")
     ======================================================================== */
  function startSimulation() {
    if (!state.nodes.length) {
      showToast('Agrega nodos al flujo para simular.');
      return;
    }
    const startNode =
      state.nodes.find(n => n.type === 'terminal' && state.edges.some(e => e.from === n.id)) ||
      state.nodes.find(n => !state.edges.some(e => e.to === n.id)) ||
      state.nodes[0];

    ui.sim = {
      active: true,
      currentNodeId: startNode.id,
      history: [startNode.id],
      traversedEdges: new Set()
    };
    els.btnSimulate.classList.add('active');
    els.simHud.hidden = false;
    updateSimUI();
  }

  function stopSimulation() {
    ui.sim.active = false;
    ui.sim.currentNodeId = null;
    ui.sim.traversedEdges.clear();
    els.btnSimulate.classList.remove('active');
    els.simHud.hidden = true;
    renderAll();
  }

  function updateSimUI() {
    const node = state.nodes.find(n => n.id === ui.sim.currentNodeId);
    if (!node) return stopSimulation();

    const def = SHAPE_MAP[node.type] || SHAPE_MAP.process;
    const role = getRole(node.roleId);
    els.simNodeTitle.textContent = node.label;
    els.simNodeMeta.textContent = `${def.name}${role ? ' · Rol: ' + role.name : ''}${node.desc ? ' — ' + node.desc : ''}`;

    const outgoing = state.edges.filter(e => e.from === node.id);
    els.simChoices.innerHTML = '';

    if (!outgoing.length) {
      els.simChoices.innerHTML = `<div class="panel-hint" style="margin:0;color:var(--success);font-weight:600;">✓ Fin del recorrido alcanzado.</div>`;
    } else {
      for (const edge of outgoing) {
        const target = state.nodes.find(n => n.id === edge.to);
        if (!target) continue;
        const btn = document.createElement('button');
        btn.className = 'sim-choice-btn';
        const branchText = edge.label ? `[${edge.label}] → ${target.label}` : `Continuar → ${target.label}`;
        btn.innerHTML = `<span>${escapeXml(branchText)}</span><span>→</span>`;
        btn.addEventListener('click', () => {
          ui.sim.traversedEdges.add(edge.id);
          ui.sim.currentNodeId = target.id;
          ui.sim.history.push(target.id);
          updateSimUI();
        });
        els.simChoices.appendChild(btn);
      }
    }

    els.btnSimBack.disabled = ui.sim.history.length <= 1;
    // Gently pan to active node
    const rect = els.canvasSvg.getBoundingClientRect();
    ui.panX = rect.width / 2 - (node.x + node.w / 2) * ui.zoom;
    ui.panY = rect.height / 2 - (node.y + node.h / 2) * ui.zoom;
    renderAll();
  }

  /* ========================================================================
     INLINE TEXT EDITING
     ======================================================================== */
  function openInlineEditor({ x, y, w, h, value, placeholder = '', onCommit }) {
    const rect = els.canvasSvg.getBoundingClientRect();
    const screenX = x * ui.zoom + ui.panX;
    const screenY = y * ui.zoom + ui.panY;
    const ed = els.inlineEditor;
    const edW = Math.max(130, w * ui.zoom);
    const edH = Math.max(38, Math.min(92, h * ui.zoom));

    ed.value = value || '';
    ed.placeholder = placeholder;
    ed.style.left = `${clamp(screenX, 8, Math.max(8, rect.width - edW - 8))}px`;
    ed.style.top = `${clamp(screenY, 8, Math.max(8, rect.height - edH - 8))}px`;
    ed.style.width = `${edW}px`;
    ed.style.height = `${edH}px`;
    ed.hidden = false;

    const openedAt = performance.now();
    let finished = false;
    const finish = (save) => {
      if (finished) return;
      finished = true;
      ed.hidden = true;
      ed.onblur = null;
      ed.onkeydown = null;
      if (save) onCommit(ed.value.trim());
    };

    ed.onblur = () => {
      // Prevent the finishing mouseup of a double-click from dismissing the editor
      if (performance.now() - openedAt < 120) {
        requestAnimationFrame(() => { if (!finished) ed.focus(); });
        return;
      }
      finish(true);
    };
    ed.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        finish(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        finish(false);
      }
    };

    requestAnimationFrame(() => {
      if (finished) return;
      ed.focus();
      ed.select();
    });
  }

  function editNodeInline(node) {
    if (!node) return;
    openInlineEditor({
      x: node.x + 8,
      y: node.y + node.h / 2 - 22,
      w: node.w - 16,
      h: 44,
      value: node.label,
      placeholder: 'Escribe el texto...',
      onCommit: (val) => {
        if (val) {
          node.label = val;
          commitHistory();
          renderNodes();
          renderInspector();
        }
      }
    });
  }

  function editEdgeInline(edge) {
    if (!edge) return;
    const geom = computeEdgeGeometry(edge);
    if (!geom) return;
    openInlineEditor({
      x: geom.labelPos.x - 70,
      y: geom.labelPos.y - 19,
      w: 140,
      h: 38,
      value: edge.label || '',
      placeholder: 'Ej: Sí, No...',
      onCommit: (val) => {
        edge.label = val;
        commitHistory();
        renderEdges();
        renderInspector();
      }
    });
  }

  /* ========================================================================
     ZOOM & PAN
     ======================================================================== */
  function zoomAt(factor, clientX, clientY) {
    const rect = els.canvasSvg.getBoundingClientRect();
    const cx = clientX ?? rect.left + rect.width / 2;
    const cy = clientY ?? rect.top + rect.height / 2;
    const before = clientToWorld(cx, cy);
    ui.zoom = clamp(ui.zoom * factor, 0.25, 2.5);
    ui.panX = cx - rect.left - before.x * ui.zoom;
    ui.panY = cy - rect.top - before.y * ui.zoom;
    updateViewportTransform();
  }

  function zoomFit() {
    const rect = els.canvasSvg.getBoundingClientRect();
    const b = getContentBounds();
    const pad = 60;
    const cw = Math.max(200, b.maxX - b.minX + pad * 2);
    const ch = Math.max(160, b.maxY - b.minY + pad * 2);
    ui.zoom = clamp(Math.min(rect.width / cw, rect.height / ch), 0.3, 1.35);
    ui.panX = (rect.width - (b.maxX - b.minX) * ui.zoom) / 2 - b.minX * ui.zoom;
    ui.panY = (rect.height - (b.maxY - b.minY) * ui.zoom) / 2 - b.minY * ui.zoom;
    updateViewportTransform();
  }

  function setTool(tool) {
    ui.tool = tool;
    els.toolSelect.classList.toggle('active', tool === 'select');
    els.toolPan.classList.toggle('active', tool === 'pan');
    els.toolConnect.classList.toggle('active', tool === 'connect');
    els.canvasContainer.classList.toggle('mode-pan', tool === 'pan');
    els.canvasContainer.classList.toggle('mode-connect', tool === 'connect');
  }

  /* ========================================================================
     CANVAS POINTER EVENTS
     ======================================================================== */
  function bindCanvasEvents() {
    const svg = els.canvasSvg;
    let lastClick = { kind: null, id: null, time: 0 };

    els.inlineEditor.addEventListener('pointerdown', (e) => e.stopPropagation());
    els.inlineEditor.addEventListener('mousedown', (e) => e.stopPropagation());

    // Drag & Drop from palette
    els.canvasContainer.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });
    els.canvasContainer.addEventListener('drop', (e) => {
      e.preventDefault();
      const shapeType = e.dataTransfer.getData('text/flux-shape');
      if (!shapeType) return;
      const pt = clientToWorld(e.clientX, e.clientY);
      addNode(shapeType, pt.x, pt.y);
    });

    // Mouse wheel zoom
    svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      zoomAt(factor, e.clientX, e.clientY);
    }, { passive: false });

    // Pointer down
    svg.addEventListener('pointerdown', (e) => {
      if (e.button === 1 || ui.tool === 'pan' || ui.spacePressed) {
        interaction = {
          type: 'pan',
          startX: e.clientX,
          startY: e.clientY,
          origPanX: ui.panX,
          origPanY: ui.panY
        };
        els.canvasContainer.classList.add('panning');
        svg.setPointerCapture(e.pointerId);
        return;
      }

      if (e.button !== 0) return;

      const portEl = e.target.closest('.port-dot');
      const resizeEl = e.target.closest('.resize-handle');
      const laneResizeEl = e.target.closest('.lane-resize-handle');
      const nodeEl = e.target.closest('.node-group');
      const edgeEl = e.target.closest('.edge-group');
      const laneEl = e.target.closest('.lane-group');
      const worldPt = clientToWorld(e.clientX, e.clientY);

      // 1. Start connecting from a port (or in connect tool)
      if (portEl || (ui.tool === 'connect' && nodeEl)) {
        const fromId = portEl ? portEl.dataset.nodeId : nodeEl.dataset.nodeId;
        const fromNode = state.nodes.find(n => n.id === fromId);
        if (!fromNode) return;
        const fromPort = portEl ? portEl.dataset.port : findNearestPort(fromNode, worldPt.x, worldPt.y);
        const startPt = getNodePorts(fromNode)[fromPort];

        interaction = { type: 'connect', fromId, fromPort, startPt };
        els.canvasContainer.classList.add('is-connecting');
        els.draftEdgeLayer.innerHTML = `<path class="draft-edge" d="M ${startPt.x} ${startPt.y} L ${worldPt.x} ${worldPt.y}" marker-end="url(#arrowSelected)"/>`;
        svg.setPointerCapture(e.pointerId);
        return;
      }

      // 2. Resize node
      if (resizeEl) {
        const node = state.nodes.find(n => n.id === resizeEl.dataset.resizeNode);
        if (!node) return;
        interaction = {
          type: 'resize',
          node,
          startX: worldPt.x,
          startY: worldPt.y,
          origW: node.w,
          origH: node.h
        };
        svg.setPointerCapture(e.pointerId);
        return;
      }

      // 3. Resize swimlane height
      if (laneResizeEl) {
        const lane = state.lanes.find(l => l.id === laneResizeEl.dataset.laneResize);
        if (!lane) return;
        interaction = {
          type: 'laneResize',
          lane,
          startY: worldPt.y,
          origH: lane.h
        };
        svg.setPointerCapture(e.pointerId);
        return;
      }

      // 4. Select / drag node(s) — or double-click to edit text directly
      if (nodeEl) {
        const nodeId = nodeEl.dataset.nodeId;
        const now = performance.now();
        if (!e.shiftKey && lastClick.kind === 'node' && lastClick.id === nodeId && now - lastClick.time < 420) {
          lastClick = { kind: null, id: null, time: 0 };
          e.preventDefault();
          const node = state.nodes.find(n => n.id === nodeId);
          editNodeInline(node);
          return;
        }
        lastClick = { kind: 'node', id: nodeId, time: now };

        ui.selectedEdge = null;
        ui.selectedLane = null;

        if (e.shiftKey) {
          if (ui.selectedNodes.has(nodeId)) ui.selectedNodes.delete(nodeId);
          else ui.selectedNodes.add(nodeId);
        } else if (!ui.selectedNodes.has(nodeId)) {
          ui.selectedNodes.clear();
          ui.selectedNodes.add(nodeId);
        }

        const origPositions = new Map();
        for (const id of ui.selectedNodes) {
          const n = state.nodes.find(item => item.id === id);
          if (n) origPositions.set(id, { x: n.x, y: n.y });
        }

        interaction = {
          type: 'dragNodes',
          startX: worldPt.x,
          startY: worldPt.y,
          origPositions,
          moved: false
        };
        renderAll();
        renderInspector();
        svg.setPointerCapture(e.pointerId);
        return;
      }

      // 5. Select edge — or double-click to edit label directly
      if (edgeEl) {
        const edgeId = edgeEl.dataset.edgeId;
        const now = performance.now();
        if (lastClick.kind === 'edge' && lastClick.id === edgeId && now - lastClick.time < 420) {
          lastClick = { kind: null, id: null, time: 0 };
          e.preventDefault();
          const edge = state.edges.find(ed => ed.id === edgeId);
          editEdgeInline(edge);
          return;
        }
        lastClick = { kind: 'edge', id: edgeId, time: now };

        clearSelection();
        ui.selectedEdge = edgeId;
        renderAll();
        renderInspector();
        return;
      }

      // 6. Select / drag swimlane
      if (laneEl) {
        const lane = state.lanes.find(l => l.id === laneEl.dataset.laneId);
        if (!lane) return;
        clearSelection();
        ui.selectedLane = lane.id;
        interaction = {
          type: 'dragLane',
          lane,
          startX: worldPt.x,
          startY: worldPt.y,
          origX: lane.x,
          origY: lane.y,
          moved: false
        };
        renderAll();
        renderInspector();
        svg.setPointerCapture(e.pointerId);
        return;
      }

      // 7. Empty canvas: start marquee selection
      clearSelection();
      interaction = {
        type: 'marquee',
        startX: worldPt.x,
        startY: worldPt.y
      };
      els.marqueeRect.hidden = false;
      els.marqueeRect.setAttribute('x', worldPt.x);
      els.marqueeRect.setAttribute('y', worldPt.y);
      els.marqueeRect.setAttribute('width', 0);
      els.marqueeRect.setAttribute('height', 0);
      renderAll();
      renderInspector();
      svg.setPointerCapture(e.pointerId);
    });

    // Pointer move
    svg.addEventListener('pointermove', (e) => {
      if (!interaction) return;
      const worldPt = clientToWorld(e.clientX, e.clientY);

      if (interaction.type === 'pan') {
        ui.panX = interaction.origPanX + (e.clientX - interaction.startX);
        ui.panY = interaction.origPanY + (e.clientY - interaction.startY);
        updateViewportTransform();
        return;
      }

      if (interaction.type === 'connect') {
        const { startPt } = interaction;
        els.draftEdgeLayer.innerHTML = `<path class="draft-edge" d="M ${startPt.x} ${startPt.y} L ${worldPt.x} ${worldPt.y}" marker-end="url(#arrowSelected)"/>`;
        return;
      }

      if (interaction.type === 'resize') {
        const dx = worldPt.x - interaction.startX;
        const dy = worldPt.y - interaction.startY;
        interaction.node.w = snap(clamp(interaction.origW + dx, 52, 500));
        interaction.node.h = snap(clamp(interaction.origH + dy, 44, 360));
        renderAll();
        return;
      }

      if (interaction.type === 'laneResize') {
        const dy = worldPt.y - interaction.startY;
        interaction.lane.h = snap(clamp(interaction.origH + dy, 110, 700));
        renderAll();
        return;
      }

      if (interaction.type === 'dragLane') {
        const dx = snap(worldPt.x - interaction.startX);
        const dy = snap(worldPt.y - interaction.startY);
        if (dx !== 0 || dy !== 0) interaction.moved = true;
        interaction.lane.x = interaction.origX + dx;
        interaction.lane.y = interaction.origY + dy;
        renderAll();
        return;
      }

      if (interaction.type === 'dragNodes') {
        const rawDx = worldPt.x - interaction.startX;
        const rawDy = worldPt.y - interaction.startY;
        let dx = snap(rawDx);
        let dy = snap(rawDy);

        // Smart alignment guides when dragging a single node
        els.guidesLayer.innerHTML = '';
        if (interaction.origPositions.size === 1) {
          const [[dragId, orig]] = interaction.origPositions.entries();
          const dragNode = state.nodes.find(n => n.id === dragId);
          if (dragNode) {
            const cx = orig.x + dx + dragNode.w / 2;
            const cy = orig.y + dy + dragNode.h / 2;
            for (const other of state.nodes) {
              if (other.id === dragId) continue;
              const ocx = other.x + other.w / 2;
              const ocy = other.y + other.h / 2;
              if (Math.abs(cx - ocx) < 8) {
                dx = ocx - dragNode.w / 2 - orig.x;
                els.guidesLayer.appendChild(svgEl('line', {
                  class: 'guide-line',
                  x1: ocx, y1: Math.min(orig.y + dy, other.y) - 30,
                  x2: ocx, y2: Math.max(orig.y + dy + dragNode.h, other.y + other.h) + 30
                }));
              }
              if (Math.abs(cy - ocy) < 8) {
                dy = ocy - dragNode.h / 2 - orig.y;
                els.guidesLayer.appendChild(svgEl('line', {
                  class: 'guide-line',
                  x1: Math.min(orig.x + dx, other.x) - 30, y1: ocy,
                  x2: Math.max(orig.x + dx + dragNode.w, other.x + other.w) + 30, y2: ocy
                }));
              }
            }
          }
        }

        if (dx !== 0 || dy !== 0) interaction.moved = true;
        for (const [id, orig] of interaction.origPositions.entries()) {
          const n = state.nodes.find(item => item.id === id);
          if (n) {
            n.x = orig.x + dx;
            n.y = orig.y + dy;
          }
        }
        renderAll();
        return;
      }

      if (interaction.type === 'marquee') {
        const x = Math.min(interaction.startX, worldPt.x);
        const y = Math.min(interaction.startY, worldPt.y);
        const w = Math.abs(worldPt.x - interaction.startX);
        const h = Math.abs(worldPt.y - interaction.startY);
        els.marqueeRect.setAttribute('x', x);
        els.marqueeRect.setAttribute('y', y);
        els.marqueeRect.setAttribute('width', w);
        els.marqueeRect.setAttribute('height', h);
      }
    });

    // Pointer up
    svg.addEventListener('pointerup', (e) => {
      if (!interaction) return;
      const worldPt = clientToWorld(e.clientX, e.clientY);

      if (interaction.type === 'pan') {
        els.canvasContainer.classList.remove('panning');
      }

      if (interaction.type === 'connect') {
        els.canvasContainer.classList.remove('is-connecting');
        els.draftEdgeLayer.innerHTML = '';

        // Find target node under pointer
        const targetNode = [...state.nodes].reverse().find(n =>
          n.id !== interaction.fromId &&
          worldPt.x >= n.x - 14 && worldPt.x <= n.x + n.w + 14 &&
          worldPt.y >= n.y - 14 && worldPt.y <= n.y + n.h + 14
        );
        if (targetNode) {
          const toPort = findNearestPort(targetNode, worldPt.x, worldPt.y);
          createEdge(interaction.fromId, interaction.fromPort, targetNode.id, toPort);
        }
      }

      if (interaction.type === 'dragNodes') {
        els.guidesLayer.innerHTML = '';
        if (interaction.moved) {
          // Auto-assign role if dropped inside a swimlane
          if (state.lanes.length) {
            for (const id of interaction.origPositions.keys()) {
              const n = state.nodes.find(item => item.id === id);
              if (!n) continue;
              const lane = detectLaneAt(n.x + n.w / 2, n.y + n.h / 2);
              if (lane && lane.roleId) n.roleId = lane.roleId;
            }
          }
          commitHistory();
          renderAll();
          renderRolesPanel();
          renderInspector();
        }
      }

      if (interaction.type === 'resize' || interaction.type === 'laneResize' || (interaction.type === 'dragLane' && interaction.moved)) {
        commitHistory();
        renderAll();
        renderRolesPanel();
        renderInspector();
      }

      if (interaction.type === 'marquee') {
        const x = Number(els.marqueeRect.getAttribute('x'));
        const y = Number(els.marqueeRect.getAttribute('y'));
        const w = Number(els.marqueeRect.getAttribute('width'));
        const h = Number(els.marqueeRect.getAttribute('height'));
        els.marqueeRect.hidden = true;

        if (w > 4 || h > 4) {
          for (const n of state.nodes) {
            if (n.x + n.w >= x && n.x <= x + w && n.y + n.h >= y && n.y <= y + h) {
              ui.selectedNodes.add(n.id);
            }
          }
          renderAll();
          renderInspector();
        }
      }

      interaction = null;
    });

    // Double click fallback to edit text inline
    svg.addEventListener('dblclick', (e) => {
      if (!els.inlineEditor.hidden) return;
      const nodeEl = e.target.closest('.node-group');
      if (nodeEl) {
        editNodeInline(state.nodes.find(n => n.id === nodeEl.dataset.nodeId));
        return;
      }
      const edgeEl = e.target.closest('.edge-group');
      if (edgeEl) {
        editEdgeInline(state.edges.find(ed => ed.id === edgeEl.dataset.edgeId));
      }
    });

    // Minimap click to jump
    els.minimapSvg.addEventListener('click', (e) => {
      const vb = els.minimapSvg.viewBox.baseVal;
      const rect = els.minimapSvg.getBoundingClientRect();
      const wx = vb.x + ((e.clientX - rect.left) / rect.width) * vb.width;
      const wy = vb.y + ((e.clientY - rect.top) / rect.height) * vb.height;
      const cRect = els.canvasSvg.getBoundingClientRect();
      ui.panX = cRect.width / 2 - wx * ui.zoom;
      ui.panY = cRect.height / 2 - wy * ui.zoom;
      updateViewportTransform();
    });
  }

  /* ========================================================================
     EXPORT & IMPORT (SVG, PNG 2x, MERMAID, JSON)
     ======================================================================== */
  function buildStandaloneSvg() {
    const b = getContentBounds();
    const pad = 48;
    const x = Math.floor(b.minX - pad);
    const y = Math.floor(b.minY - pad);
    const w = Math.ceil(b.maxX - b.minX + pad * 2);
    const h = Math.ceil(b.maxY - b.minY + pad * 2);

    const cs = getComputedStyle(document.documentElement);
    const bg = cs.getPropertyValue('--bg-canvas').trim();
    const textPrimary = cs.getPropertyValue('--text-primary').trim();
    const edgeColor = cs.getPropertyValue('--edge-color').trim();
    const nodeFill = cs.getPropertyValue('--node-fill').trim();
    const nodeStroke = cs.getPropertyValue('--node-stroke').trim();
    const laneBg = cs.getPropertyValue('--lane-bg').trim();
    const laneBorder = cs.getPropertyValue('--lane-border').trim();
    const surface = cs.getPropertyValue('--bg-surface').trim();
    const borderStrong = cs.getPropertyValue('--border-strong').trim();

    // Clone layers without ports/resize handles
    const clone = els.viewport.cloneNode(true);
    clone.removeAttribute('transform');
    clone.querySelectorAll('.port-dot, .resize-handle, .lane-resize-handle, #guidesLayer, #draftEdgeLayer, #marqueeRect').forEach(el => el.remove());

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">
  <style>
    text { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    .lane-bg { fill: ${laneBg}; stroke: ${laneBorder}; stroke-width: 1.5; stroke-dasharray: 6 4; }
    .lane-header-text { fill: #ffffff; font-weight: 700; font-size: 12px; }
    .node-shape { stroke-width: 1.8; }
    .node-label { fill: ${textPrimary}; font-size: 12.5px; font-weight: 600; text-anchor: middle; }
    .role-pill-bg { rx: 9; ry: 9; }
    .role-pill-text { fill: #ffffff; font-size: 10px; font-weight: 600; text-anchor: middle; }
    .edge-hit { display: none; }
    .edge-path { fill: none; stroke: ${edgeColor}; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .edge-yes .edge-path { stroke: #16a34a; }
    .edge-no .edge-path { stroke: #dc2626; }
    .edge-label-bg { fill: ${surface}; stroke: ${borderStrong}; stroke-width: 1; rx: 5; }
    .edge-yes .edge-label-bg { fill: #dcfce7; stroke: #86efac; }
    .edge-no .edge-label-bg { fill: #fee2e2; stroke: #fca5a5; }
    .edge-label-text { fill: ${textPrimary}; font-size: 11px; font-weight: 600; text-anchor: middle; dominant-baseline: central; }
  </style>
  <defs>
    <marker id="arrowDefault" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1.5L10.5 6L1 10.5L3.2 6L1 1.5Z" fill="${edgeColor}"/></marker>
    <marker id="arrowSelected" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1.5L10.5 6L1 10.5L3.2 6L1 1.5Z" fill="${edgeColor}"/></marker>
    <marker id="arrowYes" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1.5L10.5 6L1 10.5L3.2 6L1 1.5Z" fill="#16a34a"/></marker>
    <marker id="arrowNo" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1.5L10.5 6L1 10.5L3.2 6L1 1.5Z" fill="#dc2626"/></marker>
  </defs>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>
  ${clone.innerHTML.replace(/var\(--node-fill\)/g, nodeFill).replace(/var\(--node-stroke\)/g, nodeStroke)}
</svg>`;
  }

  function downloadFile(filename, content, mime) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSvg() {
    const slug = (state.title || 'flujo').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadFile(`${slug}.svg`, buildStandaloneSvg(), 'image/svg+xml;charset=utf-8');
    showToast('SVG exportado');
  }

  function exportPng() {
    const svgStr = buildStandaloneSvg();
    const img = new Image();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        const slug = (state.title || 'flujo').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        downloadFile(`${slug}.png`, pngBlob, 'image/png');
        showToast('PNG 2x exportado');
      }, 'image/png');
    };
    img.src = url;
  }

  function exportJson() {
    const slug = (state.title || 'flujo').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadFile(`${slug}.flux.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('Archivo .flux.json guardado');
  }

  function generateMermaid() {
    const dir = state.mermaidDir || 'TD';
    const lines = [`flowchart ${dir}`];
    const idSafe = (id) => id.replace(/[^a-zA-Z0-9_]/g, '_');

    // Group by role if roles exist
    const byRole = new Map();
    for (const n of state.nodes) {
      const key = n.roleId || '_none';
      if (!byRole.has(key)) byRole.set(key, []);
      byRole.get(key).push(n);
    }

    for (const [roleId, nodes] of byRole.entries()) {
      const role = getRole(roleId);
      if (role) lines.push(`  subgraph ${idSafe(role.id)}["${role.name.replace(/"/g, "'")}"]`);
      for (const n of nodes) {
        const def = SHAPE_MAP[n.type] || SHAPE_MAP.process;
        const lbl = (n.label || '').replace(/"/g, "'");
        lines.push(`${role ? '    ' : '  '}${def.mermaid(idSafe(n.id), lbl)}`);
      }
      if (role) lines.push('  end');
    }

    for (const e of state.edges) {
      const from = idSafe(e.from);
      const to = idSafe(e.to);
      if (e.label && e.label.trim()) {
        lines.push(`  ${from} -->|${e.label.trim()}| ${to}`);
      } else {
        lines.push(`  ${from} --> ${to}`);
      }
    }
    return lines.join('\n');
  }

  function downloadMermaid(customText) {
    const code = typeof customText === 'string' && customText.trim() ? customText : generateMermaid();
    const slug = (state.title || 'flujo').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadFile(`${slug}.mmd`, code, 'text/plain;charset=utf-8');
    showToast('Archivo Mermaid (.mmd) descargado');
  }

  /* ========================================================================
     MERMAID PARSER (TEXT -> MODELER-FLUX DIAGRAM)
     ======================================================================== */
  const MERMAID_SAMPLE = `flowchart TD
  subgraph Solicitante
    A([Inicio Solicitud]) --> B[/Ingresar Requerimiento/]
  end
  subgraph Analista["Analista de Procesos"]
    B --> C[Validar Información]
    C --> D{¿Datos completos?}
    D -->|No| E[Solicitar Corrección]
    E --> B
  end
  subgraph Gerencia
    D -->|Sí| F{¿Aprobar Presupuesto?}
    F -->|No| G[Notificar Rechazo]
    F -->|Sí| H[[Ejecutar Compra]]
  end
  subgraph Sistema["Sistema ERP"]
    H --> I[(Registrar en BD)]
    I --> J([Fin del Proceso])
    G --> J
  end`;

  function stripQuotes(s) {
    const t = String(s || '').trim();
    if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
      return t.slice(1, -1);
    }
    return t;
  }

  function parseMermaidNodeToken(rawToken) {
    const token = rawToken.trim();
    if (!token) return null;

    // Extract node ID (alphanumeric, underscore, hyphen)
    const idMatch = token.match(/^([A-Za-z0-9_\-]+)(.*)$/);
    if (!idMatch) return null;
    const id = idMatch[1];
    const rest = idMatch[2].trim();

    if (!rest) {
      return { id, label: null, type: null };
    }

    const patterns = [
      { re: /^\(\(\((.+)\)\)\)$/, type: 'connector' },
      { re: /^\(\((.+)\)\)$/, type: 'connector' },
      { re: /^\(\[(.+)\]\)$/, type: 'terminal' },
      { re: /^\[\((.+)\)\]$/, type: 'database' },
      { re: /^\[\[(.+)\]\]$/, type: 'subprocess' },
      { re: /^\{\{(.+)\}\}$/, type: 'preparation' },
      { re: /^\[\/(.+)\\\]$/, type: 'manual_input' },
      { re: /^\[\\(.+)\/\]$/, type: 'manual_op' },
      { re: /^\[\/(.+)\/\]$/, type: 'io' },
      { re: /^\[\\(.+)\\\]$/, type: 'io' },
      { re: /^>(.+)\]$/, type: 'display' },
      { re: /^\{(.+)\}$/, type: 'decision' },
      { re: /^\((.+)\)$/, type: 'rounded' },
      { re: /^\[(.+)\]$/, type: 'process' }
    ];

    for (const p of patterns) {
      const m = rest.match(p.re);
      if (m) {
        let label = stripQuotes(m[1]);
        let type = p.type;

        // Round-trip hints for special shapes exported by Modeler-FLUX
        if (type === 'process') {
          if (label.startsWith('📄 ')) { type = 'document'; label = label.slice(3).trim(); }
          else if (label.startsWith('📚 ')) { type = 'multidoc'; label = label.slice(3).trim(); }
          else if (label.startsWith('📝 ')) { type = 'note'; label = label.slice(3).trim(); }
          else if (label.startsWith('⌨️ ')) { type = 'manual_input'; label = label.slice(3).trim(); }
          else if (label.startsWith('🛠 ')) { type = 'manual_op'; label = label.slice(2).trim(); }
          else if (label.startsWith('🔔 ')) { type = 'display'; label = label.slice(3).trim(); }
          else if (label.startsWith('↪ ')) { type = 'offpage'; label = label.slice(2).trim(); }
        } else if (type === 'terminal' && label.startsWith('⏱ ')) {
          type = 'delay';
          label = label.slice(2).trim();
        } else if (type === 'rounded') {
          const low = label.toLowerCase();
          type = (low.includes('inicio') || low.includes('fin') || low.includes('start') || low.includes('end'))
            ? 'terminal'
            : 'process';
        }

        return { id, label, type };
      }
    }

    return { id, label: id, type: 'process' };
  }

  function parseMermaid(code, { createLanes = true } = {}) {
    // Strip markdown code fences if the user pasted ```mermaid ... ```
    const cleaned = String(code || '')
      .replace(/```(?:mermaid)?/gi, '')
      .replace(/```/g, '')
      .replace(/\r\n/g, '\n');

    const rawLines = cleaned.split('\n');
    const statements = [];
    for (const line of rawLines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('%%')) continue;
      // Split by semicolons not inside quotes
      const parts = trimmed.split(';').map(s => s.trim()).filter(Boolean);
      statements.push(...parts);
    }

    let dir = 'TD';
    const rolesMap = new Map(); // roleId -> role
    const subgraphStack = [];
    const nodeMap = new Map(); // id -> node
    const edges = [];

    const ensureRole = (sgId, sgLabel) => {
      const key = sgId || sgLabel;
      if (!rolesMap.has(key)) {
        const idx = rolesMap.size;
        rolesMap.set(key, {
          id: `r_${key.replace(/[^a-zA-Z0-9_]/g, '_')}`,
          name: sgLabel || sgId,
          dept: '',
          color: ROLE_PALETTE[idx % ROLE_PALETTE.length]
        });
      }
      return rolesMap.get(key);
    };

    const upsertNode = (parsed, activeRoleId) => {
      if (!parsed || !parsed.id) return null;
      let existing = nodeMap.get(parsed.id);
      if (!existing) {
        const type = parsed.type || 'process';
        const def = SHAPE_MAP[type] || SHAPE_MAP.process;
        existing = {
          id: parsed.id,
          type: def.type,
          x: 0, y: 0,
          w: def.w, h: def.h,
          label: parsed.label || parsed.id,
          roleId: activeRoleId || null,
          fill: def.defaultFill || '',
          stroke: def.defaultStroke || '',
          desc: ''
        };
        nodeMap.set(parsed.id, existing);
      } else {
        if (parsed.type && existing.type === 'process' && parsed.type !== 'process') {
          const def = SHAPE_MAP[parsed.type] || SHAPE_MAP.process;
          existing.type = def.type;
          existing.w = def.w;
          existing.h = def.h;
          existing.fill = def.defaultFill || existing.fill;
          existing.stroke = def.defaultStroke || existing.stroke;
        }
        if (parsed.label) existing.label = parsed.label;
        if (activeRoleId && !existing.roleId) existing.roleId = activeRoleId;
      }
      return existing;
    };

    // Regex matching Mermaid arrows with optional labels:
    // -->|lbl|, -- lbl -->, -.->|lbl|, -. lbl .->, ==>|lbl|, == lbl ==>, -->, -.->, ==>, ---
    const arrowRe = /\s*(?:--+\s*([^->|]+?)\s*--+>|-\.+\s*([^->|]+?)\s*\.+->|==+\s*([^=>|]+?)\s*==+>|(?:-->|-\.->|==>|---|->)(?:\s*\|([^|]*)\|)?)\s*/g;

    for (const stmt of statements) {
      // Header directive
      const dirMatch = stmt.match(/^(?:flowchart|graph)\s+(TD|TB|BT|LR|RL)\b/i);
      if (dirMatch) {
        dir = dirMatch[1].toUpperCase();
        continue;
      }

      // Ignore styling / directive lines
      if (/^(?:style|classDef|class|click|linkStyle|direction|accTitle|accDescr)\b/i.test(stmt)) {
        continue;
      }

      // Subgraph start
      const sgMatch = stmt.match(/^subgraph\s+(.+)$/i);
      if (sgMatch) {
        const body = sgMatch[1].trim();
        let sgId = body;
        let sgLabel = body;
        const bracketMatch = body.match(/^([A-Za-z0-9_\-]+)\s*\[(.+)\]$/);
        if (bracketMatch) {
          sgId = bracketMatch[1];
          sgLabel = stripQuotes(bracketMatch[2]);
        } else {
          sgLabel = stripQuotes(body);
          sgId = sgLabel.replace(/[^a-zA-Z0-9_]/g, '_') || `sg_${rolesMap.size + 1}`;
        }
        const role = ensureRole(sgId, sgLabel);
        subgraphStack.push(role.id);
        continue;
      }

      // Subgraph end
      if (/^end$/i.test(stmt)) {
        subgraphStack.pop();
        continue;
      }

      const activeRoleId = subgraphStack.length ? subgraphStack[subgraphStack.length - 1] : null;

      // Check if statement contains arrows (including chained edges A --> B --> C)
      arrowRe.lastIndex = 0;
      const matches = [...stmt.matchAll(arrowRe)];
      if (matches.length > 0) {
        const tokens = [];
        const labels = [];
        let cursor = 0;
        for (const m of matches) {
          tokens.push(stmt.slice(cursor, m.index).trim());
          const edgeLabel = stripQuotes(m[1] || m[2] || m[3] || m[4] || '');
          labels.push(edgeLabel);
          cursor = m.index + m[0].length;
        }
        tokens.push(stmt.slice(cursor).trim());

        for (let i = 0; i < tokens.length - 1; i++) {
          // Support ampersand fan-out/fan-in: A & B --> C
          const leftParts = tokens[i].split('&').map(s => s.trim()).filter(Boolean);
          const rightParts = tokens[i + 1].split('&').map(s => s.trim()).filter(Boolean);
          const lbl = labels[i];

          for (const lp of leftParts) {
            const fromNode = upsertNode(parseMermaidNodeToken(lp), activeRoleId);
            if (!fromNode) continue;
            for (const rp of rightParts) {
              const toNode = upsertNode(parseMermaidNodeToken(rp), activeRoleId);
              if (!toNode || fromNode.id === toNode.id) continue;
              edges.push({
                id: uid('e'),
                from: fromNode.id,
                fromPort: 'bottom',
                to: toNode.id,
                toPort: 'top',
                label: lbl
              });
            }
          }
        }
      } else {
        // Standalone node declaration
        const parsed = parseMermaidNodeToken(stmt);
        if (parsed) upsertNode(parsed, activeRoleId);
      }
    }

    const nodes = [...nodeMap.values()];
    if (!nodes.length) {
      throw new Error('No se encontraron nodos válidos. Asegúrate de usar sintaxis Mermaid como: A[Inicio] --> B{Decisión}');
    }

    const roles = [...rolesMap.values()];
    if (!roles.length) {
      roles.push({ id: 'r_general', name: 'Responsable', dept: '', color: '#2563eb' });
    }

    // Topological layering for clean layout
    const inDeg = new Map(nodes.map(n => [n.id, 0]));
    const adj = new Map(nodes.map(n => [n.id, []]));
    for (const e of edges) {
      if (adj.has(e.from) && inDeg.has(e.to)) {
        adj.get(e.from).push(e.to);
        inDeg.set(e.to, inDeg.get(e.to) + 1);
      }
    }

    const level = new Map();
    const queue = nodes.filter(n => inDeg.get(n.id) === 0).map(n => n.id);
    if (!queue.length) queue.push(nodes[0].id);
    queue.forEach(id => level.set(id, 0));

    while (queue.length) {
      const cur = queue.shift();
      const l = level.get(cur);
      for (const nxt of (adj.get(cur) || [])) {
        if (!level.has(nxt)) {
          level.set(nxt, l + 1);
          queue.push(nxt);
        }
      }
    }
    for (const n of nodes) {
      if (!level.has(n.id)) level.set(n.id, 0);
    }

    const lanes = [];
    const hasSubgraphs = rolesMap.size > 0;

    if (createLanes && hasSubgraphs) {
      // Horizontal Swimlanes per subgraph role; nodes flow left-to-right by topological level
      const laneH = 175;
      const startX = 60;
      const startY = 60;
      const maxLevel = Math.max(0, ...level.values());
      const colW = 235;
      const laneW = Math.max(760, 140 + (maxLevel + 1) * colW);

      roles.forEach((role, rIdx) => {
        lanes.push({
          id: uid('lane'),
          roleId: role.id,
          x: startX,
          y: startY + rIdx * laneH,
          w: laneW,
          h: laneH
        });
      });

      // Track vertical offset if multiple nodes share the same (role, level) cell
      const cellCount = new Map();
      for (const n of nodes) {
        const lane = lanes.find(l => l.roleId === n.roleId) || lanes[0];
        const col = level.get(n.id) || 0;
        const cellKey = `${lane.id}_${col}`;
        const occ = cellCount.get(cellKey) || 0;
        cellCount.set(cellKey, occ + 1);

        n.x = snap(lane.x + 75 + col * colW + occ * 36);
        n.y = snap(lane.y + (lane.h - n.h) / 2 + (occ % 2 === 0 ? 0 : 28));
      }

      // Smart port selection for swimlane layout
      for (const e of edges) {
        const a = nodeMap.get(e.from);
        const b = nodeMap.get(e.to);
        if (!a || !b) continue;
        const dx = (b.x + b.w / 2) - (a.x + a.w / 2);
        const dy = (b.y + b.h / 2) - (a.y + a.h / 2);
        if (Math.abs(dx) >= Math.abs(dy)) {
          e.fromPort = dx >= 0 ? 'right' : 'left';
          e.toPort = dx >= 0 ? 'left' : 'right';
        } else {
          e.fromPort = dy >= 0 ? 'bottom' : 'top';
          e.toPort = dy >= 0 ? 'top' : 'bottom';
        }
      }
    } else {
      // Standard TD or LR layered layout
      const isHoriz = dir === 'LR' || dir === 'RL';
      const layers = new Map();
      for (const n of nodes) {
        const l = level.get(n.id);
        if (!layers.has(l)) layers.set(l, []);
        layers.get(l).push(n);
      }

      const gapX = 235;
      const gapY = 145;
      for (const [l, layerNodes] of layers.entries()) {
        layerNodes.forEach((n, i) => {
          if (isHoriz) {
            const totalH = (layerNodes.length - 1) * gapY;
            n.x = snap(90 + l * gapX);
            n.y = snap(340 - totalH / 2 + i * gapY - n.h / 2);
          } else {
            const totalW = (layerNodes.length - 1) * gapX;
            n.x = snap(480 - totalW / 2 + i * gapX - n.w / 2);
            n.y = snap(70 + l * gapY);
          }
        });
      }

      for (const e of edges) {
        const a = nodeMap.get(e.from);
        const b = nodeMap.get(e.to);
        if (!a || !b) continue;
        if (isHoriz) {
          e.fromPort = b.x >= a.x ? 'right' : 'left';
          e.toPort = b.x >= a.x ? 'left' : 'right';
        } else {
          if (b.y < a.y) {
            e.fromPort = 'right';
            e.toPort = 'right';
          } else {
            e.fromPort = 'bottom';
            e.toPort = 'top';
          }
        }
      }
    }

    return {
      title: 'Flujo desde Mermaid',
      mermaidDir: dir,
      edgeStyle: 'orthogonal',
      showRoleBadges: hasSubgraphs,
      roles,
      lanes,
      nodes,
      edges
    };
  }

  /* ========================================================================
     MODALS, THEME & KEYBOARD SHORTCUTS
     ======================================================================== */
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    els.themeIconSun.style.display = theme === 'dark' ? 'block' : 'none';
    els.themeIconMoon.style.display = theme === 'dark' ? 'none' : 'block';
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  }

  function renderTemplatesModal() {
    els.templatesGrid.innerHTML = '';
    for (const tpl of TEMPLATES) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'template-card';
      card.innerHTML = `
        <h4>${tpl.name}</h4>
        <p>${tpl.desc}</p>
        <div class="template-badges">${tpl.badges.map(b => `<span class="template-badge">${b}</span>`).join('')}</div>
      `;
      card.addEventListener('click', () => {
        stopSimulation();
        state = tpl.build();
        clearSelection();
        ui.highlightRoleId = null;
        els.roleFilterBanner.hidden = true;
        commitHistory();
        syncAllUI();
        zoomFit();
        els.modalTemplates.hidden = true;
        showToast(`Plantilla "${tpl.name}" cargada`);
      });
      els.templatesGrid.appendChild(card);
    }
  }

  function bindUIEvents() {
    // Title
    els.titleInput.addEventListener('input', (e) => {
      state.title = e.target.value;
      persistState();
    });

    // Tools
    els.toolSelect.addEventListener('click', () => setTool('select'));
    els.toolPan.addEventListener('click', () => setTool('pan'));
    els.toolConnect.addEventListener('click', () => setTool('connect'));
    els.btnUndo.addEventListener('click', undo);
    els.btnRedo.addEventListener('click', redo);

    els.edgeStyleSelect.addEventListener('change', (e) => {
      state.edgeStyle = e.target.value;
      commitHistory();
      renderEdges();
    });

    els.btnAutoLayout.addEventListener('click', autoLayout);
    els.btnToggleRoles.addEventListener('click', () => {
      state.showRoleBadges = !state.showRoleBadges;
      els.btnToggleRoles.classList.toggle('active', state.showRoleBadges);
      commitHistory();
      renderNodes();
    });

    // Simulation
    els.btnSimulate.addEventListener('click', () => {
      if (ui.sim.active) stopSimulation();
      else startSimulation();
    });
    els.btnStopSim.addEventListener('click', stopSimulation);
    els.btnSimRestart.addEventListener('click', startSimulation);
    els.btnSimBack.addEventListener('click', () => {
      if (ui.sim.history.length > 1) {
        ui.sim.history.pop();
        ui.sim.currentNodeId = ui.sim.history[ui.sim.history.length - 1];
        updateSimUI();
      }
    });

    // Sidebar Tabs
    document.querySelectorAll('.sidebar-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.sidebar-tab').forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        const target = tab.dataset.tab;
        $('tabShapes').classList.toggle('active', target === 'shapes');
        $('tabRoles').classList.toggle('active', target === 'roles');
      });
    });

    els.shapeSearch.addEventListener('input', (e) => renderPalette(e.target.value));
    els.btnAddRole.addEventListener('click', () => openRoleModal());
    els.btnAddLane.addEventListener('click', addSwimlane);
    els.btnClearRoleFilter.addEventListener('click', () => {
      ui.highlightRoleId = null;
      els.roleFilterBanner.hidden = true;
      renderAll();
      renderRolesPanel();
    });

    // Role Form
    els.roleForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = els.roleEditId.value;
      const name = els.roleNameInput.value.trim();
      const dept = els.roleDeptInput.value.trim();
      const color = els.roleColorInput.value;
      if (!name) return;

      if (id) {
        const existing = getRole(id);
        if (existing) {
          existing.name = name;
          existing.dept = dept;
          existing.color = color;
        }
      } else {
        state.roles.push({ id: uid('r'), name, dept, color });
      }
      els.modalRole.hidden = true;
      commitHistory();
      renderAll();
      renderRolesPanel();
      renderInspector();
      showToast(id ? 'Rol actualizado' : 'Rol creado');
    });

    // Multi-select bar
    els.multiSelectBar.querySelectorAll('[data-align]').forEach(btn => {
      btn.addEventListener('click', () => alignSelected(btn.dataset.align));
    });
    els.btnDuplicateSel.addEventListener('click', duplicateSelected);
    els.btnDeleteSel.addEventListener('click', deleteSelected);

    // Zoom controls
    els.btnZoomIn.addEventListener('click', () => zoomAt(1.18));
    els.btnZoomOut.addEventListener('click', () => zoomAt(0.84));
    els.btnZoomFit.addEventListener('click', zoomFit);
    els.btnToggleMinimap.addEventListener('click', () => {
      ui.showMinimap = !ui.showMinimap;
      els.minimapWrap.classList.toggle('hidden', !ui.showMinimap);
      els.btnToggleMinimap.classList.toggle('active', ui.showMinimap);
      if (ui.showMinimap) renderMinimap();
    });

    // Modals
    els.btnMermaidModal.addEventListener('click', () => {
      els.mermaidError.hidden = true;
      if (!els.mermaidInput.value.trim()) {
        els.mermaidInput.value = generateMermaid();
      }
      els.modalMermaid.hidden = false;
      setTimeout(() => els.mermaidInput.focus(), 30);
    });
    els.btnLoadMermaidSample.addEventListener('click', () => {
      els.mermaidInput.value = MERMAID_SAMPLE;
      els.mermaidError.hidden = true;
    });
    els.btnLoadCurrentMermaid.addEventListener('click', () => {
      els.mermaidInput.value = generateMermaid();
      els.mermaidError.hidden = true;
      showToast('Código Mermaid del diagrama actual cargado');
    });
    els.importMmdFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        els.mermaidInput.value = String(reader.result || '');
        els.mermaidError.hidden = true;
        showToast(`Archivo "${file.name}" cargado`);
      };
      reader.readAsText(file);
      e.target.value = '';
    });
    els.btnQuickDownloadMmd.addEventListener('click', () => {
      downloadMermaid(els.mermaidInput.value);
    });
    els.btnGenerateFromMermaid.addEventListener('click', () => {
      try {
        const nextState = parseMermaid(els.mermaidInput.value, {
          createLanes: els.mermaidCreateLanes.checked
        });
        stopSimulation();
        state = nextState;
        clearSelection();
        ui.highlightRoleId = null;
        els.roleFilterBanner.hidden = true;
        commitHistory();
        syncAllUI();
        zoomFit();
        els.modalMermaid.hidden = true;
        showToast(`Diagrama creado: ${state.nodes.length} nodos y ${state.edges.length} conexiones`);
      } catch (err) {
        els.mermaidError.textContent = err.message || 'No se pudo interpretar el texto Mermaid.';
        els.mermaidError.hidden = false;
      }
    });

    els.btnTemplates.addEventListener('click', () => {
      renderTemplatesModal();
      els.modalTemplates.hidden = false;
    });
    els.btnExport.addEventListener('click', () => {
      els.mermaidPreviewBox.hidden = true;
      els.modalExport.hidden = false;
    });
    els.btnHelp.addEventListener('click', () => { els.modalHelp.hidden = false; });

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.closest('.modal-backdrop').hidden = true;
      });
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    // Export actions
    els.expPng.addEventListener('click', exportPng);
    els.expSvg.addEventListener('click', exportSvg);
    els.expJson.addEventListener('click', exportJson);
    els.expMermaid.addEventListener('click', () => {
      els.mermaidCode.textContent = generateMermaid();
      els.mermaidPreviewBox.hidden = false;
    });
    els.btnCopyMermaid.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(els.mermaidCode.textContent);
        showToast('Código Mermaid copiado');
      } catch {
        showToast('Selecciona y copia el código manualmente');
      }
    });
    els.btnDownloadMermaid.addEventListener('click', () => downloadMermaid());

    els.importJsonInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
            throw new Error('Formato inválido');
          }
          stopSimulation();
          state = {
            title: parsed.title || 'Flujo Importado',
            edgeStyle: parsed.edgeStyle || 'orthogonal',
            showRoleBadges: parsed.showRoleBadges !== false,
            roles: Array.isArray(parsed.roles) ? parsed.roles : [],
            lanes: Array.isArray(parsed.lanes) ? parsed.lanes : [],
            nodes: parsed.nodes,
            edges: parsed.edges
          };
          clearSelection();
          commitHistory();
          syncAllUI();
          zoomFit();
          els.modalExport.hidden = true;
          showToast('Diagrama importado correctamente');
        } catch {
          showToast('Error: archivo JSON no válido para Modeler-FLUX');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    els.btnNewBlank.addEventListener('click', () => {
      stopSimulation();
      state = TEMPLATES.find(t => t.id === 'blank').build();
      clearSelection();
      commitHistory();
      syncAllUI();
      zoomFit();
      els.modalExport.hidden = true;
      showToast('Lienzo reiniciado');
    });

    // Theme
    els.btnTheme.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      setTheme(current === 'dark' ? 'light' : 'dark');
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.code === 'Space' && !isEditing) {
        ui.spacePressed = true;
        els.canvasContainer.classList.add('mode-pan');
        return;
      }

      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach(m => { m.hidden = true; });
        if (ui.sim.active) stopSimulation();
        clearSelection();
        renderAll();
        renderInspector();
        return;
      }

      if (isEditing) return;

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (mod && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
      if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); return; }
      if (mod && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        ui.selectedNodes = new Set(state.nodes.map(n => n.id));
        renderAll();
        renderInspector();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); return; }
      if (e.key === 'Enter' || e.key === 'F2') {
        if (ui.selectedNodes.size === 1) {
          e.preventDefault();
          editNodeInline(state.nodes.find(n => n.id === [...ui.selectedNodes][0]));
          return;
        }
        if (ui.selectedEdge) {
          e.preventDefault();
          editEdgeInline(state.edges.find(ed => ed.id === ui.selectedEdge));
          return;
        }
      }
      if (e.key.toLowerCase() === 'v') setTool('select');
      if (e.key.toLowerCase() === 'h') setTool('pan');
      if (e.key.toLowerCase() === 'c') setTool('connect');
      if (e.key.toLowerCase() === 'f') zoomFit();
      if (e.key === '+' || e.key === '=') zoomAt(1.15);
      if (e.key === '-') zoomAt(0.86);
      if (e.key === '?') els.modalHelp.hidden = false;
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        ui.spacePressed = false;
        if (ui.tool !== 'pan') els.canvasContainer.classList.remove('mode-pan');
      }
    });
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  function init() {
    const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })();
    setTheme(savedTheme === 'dark' ? 'dark' : 'light');

    loadInitialState();
    renderPalette();
    bindCanvasEvents();
    bindUIEvents();
    commitHistory();
    syncAllUI();
    requestAnimationFrame(() => zoomFit());
  }

  init();
})();
