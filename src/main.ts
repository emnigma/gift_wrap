import './style.css'
import {Scene3D} from './scene3d'

function sides3(width: number, height: number, depth: number): { sideShort: number; sideLong: number } {
    const sideShort = 1.5 * height + depth
    const sideLong = 2 * height + (width * 9) / 4
    return {sideShort, sideLong}
}

function ribbon(width: number, height: number, depth: number): number {
    const pack = 6 * height + 4 * width + 2 * depth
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
            <label for="input-x">Width (cm)</label>
            <input id="input-x" type="number" min="0" step="0.1" required />
          </div>
          <div class="field">
            <label for="input-y">Height (cm)</label>
            <input id="input-y" type="number" min="0" step="0.1" required />
          </div>
          <div class="field">
            <label for="input-z">Depth (cm)</label>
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
        <h2>3D preview</h2>
        <div id="scene-container" class="scene-container"></div>
      </section>
    </main>
  `

    const inputX = root.querySelector<HTMLInputElement>('#input-x')!
    const inputY = root.querySelector<HTMLInputElement>('#input-y')!
    const inputZ = root.querySelector<HTMLInputElement>('#input-z')!
    const results = root.querySelector<HTMLDivElement>('#results')!
    const sceneContainer = root.querySelector<HTMLDivElement>('#scene-container')!

    // Initialize 3D scene
    const scene3d = new Scene3D(sceneContainer)

    const update = () => {
        const width = parseNumber(inputX.value)
        const height = parseNumber(inputY.value)
        const depth = parseNumber(inputZ.value)

        if (width == null || height == null || depth == null) {
            results.classList.add('results--empty')
            results.textContent = 'Enter valid positive dimensions above...'
            return
        }

        const {sideShort, sideLong} = sides3(width, height, depth)
        const ribbonLength = ribbon(width, height, depth)

        results.classList.remove('results--empty')
        results.innerHTML = `
      <div class="result-row"><span class="result-label">Wrap paper size</span>
        <span class="result-value">${formatNumber(sideShort)} cm × ${formatNumber(sideLong)} cm</span>
      </div>
      <div class="result-row"><span class="result-label">Ribbon length</span>
        <span class="result-value">${formatNumber(ribbonLength)} cm</span>
      </div>
    `

        // Update 3D box
        scene3d.updateBox({
            width,
            height,
            depth,
            sideShort,
            sideLong
        })
    }

    for (const el of [inputX, inputY, inputZ]) {
        el.addEventListener('input', update)
    }
}

const appRoot = document.querySelector<HTMLDivElement>('#app')
if (appRoot) {
    setupApp(appRoot)
}
