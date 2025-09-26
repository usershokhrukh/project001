// HTML elementlarni olish
const gridBoard = document.getElementById('board-section');
const initialMessage = document.getElementById('initial-message');
const shapeItems = document.querySelectorAll('.shape-item');
const propertiesPanel = document.getElementById('properties-panel');

const inputWidth = document.getElementById('input-width');
const inputHeight = document.getElementById('input-height');
const inputDepth = document.getElementById('input-depth');
const panelShapeName = document.getElementById('panel-shape-name');

let activeShape = null; 
let currentShapeId = null; 

// --- Three.js Sahnasini Sozlash ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, gridBoard.clientWidth / gridBoard.clientHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); 
renderer.setSize(gridBoard.clientWidth, gridBoard.clientHeight);
renderer.setClearColor(0x000000, 0); 

const canvas = renderer.domElement;
canvas.id = 'three-canvas';
gridBoard.appendChild(canvas);

camera.position.z = 5;

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; 
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false;
controls.minDistance = 2;
controls.maxDistance = 10;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

function animate() {
    requestAnimationFrame(animate);
    controls.update(); 
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = gridBoard.clientWidth / gridBoard.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(gridBoard.clientWidth, gridBoard.clientHeight);
});

// --- Drag and Drop Logikasi ---
shapeItems.forEach(item => {
    item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', item.id); 
        e.currentTarget.style.opacity = '0.5';
    });
    item.addEventListener('dragend', (e) => {
        e.currentTarget.style.opacity = '1';
    });
});

gridBoard.addEventListener('dragover', (e) => {
    e.preventDefault();
});

gridBoard.addEventListener('drop', (e) => {
    e.preventDefault();
    const shapeId = e.dataTransfer.getData('text/plain');

    if (shapeId) {
        loadNewShape(shapeId);
    }
});

// --- Shakl Tanlanganida Ishga Tushirish Funksiyasi ---
function loadNewShape(shapeId) {
    if (activeShape) {
        scene.remove(activeShape);
        activeShape.geometry.dispose(); 
        activeShape.material.dispose();
    }
    
    if (initialMessage) initialMessage.style.display = 'none';

    currentShapeId = shapeId;
    
    const params = {
        width: 1.5,
        height: 1.5,
        depth: 1.5 
    };
    
    updatePanelUI(shapeId, params);
    
    activeShape = create3DShape(shapeId, params.width, params.height, params.depth);
    scene.add(activeShape);
    
    propertiesPanel.style.display = 'block';
    controls.target.copy(activeShape.position);
}

// --- UI Panelini Shaklga Moslash Funksiyasi ---
function updatePanelUI(shapeId, params) {
    panelShapeName.textContent = document.getElementById(shapeId).querySelector('p').textContent;
    
    inputWidth.value = params.width;
    inputHeight.value = params.height;
    inputDepth.value = params.depth;

    document.getElementById('prop-width').style.display = 'block';
    document.getElementById('prop-height').style.display = 'block';
    document.getElementById('prop-depth').style.display = 'block';

    if (shapeId === 'shape-cube') {
        document.getElementById('prop-width').querySelector('label').innerHTML = `Tomoni (a):`;
        document.getElementById('prop-height').style.display = 'none';
        document.getElementById('prop-depth').style.display = 'none';
    } else if (shapeId === 'shape-cylinder') {
        document.getElementById('prop-width').querySelector('label').innerHTML = `Radius (r):`;
        document.getElementById('prop-height').querySelector('label').innerHTML = `Bo'yi (h):`;
        document.getElementById('prop-depth').style.display = 'none';
    } else if (shapeId === 'shape-pyramid') {
        document.getElementById('prop-width').querySelector('label').innerHTML = `Asos eni (a):`;
        document.getElementById('prop-height').querySelector('label').innerHTML = `Bo'yi (h):`;
        document.getElementById('prop-depth').style.display = 'none';
    }
}

// --- Input O'zgarganda Shaklni Yangilash Funksiyasi ---
function updateShapeProperties() {
    const w = parseFloat(inputWidth.value);
    const h = parseFloat(inputHeight.value);
    const d = parseFloat(inputDepth.value);
    
    if (w <= 0 || h <= 0 || d <= 0) return;

    if (activeShape) {
        scene.remove(activeShape);
        activeShape.geometry.dispose(); 
        activeShape.material.dispose();
    }
    
    activeShape = create3DShape(currentShapeId, w, h, d);
    scene.add(activeShape);
}

// Input tinglovchilari
inputWidth.addEventListener('input', updateShapeProperties);
inputHeight.addEventListener('input', updateShapeProperties);
inputDepth.addEventListener('input', updateShapeProperties);


// --- 3D Shakl Yaratish Funksiyasi (THREE.EdgesGeometry bilan) ---
function create3DShape(shapeId, width, height, depth) {
    let geometry;
    const radialSegments = (shapeId === 'shape-cylinder') ? 16 : 4; 

    switch(shapeId) {
        case 'shape-cube':
            geometry = new THREE.BoxGeometry(width, width, width); 
            break;
        case 'shape-cylinder':
            geometry = new THREE.CylinderGeometry(width, width, height, radialSegments, 1, false); 
            break;
        case 'shape-pyramid':
            geometry = new THREE.ConeGeometry(width / 2, height, 4); 
            break;
        default:
            geometry = new THREE.BoxGeometry(1, 1, 1);
    }
    
    // Asosiy tashqi qirralarni olish
    const edges = new THREE.EdgesGeometry(geometry); 
    
    const material = new THREE.LineBasicMaterial({ 
        color: 0x000000, 
        linewidth: 2 
    });
    
    const shape = new THREE.LineSegments(edges, material);
    shape.position.set(0, 0, 0); 
    
    return shape;
}