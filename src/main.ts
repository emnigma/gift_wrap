import './style.css'

type BoxInput = {
  a: number // length
  b: number // width
  c: number // height
}

function sides3(a: number, b: number, c: number): { sideShort: number; sideLong: number } {
  const sideShort = 1.5 * a + c
  const sideLong = 2 * a + (b * 9) / 4
  return { sideShort, sideLong }
}

function ribbon(a: number, b: number, c: number): number {
  const pack = 6 * a + 4 * b + 2 * c
  return pack + pack / 2
}

function parseNumber(value: string): number | null {
  const n = Number(value.replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}

function formatNumber(value: number): string {
  return value.toFixed(1)
}

function setupApp(root: HTMLDivElement) {
  root.innerHTML = `
    <main class="page">
      <section class="panel panel-form">
        <h1 class="title">Gift wrap calculator</h1>
        <p class="subtitle">Using custom wrap & ribbon formulas.</p>
        <form class="form" id="wrap-form">
          <div class="field">
            <label for="input-a">Length a (cm)</label>
            <input id="input-a" type="number" min="0" step="0.1" required />
          </div>
          <div class="field">
            <label for="input-b">Width b (cm)</label>
            <input id="input-b" type="number" min="0" step="0.1" required />
          </div>
          <div class="field">
            <label for="input-c">Height c (cm)</label>
            <input id="input-c" type="number" min="0" step="0.1" required />
          </div>
        </form>

        <section class="panel panel-results">
          <h2>You will need</h2>
          <div id="results" class="results results--empty">
            Enter dimensions above...
          </div>
        </section>
      </section>

      <section class="panel panel-3d">
        <h2>3D preview (coming later)</h2>
        <div class="preview-placeholder">
          <!-- Future: mount Three.js / WebGL scene here -->
          <span>3D gift box with wrap lines will appear here.</span>
        </div>
      </section>
    </main>
  `

  const inputA = root.querySelector<HTMLInputElement>('#input-a')!
  const inputB = root.querySelector<HTMLInputElement>('#input-b')!
  const inputC = root.querySelector<HTMLInputElement>('#input-c')!
  const results = root.querySelector<HTMLDivElement>('#results')!

  const update = () => {
    const a = parseNumber(inputA.value)
    const b = parseNumber(inputB.value)
    const c = parseNumber(inputC.value)

    if (a == null || b == null || c == null) {
      results.classList.add('results--empty')
      results.textContent = 'Enter valid positive dimensions above...'
      return
    }

    const { sideShort, sideLong } = sides3(a, b, c)
    const ribbonLength = ribbon(a, b, c)

    results.classList.remove('results--empty')
    results.innerHTML = `
      <div class="result-row"><span class="result-label">Wrap paper size</span>
        <span class="result-value">${formatNumber(sideShort)} cm × ${formatNumber(sideLong)} cm</span>
      </div>
      <div class="result-row"><span class="result-label">Ribbon length</span>
        <span class="result-value">${formatNumber(ribbonLength)} cm</span>
      </div>
    `
  }

  for (const el of [inputA, inputB, inputC]) {
    el.addEventListener('input', update)
  }
}

const appRoot = document.querySelector<HTMLDivElement>('#app')
if (appRoot) {
  setupApp(appRoot)
}
