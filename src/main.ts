import './style.css'

type BoxInput = {
  a: number // length
  b: number // width
  c: number // height
}

function sides3(x: number, y: number, z: number): { sideShort: number; sideLong: number } {
  const sideShort = 1.5 * x + z
  const sideLong = 2 * x + (y * 9) / 4
  return { sideShort, sideLong }
}

function ribbon(x: number, y: number, z: number): number {
  const pack = 6 * x + 4 * y + 2 * z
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
            <label for="input-x">Height x (cm)</label>
            <input id="input-x" type="number" min="0" step="0.1" required />
          </div>
          <div class="field">
            <label for="input-y">Width y (cm)</label>
            <input id="input-y" type="number" min="0" step="0.1" required />
          </div>
          <div class="field">
            <label for="input-z">Length z (cm)</label>
            <input id="input-z" type="number" min="0" step="0.1" required />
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

  const inputX = root.querySelector<HTMLInputElement>('#input-x')!
  const inputY = root.querySelector<HTMLInputElement>('#input-y')!
  const inputZ = root.querySelector<HTMLInputElement>('#input-z')!
  const results = root.querySelector<HTMLDivElement>('#results')!

  const update = () => {
    const x = parseNumber(inputX.value)
    const y = parseNumber(inputY.value)
    const z = parseNumber(inputZ.value)

    if (x == null || y == null || z == null) {
      results.classList.add('results--empty')
      results.textContent = 'Enter valid positive dimensions above...'
      return
    }

    const { sideShort, sideLong } = sides3(x, y, z)
    const ribbonLength = ribbon(x, y, z)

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

  for (const el of [inputX, inputY, inputZ]) {
    el.addEventListener('input', update)
  }
}

const appRoot = document.querySelector<HTMLDivElement>('#app')
if (appRoot) {
  setupApp(appRoot)
}
