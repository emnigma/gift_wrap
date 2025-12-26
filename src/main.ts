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

function ribbon(width: number, height: number, depth: number, bowMargin: number): number {
    const pack = 6 * height + 4 * width + 2 * depth
    return pack + bowMargin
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
          <button type="button" id="optimize-btn" class="optimize-btn">Optimize placement</button>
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
              <div class="field-checkbox">
                <input type="checkbox" id="auto-margin" checked />
                <label for="auto-margin">Calculate automatically</label>
              </div>
              <div class="field">
                <label for="input-ribbon-margin">Free ribbon margin (cm)</label>
                <input id="input-ribbon-margin" type="number" min="0" step="1" required />
              </div>
            </section>
          </div>
        </details>
      </section>

      <section class="panel panel-3d">
        <h3>3D preview</h3>
        <div id="scene-container" class="scene-container" style="margin-bottom:0.5cm;"></div>
        <h3>2D layout (top view)</h3>
        <div id="layout-2d" class="layout-2d"></div>
      </section>
    </main>
  `

    const inputX = root.querySelector<HTMLInputElement>('#input-x')!
    const inputY = root.querySelector<HTMLInputElement>('#input-y')!
    const inputZ = root.querySelector<HTMLInputElement>('#input-z')!
    const results = root.querySelector<HTMLDivElement>('#results')!
    const sceneContainer = root.querySelector<HTMLDivElement>('#scene-container')!
    const layout2dContainer = root.querySelector<HTMLDivElement>('#layout-2d')!
    const panel3d = root.querySelector<HTMLElement>('.panel-3d')!

    const autoOverlapCheckbox = root.querySelector<HTMLInputElement>('#auto-overlap')!
    const overlapSlider = root.querySelector<HTMLInputElement>('#overlap-slider')!
    const overlapValueLabel = root.querySelector<HTMLSpanElement>('#overlap-value')!

    const autoMarginCheckbox = root.querySelector<HTMLInputElement>('#auto-margin')!
    const bowMarginField = root.querySelector<HTMLInputElement>('#input-ribbon-margin')!
    const optimizeBtn = root.querySelector<HTMLButtonElement>('#optimize-btn')!

    // Initialize 3D scene
    const scene3d = new Scene3D(sceneContainer)

    // Initial state for ribbon margin
    bowMarginField.disabled = autoMarginCheckbox.checked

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

    // Advanced settings: ribbon margin control
    autoMarginCheckbox.addEventListener('change', () => {
        bowMarginField.disabled = autoMarginCheckbox.checked
        update()
    })

    bowMarginField.addEventListener('input', () => {
        update()
    })

    const render2DLayout = (
        container: HTMLDivElement,
        width: number,
        depth: number,
        sideX: number,
        sideY: number
    ) => {
        container.innerHTML = ''

        if (!width || !depth || !sideX || !sideY) {
            return
        }

        const svgNS = 'http://www.w3.org/2000/svg'

        const viewW = 320
        const viewH = 220

        const sheetAspect = sideX / sideY
        let sheetDrawW: number
        let sheetDrawH: number

        if (sheetAspect > viewW / viewH) {
            sheetDrawW = viewW * 0.9
            sheetDrawH = sheetDrawW / sheetAspect
        } else {
            sheetDrawH = viewH * 0.9
            sheetDrawW = sheetDrawH * sheetAspect
        }

        const scale = sheetDrawW / sideX

        const boxDrawW = width * scale
        const boxDrawH = depth * scale

        const offsetX = (viewW - sheetDrawW) / 2
        const offsetY = (viewH - sheetDrawH) / 2

        const sheetX = offsetX
        const sheetY = offsetY

        // center box on sheet for now
        const boxX = sheetX + (sheetDrawW - boxDrawW) / 2
        const boxY = sheetY + (sheetDrawH - boxDrawH) / 2

        const svg = document.createElementNS(svgNS, 'svg')
        svg.setAttribute('width', '100%')
        svg.setAttribute('viewBox', `0 0 ${viewW} ${viewH}`)

        const sheetRect = document.createElementNS(svgNS, 'rect')
        sheetRect.setAttribute('x', sheetX.toString())
        sheetRect.setAttribute('y', sheetY.toString())
        sheetRect.setAttribute('width', sheetDrawW.toString())
        sheetRect.setAttribute('height', sheetDrawH.toString())
        sheetRect.setAttribute('fill', '#f9fafb')
        sheetRect.setAttribute('stroke', '#d1d5db')

        const boxRect = document.createElementNS(svgNS, 'rect')
        boxRect.setAttribute('x', boxX.toString())
        boxRect.setAttribute('y', boxY.toString())
        boxRect.setAttribute('width', boxDrawW.toString())
        boxRect.setAttribute('height', boxDrawH.toString())
        boxRect.setAttribute('fill', '#dbeafe')
        boxRect.setAttribute('stroke', '#3b82f6')

        svg.appendChild(sheetRect)
        svg.appendChild(boxRect)

        const leftMargin = (boxX - sheetX) / scale
        const rightMargin = (sheetX + sheetDrawW - (boxX + boxDrawW)) / scale
        const topMargin = (boxY - sheetY) / scale
        const bottomMargin = (sheetY + sheetDrawH - (boxY + boxDrawH)) / scale

        const addLabel = (value: number, x: number, y: number) => {
            const t = document.createElementNS(svgNS, 'text')
            t.textContent = `${formatNumber(value)} cm`
            t.setAttribute('x', x.toString())
            t.setAttribute('y', y.toString())
            t.setAttribute('fill', '#374151')
            t.setAttribute('font-size', '10')
            t.setAttribute('text-anchor', 'middle')
            svg.appendChild(t)
        }

        addLabel(leftMargin, sheetX + (boxX - sheetX) / 2, boxY + boxDrawH / 2)
        addLabel(rightMargin, sheetX + sheetDrawW - (sheetX + sheetDrawW - (boxX + boxDrawW)) / 2, boxY + boxDrawH / 2)
        addLabel(topMargin, boxX + boxDrawW / 2, sheetY + (boxY - sheetY) / 2)
        addLabel(bottomMargin, boxX + boxDrawW / 2, sheetY + sheetDrawH - (sheetY + sheetDrawH - (boxY + boxDrawH)) / 2)

        container.appendChild(svg)
    }

    const update = () => {
        const width = parseNumber(inputX.value)
        const height = parseNumber(inputY.value)
        const depth = parseNumber(inputZ.value)

        if (width == null || height == null || depth == null) {
            results.classList.add('results--empty')
            results.textContent = 'Enter valid positive dimensions above...'
            overlapValueLabel.textContent = '—'
            layout2dContainer.innerHTML = ''
            panel3d.classList.add('panel-3d--hidden')
            return
        }

        // show 3D/2D preview when all inputs are valid
        panel3d.classList.remove('panel-3d--hidden')

        // Compute overlap factor
        let overlapFactor: number
        if (autoOverlapCheckbox.checked) {
            // Auto: use default 0.75
            overlapFactor = 0.75
        } else {
            overlapFactor = parseFloat(overlapSlider.value)
        }

        // Compute bow margin
        let bowMargin: number
        if (autoMarginCheckbox.checked) {
            // Auto: use default 1/3 of dimension sum
            bowMargin = (width + height + depth) / 3 * 2
            bowMarginField.value = formatNumber(bowMargin)
        } else {
            const parsed = parseNumber(bowMarginField.value)
            bowMargin = parsed ?? 0
        }

        // Compute hanging overlap in cm (example: factor * average dimension)
        const hangCm = (overlapFactor - 0.5) * height
        overlapValueLabel.textContent = `${formatNumber(hangCm)} cm`

        const {sideY, sideX} = sides3(width, height, depth, overlapFactor)
        const ribbonLength = ribbon(width, height, depth, bowMargin)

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

        // Update 2D layout
        render2DLayout(layout2dContainer, width, depth, sideX, sideY)
    }

    for (const el of [inputX, inputY, inputZ]) {
        el.addEventListener('input', update)
    }

    // Optimize placement button
    optimizeBtn.addEventListener('click', () => {
        const tempWidth = parseNumber(inputX.value) ?? null;
        const tempHeight = parseNumber(inputY.value) ?? null
        const tempDepth = parseNumber(inputZ.value) ?? null

        if (tempWidth == null || tempHeight == null || tempDepth == null) {
            return
        }

        let minValue = Math.min(tempWidth, tempDepth, tempHeight)
        let maxValue = Math.max(tempWidth, tempDepth, tempHeight)
        let middleValue = tempWidth + tempDepth + tempHeight - minValue - maxValue

        inputX.value = middleValue.toString()
        inputY.value = minValue.toString()
        inputZ.value = maxValue.toString()
        update()
    })

    // Initial update to set auto-calculated values
    update()
}

const appRoot = document.querySelector<HTMLDivElement>('#app')
if (appRoot) {
    setupApp(appRoot)
}
