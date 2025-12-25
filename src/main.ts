import './style.css'
import {Scene3D} from './scene3d'

// origin in the top closest corner of geometry object
function sides3(width: number, height: number, depth: number, overlapFactor: number): {
    sideY: number;
    sideX: number
} {
    const sideY = overlapFactor * 2 * height + depth
    const sideX = 2 * height + (width * 9) / 4
    return {sideY: sideY, sideX: sideX}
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

        <details class="panel panel-advanced">
          <summary class="advanced-toggle">Advanced settings</summary>
          <div class="advanced-content">
            <section class="advanced-section">
              <h3>Hanging overlap</h3>
              <div class="field-checkbox">
                <input type="checkbox" id="auto-overlap" checked />
                <label for="auto-overlap">Calculate automatically</label>
              </div>
              <div class="field-slider">
                <label for="overlap-slider">Manual overlap factor</label>
                <div class="slider-row">
                  <input type="range" id="overlap-slider" min="0.5" max="1" step="0.01" value="0.75" disabled />
                  <span id="overlap-value" class="slider-label">—</span>
                </div>
              </div>
            </section>

            <section class="advanced-section">
              <h3>Ribbon</h3>
              <p class="placeholder-text">Settings coming soon...</p>
            </section>
          </div>
        </details>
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

    const autoOverlapCheckbox = root.querySelector<HTMLInputElement>('#auto-overlap')!
    const overlapSlider = root.querySelector<HTMLInputElement>('#overlap-slider')!
    const overlapValueLabel = root.querySelector<HTMLSpanElement>('#overlap-value')!

    // Initialize 3D scene
    const scene3d = new Scene3D(sceneContainer)

    // Slider tooltip
    const sliderTooltip = document.createElement('div')
    sliderTooltip.className = 'slider-tooltip'
    document.body.appendChild(sliderTooltip)

    const updateSliderTooltip = (e: MouseEvent) => {
        const value = parseFloat(overlapSlider.value)
        sliderTooltip.textContent = value.toFixed(2)
        sliderTooltip.style.left = `${e.clientX}px`
        sliderTooltip.style.top = `${e.clientY - 40}px`
        sliderTooltip.style.display = 'block'
    }

    const hideSliderTooltip = () => {
        sliderTooltip.style.display = 'none'
    }

    overlapSlider.addEventListener('mousedown', (e) => {
        if (!overlapSlider.disabled) {
            updateSliderTooltip(e)
        }
    })

    overlapSlider.addEventListener('mousemove', (e) => {
        if (!overlapSlider.disabled && e.buttons === 1) {
            updateSliderTooltip(e)
        }
    })

    overlapSlider.addEventListener('mouseup', hideSliderTooltip)
    overlapSlider.addEventListener('mouseleave', hideSliderTooltip)

    // Advanced settings: overlap control
    autoOverlapCheckbox.addEventListener('change', () => {
        overlapSlider.disabled = autoOverlapCheckbox.checked
        update()
    })

    overlapSlider.addEventListener('input', () => {
        update()
    })

    const update = () => {
        const width = parseNumber(inputX.value)
        const height = parseNumber(inputY.value)
        const depth = parseNumber(inputZ.value)

        if (width == null || height == null || depth == null) {
            results.classList.add('results--empty')
            results.textContent = 'Enter valid positive dimensions above...'
            overlapValueLabel.textContent = '—'
            return
        }

        // Compute overlap factor
        let overlapFactor: number
        if (autoOverlapCheckbox.checked) {
            // Auto: use default 0.75
            overlapFactor = 0.75
        } else {
            overlapFactor = parseFloat(overlapSlider.value)
        }

        // Compute hanging overlap in cm (example: factor * average dimension)
        const hangCm = (overlapFactor * 2 - 1) * height
        overlapValueLabel.textContent = `${formatNumber(hangCm)} cm`

        const {sideY, sideX} = sides3(width, height, depth, overlapFactor)
        const ribbonLength = ribbon(width, height, depth)

        results.classList.remove('results--empty')
        results.innerHTML = `
      <div class="result-row"><span class="result-label">Wrap paper size</span>
        <span class="result-value">${formatNumber(sideX)} cm × ${formatNumber(sideY)} cm</span>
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
            sideShort: sideY,
            sideLong: sideX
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
