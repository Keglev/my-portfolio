/**
 * @file index.test.js
 * @module src/__tests__/index
 * @testing index.jsx
 * @description Contract tests for the browser entry point: it hydrates the
 * pre-rendered #root when the page carries markup (production build) and
 * renders from scratch when #root is empty (dev server), in both cases with
 * the shared Root tree.
 *
 * Note: index.jsx runs at import, so each test resets the module registry,
 * prepares #root and imports it again. Calls are recorded in a plain array
 * read back through the mocked module's own `__calls` export, which ties the
 * assertions to the instance index.jsx used.
 */
vi.mock('../Root', () => ({ default: function Root() { return null; } }));

vi.mock('react-dom/client', () => {
  const calls = [];
  const createRoot = (container) => ({
    render(element) { calls.push({ kind: 'render', container, element }); },
  });
  const hydrateRoot = (container, element) => { calls.push({ kind: 'hydrate', container, element }); };
  return { default: { createRoot, hydrateRoot }, createRoot, hydrateRoot, __calls: calls };
});

async function loadEntry(rootHtml) {
  vi.resetModules();
  // The mocked module keeps its array across resets; empty it first.
  const { __calls } = await import('react-dom/client');
  __calls.length = 0;
  document.body.innerHTML = `<div id="root">${rootHtml}</div>`;
  await import('../index.jsx');
  const { default: Root } = await import('../Root');
  return { calls: __calls, Root };
}

describe('index', () => {
  it('should hydrate the Root tree into #root when the page was pre-rendered', async () => {
    const { calls, Root } = await loadEntry('<main>pre-rendered</main>');

    expect(calls).toHaveLength(1);
    expect(calls[0].kind).toBe('hydrate');
    expect(calls[0].container).toBe(document.getElementById('root'));
    expect(calls[0].element.type).toBe(Root);
  });

  it('should render the Root tree into #root when the page was not pre-rendered', async () => {
    const { calls, Root } = await loadEntry('');

    expect(calls).toHaveLength(1);
    expect(calls[0].kind).toBe('render');
    expect(calls[0].container).toBe(document.getElementById('root'));
    expect(calls[0].element.type).toBe(Root);
  });
});
