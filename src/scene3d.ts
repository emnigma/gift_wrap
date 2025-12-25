import * as THREE from 'three'

export type Box3DParams = {
    width: number // width
    height: number // height
    depth: number // depth
    sideShort: number // wrap paper short side
    sideLong: number // wrap paper long side
}

export class Scene3D {
    private scene: THREE.Scene
    private camera: THREE.PerspectiveCamera
    private renderer: THREE.WebGLRenderer
    private group: THREE.Group // Contains both box and plane
    private box: THREE.Mesh
    private edges: THREE.LineSegments
    private plane: THREE.Mesh
    private planeEdges: THREE.LineSegments
    private isDragging = false
    private previousMousePosition = {x: 0, y: 0}
    private rotationVelocity = 0

    constructor(container: HTMLElement) {
        // Scene
        this.scene = new THREE.Scene()
        this.scene.background = new THREE.Color(0xf9fafb)

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            50,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        )
        this.camera.position.set(8, 6, 10)
        this.camera.lookAt(0, 0, 0)

        // Renderer
        this.renderer = new THREE.WebGLRenderer({antialias: true})
        this.renderer.setSize(container.clientWidth, container.clientHeight)
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        container.appendChild(this.renderer.domElement)

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
        this.scene.add(ambientLight)

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
        directionalLight.position.set(5, 10, 7)
        this.scene.add(directionalLight)

        // Group to hold box and plane together
        this.group = new THREE.Group()
        this.scene.add(this.group)

        // Create box (initial dimensions)
        const geometry = new THREE.BoxGeometry(2, 1, 1.5)
        const material = new THREE.MeshStandardMaterial({
            color: 0xe0f2fe,
            metalness: 0.1,
            roughness: 0.4,
        })
        this.box = new THREE.Mesh(geometry, material)
        this.group.add(this.box)

        // Edges
        const edgesGeometry = new THREE.EdgesGeometry(geometry)
        const edgesMaterial = new THREE.LineBasicMaterial({color: 0x0369a1, linewidth: 2})
        this.edges = new THREE.LineSegments(edgesGeometry, edgesMaterial)
        this.box.add(this.edges)

        // Wrap paper plane (initial size)
        const planeGeometry = new THREE.PlaneGeometry(4, 3)
        const planeMaterial = new THREE.MeshStandardMaterial({
            color: 0xfef3c7,
            side: THREE.DoubleSide,
            metalness: 0.0,
            roughness: 0.7,
            transparent: true,
            opacity: 0.85,
        })
        this.plane = new THREE.Mesh(planeGeometry, planeMaterial)
        this.plane.rotation.x = -Math.PI / 2
        this.plane.position.y = -0.5 - 0.01 // slightly below box base
        this.group.add(this.plane)

        // Plane edges
        const planeEdgesGeometry = new THREE.EdgesGeometry(planeGeometry)
        const planeEdgesMaterial = new THREE.LineBasicMaterial({color: 0xd97706, linewidth: 1})
        this.planeEdges = new THREE.LineSegments(planeEdgesGeometry, planeEdgesMaterial)
        this.plane.add(this.planeEdges)

        // Mouse controls
        this.setupControls(container)

        // Handle resize
        window.addEventListener('resize', () => this.onResize(container))

        // Animation loop
        this.animate()
    }

    private setupControls(_container: HTMLElement) {
        const canvas = this.renderer.domElement

        canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true
            this.previousMousePosition = {x: e.clientX, y: e.clientY}
            this.rotationVelocity = 0 // why
        })

        canvas.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return

            const deltaX = e.clientX - this.previousMousePosition.x

            // Rotate only around Y axis (vertical axis)
            this.group.rotation.y += deltaX * 0.01

            this.rotationVelocity = deltaX * 0.01
            this.previousMousePosition = {x: e.clientX, y: e.clientY}
        })

        canvas.addEventListener('mouseup', () => {
            this.isDragging = false
        })

        canvas.addEventListener('mouseleave', () => {
            this.isDragging = false
        })

        // Zoom with scroll
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault()
            const zoomSpeed = 0.1
            const delta = e.deltaY > 0 ? 1 : -1
            this.camera.position.multiplyScalar(1 + delta * zoomSpeed)
            this.camera.position.clampLength(3, 30)
        })
    }

    private onResize(container: HTMLElement) {
        this.camera.aspect = container.clientWidth / container.clientHeight
        this.camera.updateProjectionMatrix()
        this.renderer.setSize(container.clientWidth, container.clientHeight)
    }

    private animate = () => {
        requestAnimationFrame(this.animate)

        // Apply inertia when not dragging
        if (!this.isDragging) {
            this.group.rotation.y += this.rotationVelocity
            this.rotationVelocity *= 0.95
        }

        this.renderer.render(this.scene, this.camera)
    }

    updateBox(params: Box3DParams) {
        // Remove old geometry
        this.box.geometry.dispose()
        this.edges.geometry.dispose()
        this.plane.geometry.dispose()
        this.planeEdges.geometry.dispose()

        // Create new box geometry with updated dimensions
        const boxHeight = params.height / 10
        const geometry = new THREE.BoxGeometry(params.width / 10, boxHeight, params.depth / 10)
        this.box.geometry = geometry

        const edgesGeometry = new THREE.EdgesGeometry(geometry)
        this.edges.geometry = edgesGeometry

        // Update plane geometry with wrap paper dimensions
        const planeGeometry = new THREE.PlaneGeometry(params.sideLong / 10, params.sideShort / 10)
        this.plane.geometry = planeGeometry
        this.plane.position.y = -boxHeight / 2 - 0.01 // position below box base

        const planeEdgesGeometry = new THREE.EdgesGeometry(planeGeometry)
        this.planeEdges.geometry = planeEdgesGeometry
    }

    dispose() {
        this.renderer.dispose()
        this.box.geometry.dispose()
        ;(this.box.material as THREE.Material).dispose()
        this.edges.geometry.dispose()
        ;(this.edges.material as THREE.Material).dispose()
        this.plane.geometry.dispose()
        ;(this.plane.material as THREE.Material).dispose()
        this.planeEdges.geometry.dispose()
        ;(this.planeEdges.material as THREE.Material).dispose()
    }
}
